// BONECO DE BLOCOS 3D (browser): monta as peças a partir da receita e posa pelo esqueleto. Não conhece o motor de histórias.
// Espaço local: +Z = frente, +Y = cima, −X = direita do personagem; origem = entre os pés.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CAMADA_SEM_TINTA } from '../../nucleo/tipos';
import { corForca, type EspecBlocos } from './spec';
import { desenharRosto, type Rosto } from './rosto';

type V = THREE.Vector3;
/** articulações no espaço local; k = 0 direita, 1 esquerda */
export interface PoseBlocos {
  base: V; topo: V;                                  // tronco: barra → queixo
  cabeca: { cima: V; giro: number; aceno?: number }; // giro = virar para os lados (rad, + = esquerda do personagem)
  bracos: { ombro: V; cotovelo: V; mao: V }[];
  pernas: { quadril: V; joelho: V; pe: V }[];
  balancoChapeu?: number;
}
export interface Boneco {
  grupo: THREE.Group; espec: EspecBlocos;
  /** ombro do bloco (o tronco é mais largo que o do cartão) e meia-distância entre as pernas */
  ombroX: number; pernaX: number; ladoBraco: number;
  posar(p: PoseBlocos): void; expressar(r: Rosto): void; luz(preenche: THREE.Color): void; dispose(): void;
}

function sorteio(s: number) { let a = (s * 2654435761) >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; }

