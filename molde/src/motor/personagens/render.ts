// Cartão do personagem no mundo 3D (browser). Três cartões virados para a câmera (cilíndrico), na CAMADA_SEM_TINTA:
//  • corpo (pernas, braços, tronco) e • cabeça (rosto, cabelo, chapéu, extras) — redesenhados a cada quadro em Canvas2D,
//    com resolução escolhida pela distância da câmera (close de rosto em 1080x1920 fica nítido);
//  • mão fechada 8 cm à frente do objeto segurado (parece envolver o cabo).
// Luz: própria (sol + ambiente de e.luz, + até 4 luzes do fogo de e.efeitos), com a sombra real do sol (shadow map).
// Sombra: o cartão projeta sombra (customDepthMaterial com alphaTest) + mancha de contato no chão.
import * as THREE from 'three';
import type { CriarPersonagem } from '../nucleo/render-tipos';
import type { ContextoRender, Estado, EstadoPersonagem, Vec3 } from '../nucleo/tipos';
import { CAMADA_SEM_TINTA } from '../nucleo/tipos';
import { desenharCabeca, desenharCorpo, desenharMaoFechada, type Vista } from './desenho';
import type { Desenho } from './desenho-tipos';

/** calibrado para rosto branco ≈ 0,93 de brilho de dia (tarde) antes do pós */
/** brilho = rosto branco iluminado de dia; tintSol/tintAmb = quanto a cor da luz tinge; sombra = fator na sombra real do sol */
export const LUZ_K = { brilho: 0.97, tintSol: 0.22, tintAmb: 0.3, sombra: 0.76, noite: 0.38, fogo: 0.9 };
const MAX_PX = 2048;

const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',
    'sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]')
  .replace('vDirectionalShadowCoord[ i ] ) : 1.0;', 'vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;');
const LFB_OK = LFB.includes('directLight.color *= sunVis');

interface Uniformes { [k: string]: THREE.IUniform }
function criarUniformes(): Uniformes {
  return {
    uSol: { value: new THREE.Vector3(1, 1, 1) }, uAmb: { value: new THREE.Vector3(0.2, 0.2, 0.25) }, uSombraMin: { value: 0 },
    uFogoPos: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uFogoCor: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) },
    uFogoAlc: { value: [1, 1, 1, 1] }, uNoite: { value: new THREE.Vector3() },
  };
}
function materialCartao(U: Uniformes) {
  const m = new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundoP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundoP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoP; uniform vec3 uSol; uniform vec3 uAmb; uniform float uSombraMin; uniform vec3 uFogoPos[4]; uniform vec3 uFogoCor[4]; uniform float uFogoAlc[4]; uniform vec3 uNoite;')
      .replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + (LFB_OK ? LFB : THREE.ShaderChunk.lights_fragment_begin))
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', `
        vec3 luz = mix( uAmb, uSol, sunVis );
        for ( int i = 0; i < 4; i ++ ) {
          float d = distance( vMundoP, uFogoPos[ i ] );
          float k = clamp( 1.0 - d / max( uFogoAlc[ i ], 0.01 ), 0.0, 1.0 );
          luz += uFogoCor[ i ] * k * k;
        }
        vec3 outgoingLight = diffuseColor.rgb * luz;`);
  };
  m.customProgramCacheKey = () => 'cartao-personagem-1';
  return m;
}

/** um cartão com canvas próprio, redimensionado conforme o pedido */
class Cartao {
  canvas = document.createElement('canvas');
  g = this.canvas.getContext('2d')!;
  tex: THREE.CanvasTexture | null = null;
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  prof: THREE.MeshDepthMaterial;
  /** cópia invisível que só projeta sombra, empurrada para longe do sol pelo raio de luz:
   *  a sombra no chão é a mesma, mas ela não sombreia os próprios cartões (sem auto-sombra) */
  sombra: THREE.Mesh;
  constructor(U: Uniformes, z: number, sombra = true) {
    this.mat = materialCartao(U);
    this.prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat);
    this.mesh.castShadow = false; this.mesh.receiveShadow = true;
    this.sombra = new THREE.Mesh(this.mesh.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.sombra.customDepthMaterial = this.prof; this.sombra.castShadow = sombra; this.sombra.layers.set(CAMADA_SEM_TINTA); this.sombra.frustumCulled = false;
    this.mesh.position.z = z; this.mesh.layers.set(CAMADA_SEM_TINTA); this.mesh.renderOrder = 2;
  }
  /** prepara o canvas para a janela [x0,y0,x1,y1] (m) com ppm px/m; devolve a vista de desenho */
  preparar(lim: [number, number, number, number], ppmPedido: number): Vista {
    const lw = Math.max(0.05, lim[2] - lim[0]), lh = Math.max(0.05, lim[3] - lim[1]);
    const ppm = Math.min(ppmPedido, MAX_PX / lw, MAX_PX / lh);
    const cw = Math.max(32, Math.ceil(lw * ppm / 32) * 32), ch = Math.max(32, Math.ceil(lh * ppm / 32) * 32);
    if (this.canvas.width !== cw || this.canvas.height !== ch || !this.tex) {
      this.canvas.width = cw; this.canvas.height = ch;
      this.tex?.dispose();
      const t = new THREE.CanvasTexture(this.canvas);
      // mipmaps: o cartão é sempre um pouco mais denso que a tela; sem mipmap, linhas finas (xadrez, lapela) cintilam em moiré
      t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
      this.tex = t; this.mat.map = t; this.prof.map = t; (this.sombra.material as THREE.MeshBasicMaterial).map = t; (this.sombra.material as THREE.MeshBasicMaterial).needsUpdate = true; this.mat.needsUpdate = true; this.prof.needsUpdate = true;
    }
    const wM = cw / ppm, hM = ch / ppm;
    const x0 = (lim[0] + lim[2]) / 2 - wM / 2, y1 = (lim[1] + lim[3]) / 2 + hM / 2;
    this.mesh.scale.set(wM, hM, 1);
    this.mesh.position.x = x0 + wM / 2; this.mesh.position.y = y1 - hM / 2;
    this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, cw, ch);
    return { x0, y1, ppm };
  }
  enviar() { if (this.tex) this.tex.needsUpdate = true; }
  dispose() { (this.sombra.material as THREE.Material).dispose(); this.tex?.dispose(); this.mat.dispose(); this.prof.dispose(); this.mesh.geometry.dispose(); }
}

let texMancha: THREE.Texture | null = null;
function mancha(): THREE.Texture {
  if (texMancha) return texMancha;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgb(150,140,170)'); gr.addColorStop(0.5, 'rgb(190,182,205)'); gr.addColorStop(1, 'rgb(255,255,255)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  texMancha = new THREE.CanvasTexture(c); texMancha.colorSpace = THREE.SRGBColorSpace;
  return texMancha;
}

/** mancha de contato avulsa (usada pelo boneco de blocos) */
export function criarMancha() {
  const mat = new THREE.MeshBasicMaterial({
    map: mancha(), depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2; m.layers.set(CAMADA_SEM_TINTA); m.renderOrder = 1;
  const grupo = new THREE.Group(); grupo.add(m);
  return { grupo, por(p: Vec3, rumo: number, w: number, d: number) { grupo.position.set(p[0], p[1] + 0.012, p[2]); grupo.rotation.set(0, rumo, 0); m.scale.set(w, d, 1); }, dispose() { mat.dispose(); m.geometry.dispose(); } };
}

export const criarPersonagem: CriarPersonagem = (_pp, ctx: ContextoRender) => {
  const grupo = new THREE.Group();
  const pivo = new THREE.Group(); grupo.add(pivo);
  const U = criarUniformes();
  const corpo = new Cartao(U, 0), cabeca = new Cartao(U, 0.006);
  pivo.add(corpo.mesh, cabeca.mesh);
  const pivoSombra = new THREE.Group(); pivoSombra.add(corpo.sombra, cabeca.sombra); grupo.add(pivoSombra);
  // mão fechada (textura fixa; gira pelo eixo do objeto)
  const maoCv = document.createElement('canvas'); maoCv.width = maoCv.height = 96;
  desenharMaoFechada(maoCv.getContext('2d')!, 96, 0);
  const maoTex = new THREE.CanvasTexture(maoCv); maoTex.colorSpace = THREE.SRGBColorSpace;
  const maoMat = materialCartao(U); maoMat.map = maoTex;
  const mao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), maoMat); mao.layers.set(CAMADA_SEM_TINTA); mao.renderOrder = 3; grupo.add(mao);
  // mancha de contato (multiplica o chão)
  const blobMat = new THREE.MeshBasicMaterial({
    map: mancha(), depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); blob.rotation.x = -Math.PI / 2; blob.layers.set(CAMADA_SEM_TINTA); blob.renderOrder = 1;
  const blobG = new THREE.Group(); blobG.add(blob); grupo.add(blobG);
  let sombraLigada = false;
  const cor = new THREE.Color();

  function luzes(ep: EstadoPersonagem, e: Estado) {
    const L = e.luz;
    // estilo cartum: o rosto continua claro; a cor da luz só TINGE (normalizada pela luminância)
    const norm = (c: THREE.Color) => { const l = Math.max(0.05, 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b); return new THREE.Vector3(c.r / l, c.g / l, c.b / l); };
    const tinge = (v: THREE.Vector3, k: number) => new THREE.Vector3(1, 1, 1).lerp(v, k);
    const brilho = LUZ_K.brilho * (1 - LUZ_K.noite * L.escuridao);
    cor.set(L.sol.cor); const sol = tinge(norm(cor), LUZ_K.tintSol).multiplyScalar(brilho);
    cor.set(L.ambiente.cor); const amb = tinge(norm(cor), LUZ_K.tintAmb);
    (U.uSol.value as THREE.Vector3).copy(sol);
    (U.uAmb.value as THREE.Vector3).copy(sol.clone().multiply(amb).multiplyScalar(LUZ_K.sombra));
    const fs = [...e.efeitos.luzesFogo].sort((a, b) => dist2(a.pos, ep.cabeca) - dist2(b.pos, ep.cabeca)).slice(0, 4);
    for (let i = 0; i < 4; i++) {
      const f = fs[i]; const P = (U.uFogoPos.value as THREE.Vector3[])[i], C = (U.uFogoCor.value as THREE.Vector3[])[i];
      if (!f) { C.set(0, 0, 0); continue; }
      P.set(...f.pos); cor.set(f.cor); C.set(cor.r, cor.g, cor.b).multiplyScalar(f.intensidade * LUZ_K.fogo); (U.uFogoAlc.value as number[])[i] = f.alcance;
    }
  }
  /** px/m que o cartão ocupa na tela a esta distância */
  function ppmNaTela(e: Estado, p: Vec3, alvo: number) {
    const d = Math.max(0.3, Math.hypot(e.camera.pos[0] - p[0], e.camera.pos[1] - p[1], e.camera.pos[2] - p[2]));
    const px = ctx.altura / (2 * Math.tan((e.camera.fov * Math.PI / 180) / 2) * d);
    return Math.max(40, Math.min(alvo, Math.pow(2, Math.ceil(Math.log2(px * 1.15) * 2) / 2)));
  }

  return {
    grupo,
    atualizar(ep, e) {
      if (!sombraLigada && grupo.parent) {
        // o shadow map testa as camadas da câmera da luz: liga a camada dos cartões nas luzes que fazem sombra
        let raiz: THREE.Object3D = grupo; while (raiz.parent) raiz = raiz.parent;
        raiz.traverse(o => { if ((o as THREE.DirectionalLight).isDirectionalLight && (o as THREE.DirectionalLight).castShadow) (o as THREE.DirectionalLight).shadow.camera.layers.enable(CAMADA_SEM_TINTA); });
        sombraLigada = true;
      }
      const d = ep.desenho as unknown as Desenho;
      const cam = e.camera.pos;
      const tc = new THREE.Vector3(cam[0] - ep.pos[0], 0, cam[2] - ep.pos[2]); if (tc.lengthSq() < 1e-8) tc.set(0, 0, 1); tc.normalize();
      const giroY = Math.atan2(tc.x, tc.z);
      pivo.position.set(...ep.pos); pivo.rotation.set(0, giroY, 0);
      const ds = e.luz.dirSol; const afasta = 0.35;
      pivoSombra.position.set(ep.pos[0] - ds[0] * afasta, ep.pos[1] - ds[1] * afasta, ep.pos[2] - ds[2] * afasta);
      // o cartão de sombra fica de frente para o sol (sombra cheia mesmo com sol de lado)
      pivoSombra.rotation.set(0, Math.atan2(ds[0], ds[2]), 0);
      luzes(ep, e);
      // luz no desenho: ângulo (canvas) de onde vem o sol, em passos de 45°
      const R = new THREE.Vector3(tc.z, 0, -tc.x);
      const sx = e.luz.dirSol[0] * R.x + e.luz.dirSol[2] * R.z, sy = e.luz.dirSol[1];
      const luz = Math.round(Math.atan2(-sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
      // corpo
      const vC = corpo.preparar(d.limites, ppmNaTela(e, ep.pos, 900));
      desenharCorpo(corpo.g, d, vC, { luz }); corpo.enviar(); corpo.sombra.position.copy(corpo.mesh.position); corpo.sombra.scale.copy(corpo.mesh.scale);
      // cabeça (resolução maior: é o que a câmera fecha)
      const c = d.cabeca.c;
      const limC: [number, number, number, number] = [c[0] - 1.0 * d.W, c[1] - 1.15 * d.HH, c[0] + 1.0 * d.W, c[1] + 1.5 * d.HH];
      const vH = cabeca.preparar(limC, ppmNaTela(e, ep.cabeca, 1700));
      desenharCabeca(cabeca.g, d, vH, { luz }); cabeca.enviar(); cabeca.sombra.position.copy(cabeca.mesh.position); cabeca.sombra.scale.copy(cabeca.mesh.scale);
      // mão fechada sobre o cabo
      if (ep.segura) {
        const m = ep.maos[ep.segura.mao];
        mao.visible = true;
        mao.position.set(m.pos[0] + tc.x * 0.08, m.pos[1], m.pos[2] + tc.z * 0.08);
        const ex = m.eixo[0] * R.x + m.eixo[2] * R.z, ey = m.eixo[1];
        mao.rotation.set(0, giroY, Math.atan2(ey, ex) - Math.PI / 2, 'YXZ');
        mao.scale.setScalar(d.W * 0.2);
      } else mao.visible = false;
      // mancha de contato: encolhe no pulo
      const alt = Math.max(0, Math.min(ep.pes[0][1], ep.pes[1][1]) - ep.pos[1]);
      const k = Math.max(0.35, 1 - alt / (0.6 * d.HH));
      blobG.position.set(ep.pos[0], ep.pos[1] + 0.012, ep.pos[2]); blobG.rotation.set(0, giroY, 0);
      blob.scale.set(d.W * 1.5 * k * (d.giro ? 2.2 : 1), d.W * 0.7 * k, 1);
      blob.visible = ep.visivel;
    },
    dispose() {
      corpo.dispose(); cabeca.dispose(); maoTex.dispose(); maoMat.dispose(); mao.geometry.dispose(); blobMat.dispose(); blob.geometry.dispose();
    },
  };
};
const dist2 = (a: Vec3, b: Vec3) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