/** granulado de feltro/plástico fosco: manchinhas claras e escuras; repete a cada 0,6 m */
const graos: (THREE.Texture | undefined)[] = [];
function texGrao(leve = false): THREE.Texture {
  let grao = graos[+leve]; if (grao) return grao; const f = leve ? 0.32 : 1;
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, r = sorteio(41);
  g.fillStyle = '#f0f0f0'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 5200; i++) {
    const x = r() * N, y = r() * N, a = 1.2 + r() * r() * 7, b = a * (0.4 + r() * 0.5), an = r() * 3.2;
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${(0.12 + r() * 0.25) * f})` : `rgba(150,150,150,${(0.08 + r() * 0.2) * f})`;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) if (x + dx > -9 && x + dx < N + 9 && y + dy > -9 && y + dy < N + 9) { g.beginPath(); g.ellipse(x + dx, y + dy, a, b, an, 0, 7); g.fill(); }
  }
  grao = new THREE.CanvasTexture(c); grao.wrapS = grao.wrapT = THREE.RepeatWrapping; grao.colorSpace = THREE.SRGBColorSpace; grao.anisotropy = 4;
  return graos[+leve] = grao;
}

export function criarBoneco(s: EspecBlocos): Boneco {
  const H = s.HH, P = s.prop, C = s.cores, grupo = new THREE.Group(), r = sorteio(s.semente + 7);
  const uPreenche = { value: new THREE.Color(0.35, 0.35, 0.35) };
  const lixo: { dispose(): void }[] = [];
  // ── material: fosco com granulado + luz de preenchimento presa à câmera (rosto legível mesmo em contraluz) ──
  const preparar = <M extends THREE.MeshStandardMaterial>(m: M): M => {
    m.onBeforeCompile = sh => {
      sh.uniforms.uPreenche = uPreenche;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uPreenche;')
        .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uPreenche * ( 0.22 + 0.83 * max( dot( normal, normalize( vec3( -0.38, 0.5, 0.78 ) ) ), 0.0 ) );\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'boneco-blocos-1'; lixo.push(m); return m;
  };
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  /** pele e peças lisas usam o mesmo grão com menos contraste */
  const mat = (cor: string, liso = false) => {
    const k = cor + liso; let m = mats.get(k);
    if (!m) mats.set(k, m = preparar(new THREE.MeshStandardMaterial({ color: cor, vertexColors: true, map: texGrao(cor === C.pele || liso), bumpMap: texGrao(), bumpScale: cor === C.pele || liso ? 0.4 : 1.2, roughness: liso ? 0.42 : 0.62, metalness: 0 })));
    return m;
  };
  /** bloco de cantos redondos (medidas em HH), centrado em (x, y, z) */
  const bloco = (pai: THREE.Object3D, cor: string, w: number, h: number, d: number, x = 0, y = 0, z = 0, o: { canto?: number; liso?: boolean; ao?: number } = {}) => {
    const lado = Math.min(w, h, d);
    const geo = new RoundedBoxGeometry(w * H, h * H, d * H, 4, Math.min(o.canto ?? P.canto, lado * 0.48) * H);
    const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, cores = new Float32Array(p.count * 3), a = r(), b = r();
    for (let i = 0; i < p.count; i++) {
      // textura em metros (mesmo grão em qualquer bloco) e base um pouco mais escura (oclusão barata)
      const X = p.getX(i), Yy = p.getY(i), Z = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
      const [u, v] = nz >= nx && nz >= ny ? [X, Yy] : nx >= ny ? [Z, Yy] : [X, Z];
      uv.setXY(i, u / 0.6 + a, v / 0.6 + b);
      cores.fill(1 - (o.ao ?? 0.16) * (0.5 - Yy / (h * H)), i * 3, i * 3 + 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cores, 3)); lixo.push(geo);
    const m = new THREE.Mesh(geo, mat(cor, o.liso)); m.position.set(x * H, y * H, z * H); m.castShadow = m.receiveShadow = true; pai.add(m); return m;
  };
  const no = (pai: THREE.Object3D = grupo) => { const g = new THREE.Group(); pai.add(g); return g; };

  // ── tronco ── (origem na barra, sobe até o queixo; altura 1 = altura do corpo, esticada ao posar)
  const [tw, td] = P.tronco, R = s.roupa, tipo = R?.tipo ?? 'camisa';
  const tronco = no(); let altTronco = 1.15; const nT = no(tronco);
  const vestirTronco = (th: number) => {
    const f = td / 2;
    bloco(nT, C.camisa, tw, th, td, 0, th / 2, 0);
    if (tipo !== 'camiseta' && tipo !== 'listrado' && tipo !== 'vestido') for (const k of [-1, 1]) { // gola em duas pontas
      const g = bloco(nT, R?.segunda ?? C.camisa, 0.26, 0.11, 0.1, k * 0.15, th - 0.035, f - 0.005, { canto: 0.035 }); g.rotation.z = k * 0.42;
    }
    if (tipo === 'camisa' || tipo === 'casaco' || tipo === 'uniforme' || tipo === 'jaleco') {
      bloco(nT, C.camisa, 0.13, th * 0.76, 0.04, 0, th * 0.52, f + 0.005, { canto: 0.018 });
      for (let i = 0; i < 3; i++) bloco(nT, C.detalhe, 0.055, 0.055, 0.03, 0, th * (0.3 + i * 0.22), f + 0.032, { canto: 0.014, liso: true });
    }
    if (tipo === 'macacao' || tipo === 'avental') {
      bloco(nT, R!.cor, tw * 0.68, th * 0.62, 0.06, 0, th * 0.33, f + 0.01, { canto: 0.03 }); bloco(nT, R!.cor, tw + 0.03, th * 0.26, td + 0.03, 0, th * 0.125, 0);
      for (const k of [-1, 1]) { bloco(nT, R!.cor, 0.11, th * 0.5, td + 0.04, k * tw * 0.27, th * 0.77, 0, { canto: 0.02 }); bloco(nT, C.detalhe, 0.08, 0.08, 0.04, k * tw * 0.27, th * 0.58, f + 0.05, { canto: 0.02, liso: true }); }
    }
    if (tipo === 'terno') for (const k of [-1, 1]) { const g = bloco(nT, R!.segunda ?? '#fff', 0.1, th * 0.5, 0.03, k * 0.07, th * 0.72, f + 0.008, { canto: 0.012 }); g.rotation.z = -k * 0.2; }
    if (R?.gravata) bloco(nT, R.gravata, 0.1, th * 0.5, 0.05, 0, th * 0.68, f + 0.03, { canto: 0.02 });
    if (R?.faixa) { const g = bloco(nT, R.faixa, 0.15, Math.hypot(tw, th) * 0.9, 0.03, 0, th * 0.5, f + 0.012, { canto: 0.012 }); g.rotation.z = Math.atan2(tw, th); }
    if (R?.listras) for (let i = 0; i < 3; i++) bloco(nT, R.listras, tw + 0.012, th * 0.1, td + 0.012, 0, th * (0.2 + i * 0.27), 0, { canto: 0.02 });
    if (R?.cinto) { bloco(nT, R.cinto, tw + 0.03, 0.12, td + 0.03, 0, 0.1, 0, { canto: 0.025 }); bloco(nT, C.detalhe, 0.14, 0.12, 0.04, 0, 0.1, f + 0.02, { canto: 0.02, liso: true }); }
    if (tipo === 'vestido' || tipo === 'batina') bloco(nT, R!.cor, tw + 0.16, 0.8, td + 0.2, 0, -0.32, 0);
    if (tipo !== 'vestido' && tipo !== 'batina') bloco(nT, C.calca, tw + 0.012, 0.26, td + 0.012, 0, 0.04, 0, { canto: 0.03 });   // quadril: fecha o vão entre as pernas
    altTronco = th;
  };

  // ── cabeça ── (origem no queixo)
  const [cw, ch, cd] = P.cabeca; const cabeca = no();
  bloco(cabeca, C.pele, cw, ch, cd, 0, ch / 2, 0, { canto: 0.1, ao: 0.12 });
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = Math.round(640 * ch / cw); const g2 = cv.getContext('2d')!;
  const texR = new THREE.CanvasTexture(cv); texR.colorSpace = THREE.SRGBColorSpace; texR.anisotropy = 4; lixo.push(texR);
  const mR = preparar(new THREE.MeshStandardMaterial({ map: texR, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const gR = new THREE.PlaneGeometry(cw * H, ch * H); lixo.push(gR);
  const rosto = new THREE.Mesh(gR, mR); rosto.position.set(0, ch / 2 * H, (cd / 2 + 0.002) * H); rosto.receiveShadow = true; rosto.renderOrder = 2; cabeca.add(rosto);
  for (const k of [-1, 1]) if (!['comprido', 'cacheado'].includes(s.cabelo)) bloco(cabeca, C.pele, 0.07, 0.2, 0.2, k * (cw / 2 + 0.015), ch * 0.45, 0, { canto: 0.03 });
  if (s.barba) { bloco(cabeca, C.cabelo, cw + 0.05, 0.2, cd + 0.05, 0, 0.05, 0.01); for (const k of [-1, 1]) bloco(cabeca, C.cabelo, 0.1, 0.4, cd * 0.7, k * cw / 2, 0.24, 0.06); }
  vestirCabelo(); const chapeu = no(cabeca); chapeu.position.y = ch * 0.81 * H; vestirChapeu();

  function vestirCabelo() {
    const cor = C.cabelo, f = s.cabelo, chap = !!s.chapeu, X = cw / 2, Z = cd / 2;
    if (f === 'careca') return;
    if (f === 'cacheado') { // cachos = cubinhos tortos em camadas, saindo por baixo do chapéu
      const cacho = (x: number, y: number, z: number, t: number) => { const m = bloco(cabeca, cor, t, t, t, x, y, z, { canto: t * 0.3, ao: 0.3 }); m.rotation.set((r() - 0.5) * 1.1, (r() - 0.5) * 1.1, (r() - 0.5) * 1.1); };
      const J = () => (r() - 0.5) * 0.05, T = () => 0.17 + r() * 0.07;
      for (let y = 0.16; y < ch * 0.86; y += 0.145) {
        for (let x = -X; x <= X + 0.01; x += cw / 6) cacho(x + J(), y + J(), -Z - 0.03 + J(), T());
        for (const k of [-1, 1]) for (let z = -Z + 0.1; z < (y < 0.4 ? 0.05 : Z - 0.12); z += 0.155) cacho(k * (X + 0.03) + J() * 0.6, y + J(), z + J(), T());
      }
      for (const [x, y, t] of [[-0.45, 0.72, 0.17], [-0.32, 0.79, 0.15], [-0.17, 0.81, 0.13], [0.0, 0.8, 0.14], [0.17, 0.815, 0.12], [0.33, 0.79, 0.15], [0.45, 0.71, 0.18]]) cacho(x * cw, y * ch, Z + 0.02, t);
      if (!chap) for (let x = -X; x <= X + 0.01; x += cw / 5) for (let z = -Z; z <= Z + 0.01; z += cd / 5) cacho(x + J(), ch + 0.03 + J(), z + J(), T() + 0.04);
      return;
    }
    const calvo = f === 'calvo';
    if (!chap && !calvo) bloco(cabeca, cor, cw + 0.09, 0.2, cd + 0.09, 0, ch + 0.01, 0);
    bloco(cabeca, cor, cw + 0.08, ch * (calvo ? 0.4 : 0.75), 0.12, 0, ch * 0.6, -Z);
    for (const k of [-1, 1]) bloco(cabeca, cor, 0.08, ch * 0.42, cd * 0.62, k * (X + 0.015), ch * 0.72, -0.1);
    if (f === 'franja' || f === 'curto') bloco(cabeca, cor, cw + 0.05, f === 'franja' ? 0.2 : 0.11, 0.07, 0, ch * (f === 'franja' ? 0.86 : 0.93), Z + 0.01);
    if (f === 'liso-lado') { const m = bloco(cabeca, cor, cw * 0.75, 0.17, 0.08, cw * 0.14, ch * 0.9, Z + 0.01); m.rotation.z = -0.16; }
    if (f === 'topete' && !chap) bloco(cabeca, cor, cw * 0.8, 0.26, 0.4, 0, ch + 0.14, Z - 0.14);
    if (f === 'espetado' && !chap) for (let x = -2; x <= 2; x++) for (let z = -1; z <= 1; z++) { const m = bloco(cabeca, cor, 0.16, 0.34, 0.16, x * 0.19, ch + 0.12, z * 0.28); m.rotation.set(z * 0.35, 0, -x * 0.2); }
    if (f === 'comprido') { bloco(cabeca, cor, cw + 0.1, ch * 1.35, 0.16, 0, ch * 0.3, -Z - 0.02); for (const k of [-1, 1]) bloco(cabeca, cor, 0.11, ch * 1.2, cd * 0.55, k * (X + 0.03), ch * 0.36, -0.16); }
    if (f === 'rabo') { const m = bloco(cabeca, cor, 0.24, 0.72, 0.22, 0, ch * 0.45, -Z - 0.2); m.rotation.x = 0.25; }
    if (f === 'coque') bloco(cabeca, cor, 0.4, 0.34, 0.36, 0, ch + (chap ? -0.3 : 0.2), -Z * (chap ? 1.3 : 0.45), { canto: 0.12 });
    if (f === 'trancas') for (const k of [-1, 1]) for (let i = 0; i < 4; i++) bloco(cabeca, cor, 0.2 - i * 0.02, 0.18, 0.18, k * (X + 0.08), ch * 0.42 - i * 0.17, 0);
  }
  function vestirChapeu() {
    const c = s.chapeu; if (!c) return; const c2 = c.segunda ?? c.cor, w = cw + 0.12, d = cd + 0.12, pecas = chapeu;
    const copa = (h: number, k = 1, y = 0, cor = c.cor, canto = 0.09) => bloco(pecas, cor, w * k, h, d * k, 0, y + h / 2, 0, { canto });
    const aba = (k: number, cor = c.cor, y = 0) => bloco(pecas, cor, w * k, 0.07, d * k, 0, y + 0.03, 0, { canto: 0.03 });
    const viseira = (cor: string, l = 0.34) => bloco(pecas, cor, w * 0.86, 0.06, l, 0, 0.04, d / 2 + l / 2 - 0.05, { canto: 0.028, liso: true });
    switch (c.tipo) {
      case 'touca': { // lã: copa em dois degraus, dobra canelada e pompom
        copa(0.36, 0.97, 0.06, c.cor, 0.12); copa(0.2, 0.74, 0.34, c.cor, 0.09);
        const esc = '#' + new THREE.Color(c.cor).multiplyScalar(0.78).getHexString();
        bloco(pecas, esc, w + 0.02, 0.2, d + 0.02, 0, 0.09, 0, { canto: 0.06 });
        const nx = 9, nz = 8;
        for (let i = 0; i < nx; i++) for (const k of [-1, 1]) bloco(pecas, c.cor, w / nx * 0.68, 0.19, 0.06, (i - (nx - 1) / 2) * w * 0.94 / nx, 0.09, k * (d / 2 + 0.012), { canto: 0.028 });
        for (let i = 0; i < nz; i++) for (const k of [-1, 1]) bloco(pecas, c.cor, 0.06, 0.19, d / nz * 0.68, k * (w / 2 + 0.012), 0.09, (i - (nz - 1) / 2) * d * 0.94 / nz, { canto: 0.028 });
        const p = bloco(pecas, c2, 0.25, 0.23, 0.25, 0, 0.62, 0, { canto: 0.08 }); p.rotation.y = 0.5; break;
      }
      case 'palha': aba(1.55); copa(0.3, 0.92); bloco(pecas, c2, w * 0.94, 0.08, d * 0.94, 0, 0.11, 0); break;
      case 'cowboy': aba(1.5); copa(0.38, 0.88); bloco(pecas, c2, w * 0.9, 0.08, d * 0.9, 0, 0.11, 0); break;
      case 'coco': aba(1.22, c2); copa(0.34, 0.95, 0, c.cor, 0.15); break;
      case 'cartola': aba(1.32); copa(0.72, 0.9); bloco(pecas, c2, w * 0.92, 0.12, d * 0.92, 0, 0.13, 0); break;
      case 'bone': copa(0.3, 1, 0, c.cor, 0.12); viseira(c.cor); break;
      case 'quepe': copa(0.14, 1, 0, c2); copa(0.18, 1.16, 0.13); viseira(c2, 0.24); bloco(pecas, '#e8c45a', 0.12, 0.12, 0.04, 0, 0.17, d * 0.58, { liso: true }); break;
      case 'capacete-bombeiro': aba(1.25); copa(0.34, 1, 0, c.cor, 0.14); bloco(pecas, c2, 0.26, 0.24, 0.05, 0, 0.2, d / 2 + 0.02); break;
      case 'capacete-mineiro': case 'capacete-obra': aba(1.12); copa(0.34, 1, 0, c.cor, 0.15); bloco(pecas, c.cor, 0.14, 0.1, d * 0.9, 0, 0.36, 0); if (c.segunda) bloco(pecas, c2, 0.2, 0.18, 0.1, 0, 0.2, d / 2 + 0.03, { liso: true }); break;
      case 'marinheiro': copa(0.22, 0.86, 0.1); bloco(pecas, c.cor, w + 0.04, 0.18, d + 0.04, 0, 0.09, 0); bloco(pecas, c2, w + 0.05, 0.04, d + 0.05, 0, 0.05, 0); break;
      case 'chef': copa(0.24, 0.96); copa(0.36, 1.14, 0.2, c.cor, 0.16); break;
      case 'boina': { const m = copa(0.2, 1.14, 0.04, c.cor, 0.09); m.rotation.z = 0.12; bloco(pecas, c.cor, 0.07, 0.08, 0.07, 0, 0.27, 0); break; }
      case 'bandana': copa(0.26, 0.98, -0.02); bloco(pecas, c2, w + 0.01, 0.05, d + 0.01, 0, 0.03, 0); bloco(pecas, c.cor, 0.3, 0.14, 0.12, 0, 0.02, -d / 2 - 0.05); break;
      case 'coroa': bloco(pecas, c.cor, w, 0.16, d, 0, 0.1, 0, { liso: true }); for (const kx of [-1, 0, 1]) for (const kz of [-1, 1]) bloco(pecas, c.cor, 0.16, 0.24, 0.1, kx * w * 0.41, 0.26, kz * (d / 2 - 0.05), { liso: true }); bloco(pecas, c2, 0.13, 0.13, 0.05, 0, 0.1, d / 2 + 0.01, { liso: true }); break;
    }
  }

  // ── braços e pernas: dois segmentos cada, pendurados na articulação (−Y) ──
  const bl = P.braco, bra = [0, 1].map(() => ({ cima: no(), baixo: no() })), c1 = 0.48, c2 = 0.47;
  for (const b of bra) {
    bloco(b.cima, C.camisa, bl, c1 + bl * 0.75, bl, 0, -c1 / 2 + bl * 0.13, 0);
    if (s.manga === 'curta') { bloco(b.cima, C.camisa, bl + 0.05, 0.13, bl + 0.05, 0, -c1 - 0.03, 0, { canto: 0.04 }); bloco(b.baixo, C.pele, bl * 0.86, c2 + bl * 0.55, bl * 0.86, 0, -c2 / 2, 0); }
    else { bloco(b.baixo, C.camisa, bl * 0.95, c2, bl * 0.95, 0, -c2 / 2 + 0.06, 0); }
    bloco(b.baixo, C.pele, bl * 0.9, bl * 0.72, bl * 0.92, 0, -c2 - 0.02, 0, { canto: 0.07 });
  }
  const pl = P.perna, per = [0, 1].map(() => ({ coxa: no(), canela: no(), pe: no() })); let segPerna = 0;
  const vestirPernas = (sg: number) => {
    segPerna = sg;
    for (const p of per) {
      bloco(p.coxa, C.calca, pl, sg + 0.16, td * 0.92, 0, -sg / 2, 0); bloco(p.canela, C.calca, pl * 0.95, sg - 0.02, td * 0.87, 0, -sg / 2 + 0.05, 0);
      bloco(p.canela, C.calca, pl + 0.02, 0.12, td * 0.95, 0, -sg + 0.13, 0, { canto: 0.035 });   // barra dobrada
      bloco(p.pe, C.sapato, pl * 0.98, 0.2, td * 1.16, 0, 0.1, 0.07, { canto: 0.06, liso: true });
    }
  };

  // ── número de força ──
  let numero: THREE.Sprite | null = null;
  if (s.forca) {
    const n = document.createElement('canvas'); n.width = 512; n.height = 256; const g = n.getContext('2d')!;
    g.font = '900 170px "Arial Black", "Segoe UI Black", Poppins, Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 44; g.strokeStyle = '#17141c'; g.strokeText(s.forca, 256, 134, 470); g.fillStyle = corForca(s.forca); g.fillText(s.forca, 256, 134, 470);
    const t = new THREE.CanvasTexture(n); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, fog: false, transparent: true }); lixo.push(t, m);
    numero = new THREE.Sprite(m); numero.scale.set(1.3 * H, 0.65 * H, 1); numero.renderOrder = 5; grupo.add(numero);
  }
  const emCamada = () => grupo.traverse(o => o.layers.set(CAMADA_SEM_TINTA));

  // ── pose ──
  const m4 = new THREE.Matrix4(), ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3();
  /** põe o nó em `de` com o eixo −Y (ou +Y) apontando para `ate`, mantendo a frente o mais perto possível de `frente` */
  const mirar = (o: THREE.Object3D, de: V, ate: V, frente: V, paraCima = false) => {
    ey.subVectors(ate, de).normalize(); if (!paraCima) ey.negate();
    ex.crossVectors(ey, frente); if (ex.lengthSq() < 1e-6) ex.set(1, 0, 0); ex.normalize(); ez.crossVectors(ex, ey);
    o.position.copy(de); o.quaternion.setFromRotationMatrix(m4.makeBasis(ex, ey, ez));
  };
  const Z = new THREE.Vector3(0, 0, 1), giroQ = new THREE.Quaternion(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  let montado = false;
  return {
    grupo, espec: s, ombroX: (tw / 2 + bl / 2 - 0.005) * H, pernaX: (pl / 2 + 0.006) * H, ladoBraco: bl * H,
    posar(p) {
      if (!montado) { vestirTronco(p.base.distanceTo(p.topo) / H); vestirPernas(p.pernas[0].quadril.distanceTo(p.pernas[0].joelho) / H); emCamada(); montado = true; }
      mirar(tronco, p.base, p.topo, Z, true); nT.scale.y = p.base.distanceTo(p.topo) / (altTronco * H);
      mirar(cabeca, p.topo, tmp.addVectors(p.topo, p.cabeca.cima), Z, true);
      cabeca.quaternion.multiply(giroQ.setFromEuler(new THREE.Euler(p.cabeca.aceno ?? 0, p.cabeca.giro, 0, 'YXZ')));
      chapeu.rotation.z = p.balancoChapeu ?? 0;
      p.bracos.forEach((b, i) => {
        // a "frente" do braço acompanha a dobra do cotovelo, para os blocos não torcerem
        tmp.subVectors(b.cotovelo, b.ombro).normalize(); tmp2.subVectors(b.mao, b.cotovelo).normalize();
        const f = Math.abs(tmp.z) > 0.85 ? new THREE.Vector3(0, tmp.z > 0 ? 1 : -1, 0) : Z;
        mirar(bra[i].cima, b.ombro, b.cotovelo, f); mirar(bra[i].baixo, b.cotovelo, b.mao, Math.abs(tmp2.z) > 0.85 ? new THREE.Vector3(0, tmp2.z > 0 ? 1 : -1, 0) : Z);
      });
      p.pernas.forEach((q, i) => {
        const cima = new THREE.Vector3(0, 1, 0);
        const frente = (a: V, b: V) => (Math.abs(tmp.subVectors(b, a).normalize().z) > 0.85 ? cima : Z);
        mirar(per[i].coxa, q.quadril, q.joelho, frente(q.quadril, q.joelho)); mirar(per[i].canela, q.joelho, q.pe, frente(q.joelho, q.pe));
        per[i].pe.position.copy(q.pe).setY(q.pe.y - 0.1 * H);
      });
      if (numero) numero.position.copy(p.topo).add(tmp.set(0, (ch + (s.chapeu ? 0.94 : 0.42)) * H, 0));
    },
    expressar(x) { desenharRosto(g2, cv.width, cv.height, s, x); texR.needsUpdate = true; },
    luz(c) { uPreenche.value.copy(c); },
    dispose() { for (const x of lixo) x.dispose(); },
  };
}
