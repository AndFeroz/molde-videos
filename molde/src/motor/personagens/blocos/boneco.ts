// BONECO DE BLOCOS 3D (browser): monta as peças a partir da receita e posa pelo esqueleto. Não conhece o motor de histórias.
// Espaço local: +Z = frente, +Y = cima, −X = direita do personagem; origem = entre os pés.
import * as THREE from 'three';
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
  /** medidas em metros para quem monta a pose: ombro e perna (distância do centro), braço, antebraço, perna (quadril → tornozelo) e tornozelo */
  m: { ombroX: number; ombroY: number; pernaX: number; braco1: number; braco2: number; perna: number; tornozelo: number; tronco: number; troncoLP: [number, number]; lado: number };
  posar(p: PoseBlocos): void; expressar(r: Rosto): void; luz(preenche: THREE.Color): void; dispose(): void;
}

function sorteio(s: number) { let a = (s * 2654435761) >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; }

/** granulado de feltro/plástico fosco: manchinhas claras e escuras; repete a cada 0,6 m */
const graos: (THREE.Texture | undefined)[] = [];
export function texGrao(leve = false): THREE.Texture {
  let grao = graos[+leve]; if (grao) return grao; const f = leve ? 0.16 : 0.42;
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

/** caixa de cantos redondos com malha subdividida: dobra sem emenda e aceita sombra por vértice */
export function caixaMacia(w: number, h: number, d: number, r: number, div: [number, number, number], N = 4): THREE.BufferGeometry {
  const dim = [w, h, d], seg = div.map(m => m + 2 * N);
  const tab = dim.map((a, e) => { const c = a / 2 - r, t: number[] = [];
    for (let i = N; i > 0; i--) t.push(-c - r * Math.tan(Math.PI / 4 * i / N)); for (let i = 0; i <= div[e]; i++) t.push(-c + 2 * c * i / div[e]); for (let i = 1; i <= N; i++) t.push(c + r * Math.tan(Math.PI / 4 * i / N)); return t; });
  const g = new THREE.BoxGeometry(1, 1, 1, seg[0], seg[1], seg[2]), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(tab[0][Math.round((p.getX(i) + 0.5) * seg[0])], tab[1][Math.round((p.getY(i) + 0.5) * seg[1])], tab[2][Math.round((p.getZ(i) + 0.5) * seg[2])]);
    q.set(THREE.MathUtils.clamp(v.x, r - w / 2, w / 2 - r), THREE.MathUtils.clamp(v.y, r - h / 2, h / 2 - r), THREE.MathUtils.clamp(v.z, r - d / 2, d / 2 - r));
    v.sub(q).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
/** número de força flutuante (sempre de frente para a câmera), com halo escuro suave: legível até na frente de telhado ou nuvem */
export function criarNumero(txt: string, largura: number): THREE.Sprite {
  const n = document.createElement('canvas'); n.width = 768; n.height = 384; const g = n.getContext('2d')!;
  g.font = '900 170px "Arial Black", "Segoe UI Black", Poppins, Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  (g as unknown as { letterSpacing: string }).letterSpacing = '10px';
  const max = 640, x = 384, y = 198; g.lineWidth = 46; g.strokeStyle = '#17141c';
  const h = document.createElement('canvas'); h.width = 192; h.height = 96; const gh = h.getContext('2d')!, lt = Math.min(max, g.measureText(txt).width) / 8 + 12, rad = gh.createRadialGradient(0, 0, 0, 0, 0, 1);
  rad.addColorStop(0, 'rgba(16,28,80,.5)'); rad.addColorStop(0.55, 'rgba(16,28,80,.3)'); rad.addColorStop(1, 'rgba(16,28,80,0)'); gh.translate(96, 49); gh.scale(lt, 42); gh.fillStyle = rad; gh.fillRect(-1, -1, 2, 2);
  g.strokeText(txt, x, y, max);
  const gr = g.createLinearGradient(0, 134, 0, 264); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, corForca(txt)); gr.addColorStop(1, corForca(txt)); g.fillStyle = gr; g.fillText(txt, x, y, max);
  const t = new THREE.CanvasTexture(n); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: t, fog: false, transparent: true, alphaTest: 0.3 }); m.color.setScalar(1.5);
  const s = new THREE.Sprite(m); s.scale.set(largura * 1.5, largura * 0.75, 1); s.renderOrder = 6; s.layers.set(CAMADA_SEM_TINTA);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(h), fog: false, transparent: true, depthWrite: false })); halo.renderOrder = 5; halo.layers.set(CAMADA_SEM_TINTA); s.add(halo); return s;
}
const degrau = THREE.MathUtils.smoothstep;
/** osso de um membro: ponto de origem, orientação, altura de repouso (y) e esticada */
interface Osso { o: THREE.Vector3; q: THREE.Quaternion; y: number; k: number }

export function criarBoneco(s: EspecBlocos): Boneco {
  const H = s.HH, P = s.prop, C = s.cores, grupo = new THREE.Group(), r = sorteio(s.semente + 7);
  const uPreenche = { value: new THREE.Color(0.35, 0.35, 0.35) };
  const lixo: { dispose(): void }[] = [];
  // ── material: fosco com granulado + estúdio preso à câmera: principal lateral macia, preenchimento frio e contraluz de borda ──
  const preparar = <M extends THREE.MeshStandardMaterial>(m: M): M => {
    m.onBeforeCompile = sh => {
      sh.uniforms.uPreenche = uPreenche;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uPreenche;')
        .replace('#include <opaque_fragment>', `
          vec3 olho = normalize( vViewPosition );
          float principal = pow( clamp( dot( normal, vec3( -0.55, 0.5, 0.67 ) ) * 0.55 + 0.45, 0.0, 1.0 ), 1.5 );
          float borda = pow( 1.0 - clamp( dot( normal, olho ), 0.0, 1.0 ), 0.85 );
          vec3 estudio = vec3( 1.04, 1.0, 0.94 ) * principal * 1.02 + vec3( 0.86, 0.94, 1.1 ) * 0.16;
          estudio += vec3( 1.25, 1.02, 0.72 ) * borda * max( dot( normal, vec3( 0.82, 0.38, -0.43 ) ), 0.0 ) * 2.6;
          estudio += vec3( 0.7, 0.9, 1.25 ) * borda * max( dot( normal, vec3( -0.86, 0.25, -0.44 ) ), 0.0 ) * 1.6;
          float brilho = pow( max( dot( normal, normalize( vec3( -0.55, 0.5, 0.67 ) + olho ) ), 0.0 ), 22.0 );
          outgoingLight += ( diffuseColor.rgb * estudio + vColorBrilho * brilho ) * uPreenche;
          #include <opaque_fragment>`.replace('vColorBrilho', '0.045'));
    };
    m.customProgramCacheKey = () => 'boneco-blocos-2'; lixo.push(m); return m;
  };
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  /** pele e peças lisas usam o mesmo grão com menos contraste */
  const mat = (cor: string, liso = false) => {
    const k = cor + liso; let m = mats.get(k);
    if (!m) mats.set(k, m = preparar(new THREE.MeshStandardMaterial({ color: cor, vertexColors: true, map: texGrao(cor === C.pele || liso), bumpMap: texGrao(), bumpScale: cor === C.pele || liso ? 0.15 : 0.5, roughness: liso ? 0.42 : 0.58, metalness: 0 })));
    return m;
  };
  /** bloco de cantos redondos (medidas em HH), centrado em (x, y, z) */
  const bloco = (pai: THREE.Object3D, cor: string, w: number, h: number, d: number, x = 0, y = 0, z = 0, o: { canto?: number; liso?: boolean; ao?: number; /** sombra de contato pintada (coordenadas do bloco em HH) */ sombra?: (x: number, y: number, z: number) => number; div?: [number, number, number] } = {}) => {
    const lado = Math.min(w, h, d);
    const geo = caixaMacia(w * H, h * H, d * H, Math.min(o.canto ?? P.canto, lado * 0.495) * H, o.div ?? (o.sombra ? [8, 10, 6] : [1, 1, 1]));
    const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, cores = new Float32Array(p.count * 3), a = r(), b = r();
    for (let i = 0; i < p.count; i++) {
      // textura em metros (mesmo grão em qualquer bloco) e base um pouco mais escura (oclusão barata)
      const X = p.getX(i), Yy = p.getY(i), Z = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
      const [u, v] = nz >= nx && nz >= ny ? [X, Yy] : nx >= ny ? [Z, Yy] : [X, Z];
      uv.setXY(i, u / 0.6 + a, v / 0.6 + b);
      cores.fill((1 - (o.ao ?? 0.1) * (0.5 - Yy / (h * H))) * (o.sombra ? o.sombra(X / H, Yy / H, Z / H) : 1), i * 3, i * 3 + 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cores, 3)); lixo.push(geo);
    const m = new THREE.Mesh(geo, mat(cor, o.liso)); m.position.set(x * H, y * H, z * H); m.castShadow = m.receiveShadow = true; pai.add(m); return m;
  };
  const no = (pai: THREE.Object3D = grupo) => { const g = new THREE.Group(); pai.add(g); return g; };

  // ── tronco ── (origem na barra, sobe até o queixo; altura 1 = altura do corpo, esticada ao posar)
  const [tw, th0, td] = P.tronco, R = s.roupa, tipo = R?.tipo ?? 'camisa';
  const tronco = no(); const nT = no(tronco);
  const vestirTronco = (th: number) => {
    const f = td / 2;
    // sombra da cabeça no alto, vinco junto dos braços
    bloco(nT, C.camisa, tw, th, td, 0, th / 2, 0, { sombra: (x, y) => (1 - 0.34 * degrau(y, th / 2 - 0.2, th / 2 - 0.01) * (1 - degrau(Math.abs(x), cw * 0.36, cw * 0.56))) * (1 - 0.16 * degrau(Math.abs(x), tw / 2 - 0.12, tw / 2)) });
    if (tipo !== 'camiseta' && tipo !== 'listrado' && tipo !== 'vestido') for (const k of [-1, 1]) { // gola em duas pontas
      const g = bloco(nT, tipo === 'macacao' || tipo === 'avental' ? C.camisa : R?.segunda ?? C.camisa, 0.34, 0.15, 0.09, k * 0.19, th - 0.075, f, { canto: 0.04, ao: 0 }); g.rotation.z = k * 0.4;
    }
    const bar = s.barriga > 0.5 ? 0.13 : 0;   // barrigão: bloco à frente do tronco
    if (bar) bloco(nT, C.camisa, tw * 0.88, th * 0.66, 0.3, 0, th * 0.39, f - 0.02, { canto: 0.12, ao: 0.16 });
    if (bar && tipo === 'casaco') for (const k of [-1, 1]) for (let i = 0; i < 3; i++) bloco(nT, C.detalhe, 0.11, 0.11, 0.05, k * 0.2, th * (0.2 + i * 0.19), f + bar + 0.012, { canto: 0.024, liso: true });
    else if (tipo === 'camisa' || tipo === 'casaco' || tipo === 'uniforme' || tipo === 'jaleco') {
      bloco(nT, C.camisa, 0.17, th * 0.84, 0.03, 0, th * 0.45, f + 0.004, { canto: 0.014 });
      for (let i = 0; i < 3; i++) bloco(nT, C.detalhe, 0.085, 0.085, 0.04, 0, th * (0.2 + i * 0.25), f + 0.028, { canto: 0.019, liso: true });
    }
    if (tipo === 'macacao' || tipo === 'avental') {
      bloco(nT, R!.cor, tw * 0.68, th * 0.62, 0.06, 0, th * 0.33, f + 0.01, { canto: 0.03 }); bloco(nT, R!.cor, tw * 0.4, th * 0.24, 0.04, 0, th * 0.44, f + 0.045, { canto: 0.018, ao: 0.3 }); if (tipo === 'avental') bloco(nT, R!.cor, tw * 0.8, 0.66, 0.05, 0, -0.24, f + 0.045, { canto: 0.024, ao: 0.16 }); bloco(nT, R!.cor, tw + 0.03, th * 0.26, td + 0.03, 0, th * 0.125, 0);
      for (const k of [-1, 1]) { bloco(nT, R!.cor, 0.11, th * 0.5, td + 0.04, k * tw * 0.27, th * 0.77, 0, { canto: 0.02 }); bloco(nT, C.detalhe, 0.08, 0.08, 0.04, k * tw * 0.27, th * 0.58, f + 0.05, { canto: 0.02, liso: true }); }
    }
    if (tipo === 'terno') for (const k of [-1, 1]) { const g = bloco(nT, R!.segunda ?? '#fff', 0.1, th * 0.5, 0.03, k * 0.07, th * 0.72, f + 0.008, { canto: 0.012 }); g.rotation.z = -k * 0.2; }
    if (R?.gravata) bloco(nT, R.gravata, 0.1, th * 0.5, 0.05, 0, th * 0.68, f + 0.03, { canto: 0.02 });
    if (R?.faixa) { const g = bloco(nT, R.faixa, 0.15, Math.hypot(tw, th) * 0.9, 0.03, 0, th * 0.5, f + 0.012, { canto: 0.012 }); g.rotation.z = Math.atan2(tw, th); }
    if (R?.listras) for (let i = 0; i < 3; i++) bloco(nT, R.listras, tw + 0.012, th * 0.1, td + 0.012, 0, th * (0.2 + i * 0.27), 0, { canto: 0.02 });
    if (R?.cinto) { bloco(nT, R.cinto, tw + 0.03, 0.12, td + 0.03, 0, 0.1, 0, { canto: 0.025 }); bloco(nT, C.detalhe, 0.14, 0.12, 0.04, 0, 0.1, f + 0.02, { canto: 0.02, liso: true }); }
    if (tipo === 'vestido' || tipo === 'batina') bloco(nT, R!.cor, tw + 0.16, 0.8, td + 0.2, 0, -0.32, 0);
  };

  if (s.enfeites.includes('dragonas')) for (const k of [-1, 1]) { const g = bloco(nT, '#ffcf3f', 0.34, 0.09, td * 0.72, k * (tw / 2 - 0.12), th0 + 0.03, 0, { canto: 0.04, liso: true }); g.rotation.z = -k * 0.06; for (let i = -2; i <= 2; i++) bloco(nT, '#f2b01e', 0.05, 0.14, 0.09, k * (tw / 2 + 0.06), th0 - 0.03, i * 0.11, { canto: 0.02, liso: true }); }
  if (s.enfeites.includes('medalha')) { bloco(nT, '#2f6fe0', 0.13, 0.17, 0.04, tw * 0.3, th0 * 0.83, td / 2 + 0.02, { canto: 0.012 }); bloco(nT, '#ffcf3f', 0.19, 0.19, 0.06, tw * 0.3, th0 * 0.7, td / 2 + (s.barriga > 0.5 ? 0.14 : 0.03), { canto: 0.06, liso: true }).rotation.z = Math.PI / 4; }

  // ── cabeça ── (origem no queixo)
  const [cw, ch, cd] = P.cabeca; const cabeca = no();
  bloco(cabeca, C.pele, cw, ch, cd, 0, ch / 2, 0, { canto: 0.2, ao: 0.08, sombra: (_x, y) => (s.chapeu ? 1 - 0.3 * degrau(y, ch * 0.2, ch * 0.36) : 1) });
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = Math.round(640 * ch / cw); const g2 = cv.getContext('2d')!;
  const texR = new THREE.CanvasTexture(cv); texR.colorSpace = THREE.SRGBColorSpace; texR.anisotropy = 4; lixo.push(texR);
  const mR = preparar(new THREE.MeshStandardMaterial({ map: texR, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const gR = new THREE.PlaneGeometry(cw * H, ch * H); lixo.push(gR);
  const rosto = new THREE.Mesh(gR, mR); rosto.position.set(0, ch / 2 * H, (cd / 2 + 0.004) * H); rosto.receiveShadow = true; rosto.renderOrder = 2; cabeca.add(rosto);
  for (const k of [-1, 1]) if (!['comprido', 'cacheado'].includes(s.cabelo)) bloco(cabeca, C.pele, 0.07, 0.2, 0.2, k * (cw / 2 + 0.015), ch * 0.45, 0, { canto: 0.03 });
  if (s.barba) { bloco(cabeca, C.cabelo, cw * 0.9, 0.26, 0.3, 0, -0.02, cd / 2 - 0.08, { canto: 0.1, ao: 0.3 }); bloco(cabeca, C.cabelo, cw * 0.56, 0.2, 0.24, 0, -0.14, cd / 2 - 0.06, { canto: 0.09, ao: 0.3 }); for (const k of [-1, 1]) bloco(cabeca, C.cabelo, 0.12, 0.44, cd * 0.62, k * (cw / 2 - 0.01), 0.2, 0.16, { canto: 0.055 }); }
  if (s.bigode) for (const k of [-1, 1]) { const m = bloco(cabeca, C.cabelo, 0.27, 0.115, 0.12, k * 0.13, ch * 0.262, cd / 2 + 0.03, { canto: 0.06, ao: 0.25 }); m.rotation.z = -k * 0.2; const p = bloco(cabeca, C.cabelo, 0.1, 0.14, 0.1, k * 0.275, ch * 0.262, cd / 2 + 0.02, { canto: 0.045 }); p.rotation.z = k * 0.35; }
  vestirCabelo(); const chapeu = no(cabeca); chapeu.position.y = ch * 0.85 * H; vestirChapeu();

  function vestirCabelo() {
    const cor = C.cabelo, f = s.cabelo, chap = !!s.chapeu, X = cw / 2, Z = cd / 2;
    if (f === 'careca') return;
    if (f === 'cacheado') { // cachos = cubinhos tortos em camadas, saindo por baixo do chapéu
      const cacho = (x: number, y: number, z: number, t: number) => { const m = bloco(cabeca, cor, t, t, t, x, y, z, { canto: t * 0.36, ao: 0.35 }); m.rotation.set((r() - 0.5) * 0.5, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5); };
      const J = () => (r() - 0.5) * 0.05, T = () => 0.27 + r() * 0.04;
      for (let y = 0.27; y < ch * 0.88; y += 0.215) {
        for (let x = -X; x <= X + 0.01; x += cw / 5) cacho(x + J(), y + J(), -Z - 0.01 + J(), T());
        for (const k of [-1, 1]) for (let z = -Z + 0.12; z < (y < 0.6 ? 0.02 : Z - 0.2); z += 0.22) cacho(k * (X - 0.015) + J() * 0.6, y + J(), z + J(), T());
      }
      for (const [x, y, t] of [[-0.44, 0.78, 0.23], [-0.3, 0.845, 0.21], [-0.14, 0.865, 0.2], [0.02, 0.87, 0.19], [0.16, 0.865, 0.19], [0.31, 0.845, 0.21], [0.45, 0.8, 0.22]]) cacho(x * cw, y * ch, Z + 0.0 - 0.1 * +(Math.abs(x) > 0.4), t);
      if (!chap) for (let x = -X; x <= X + 0.01; x += cw / 5) for (let z = -Z; z <= Z + 0.01; z += cd / 5) cacho(x + J(), ch + 0.03 + J(), z + J(), T() + 0.04);
      return;
    }
    const calvo = f === 'calvo';
    if (!chap && !calvo) bloco(cabeca, cor, cw + 0.1, 0.4, cd + 0.1, 0, ch * 0.92, 0, { canto: 0.18, ao: 0.22 });   // capacete macio de cabelo até a linha da testa
    bloco(cabeca, cor, cw + 0.08, ch * (calvo ? 0.4 : 0.75), 0.12, 0, ch * 0.6, -Z);
    for (const k of [-1, 1]) bloco(cabeca, cor, 0.08, ch * 0.42, cd * 0.62, k * (X + 0.015), ch * 0.72, -0.1);
    if (f === 'franja' || f === 'curto') bloco(cabeca, cor, cw + 0.05, f === 'franja' ? 0.2 : 0.11, 0.07, 0, ch * (f === 'franja' ? 0.86 : 0.93), Z + 0.01);
    if (f === 'liso-lado') { const m = bloco(cabeca, cor, cw * 0.75, 0.17, 0.08, cw * 0.14, ch * 0.9, Z + 0.01); m.rotation.z = -0.16; }
    if (f === 'topete' && !chap) bloco(cabeca, cor, cw * 0.8, 0.26, 0.4, 0, ch + 0.14, Z - 0.14);
    if (f === 'espetado' && !chap) for (let x = -2; x <= 2; x++) for (let z = -1; z <= 1; z++) { const m = bloco(cabeca, cor, 0.16, 0.34, 0.16, x * 0.19, ch + 0.12, z * 0.28); m.rotation.set(z * 0.35, 0, -x * 0.2); }
    if (f === 'comprido') { bloco(cabeca, cor, cw + 0.1, ch * 1.35, 0.16, 0, ch * 0.3, -Z - 0.02); for (const k of [-1, 1]) bloco(cabeca, cor, 0.11, ch * 1.2, cd * 0.55, k * (X + 0.03), ch * 0.36, -0.16); }
    if (f === 'rabo') { const m = bloco(cabeca, cor, 0.24, 0.72, 0.22, 0, ch * 0.45, -Z - 0.2); m.rotation.x = 0.25; }
    if (f === 'coque') {
      const y = chap ? ch - 0.3 : ch + 0.3, z = -Z * (chap ? 1.3 : 0.3); bloco(cabeca, cor, 0.52, 0.44, 0.5, 0, y, z, { canto: 0.2, ao: 0.3 }); bloco(cabeca, '#ff6f91', 0.44, 0.1, 0.42, 0, y - 0.21, z, { canto: 0.05 });
      for (const k of [-1, 1]) { bloco(cabeca, cor, 0.13, 0.5, 0.2, k * (X - 0.02), ch * 0.56, Z - 0.16, { canto: 0.06, ao: 0.3 }); const m = bloco(cabeca, cor, k < 0 ? 0.62 : 0.42, 0.19, 0.12, k < 0 ? -0.2 : 0.32, ch * 0.83, Z + 0.015, { canto: 0.055 }); m.rotation.z = k < 0 ? 0.2 : -0.3; }
    }
    if (f === 'trancas') for (const k of [-1, 1]) for (let i = 0; i < 4; i++) bloco(cabeca, cor, 0.2 - i * 0.02, 0.18, 0.18, k * (X + 0.08), ch * 0.42 - i * 0.17, 0);
  }
  function vestirChapeu() {
    const c = s.chapeu; if (!c) return; const c2 = c.segunda ?? c.cor, w = cw + 0.12, d = cd + 0.12, pecas = chapeu;
    const copa = (h: number, k = 1, y = 0, cor = c.cor, canto = 0.09) => bloco(pecas, cor, w * k, h, d * k, 0, y + h / 2, 0, { canto });
    const aba = (k: number, cor = c.cor, y = 0) => bloco(pecas, cor, w * k, 0.07, d * k, 0, y + 0.03, 0, { canto: 0.03 });
    const viseira = (cor: string, l = 0.34) => bloco(pecas, cor, w * 0.86, 0.06, l, 0, 0.04, d / 2 + l / 2 - 0.05, { canto: 0.028, liso: true });
    switch (c.tipo) {
      case 'touca': { // copa macia, dobra lisa e pompom redondo
        bloco(pecas, c.cor, w * 0.98, 0.5, d * 0.98, 0, 0.27, 0, { canto: 0.22, sombra: (_x, y) => 1 - 0.3 * (1 - degrau(y, -0.09, 0.03)) });
        bloco(pecas, '#' + new THREE.Color(c.cor).multiplyScalar(0.72).getHexString(), w + 0.05, 0.22, d + 0.05, 0, 0.09, 0, { canto: 0.1 });
        bloco(pecas, c2, 0.3, 0.3, 0.3, 0, 0.61, 0, { canto: 0.15 }); break;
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

  // ── braços e pernas: um bloco inteiriço cada, que dobra no meio sem emenda (y = 0 na articulação, desce até a ponta) ──
  interface Peca { malha: THREE.Mesh; p0: Float32Array; n0: Float32Array }
  const vestirMembro = (pecas: Peca[], cor: string, w: number, topo: number, ponta: number, d: number, o: Parameters<typeof bloco>[8] = {}) => {
    const h = topo - ponta, malha = bloco(grupo, cor, w, h, d, 0, 0, 0, { div: [3, 18, 3], ...o }); malha.geometry.translate(0, (topo + ponta) / 2 * H, 0); malha.frustumCulled = false;
    pecas.push({ malha, p0: (malha.geometry.attributes.position.array as Float32Array).slice(), n0: (malha.geometry.attributes.normal.array as Float32Array).slice() });
  };
  const va = new THREE.Vector3(), vb = new THREE.Vector3();
  /** cortes[i] = [altura, meia-faixa] da transição entre o osso i e o i+1 */
  const dobrar = (pecas: Peca[], ossos: Osso[], cortes: [number, number][]) => {
    for (const { malha, p0, n0 } of pecas) {
      const P0 = malha.geometry.attributes.position, N0 = malha.geometry.attributes.normal;
      for (let i = 0; i < P0.count; i++) {
        const x = p0[i * 3], y = p0[i * 3 + 1], z = p0[i * 3 + 2]; let j = 0, w = 0;
        for (let c = 0; c < cortes.length; c++) { const t = degrau(-y, -cortes[c][0] - cortes[c][1], -cortes[c][0] + cortes[c][1]); if (t > 0) { j = c; w = t; } }
        const A = ossos[j], B = ossos[j + 1];
        va.set(x, (y - A.y) * A.k, z).applyQuaternion(A.q).add(A.o); vb.set(x, (y - B.y) * B.k, z).applyQuaternion(B.q).add(B.o); va.lerp(vb, w); P0.setXYZ(i, va.x, va.y, va.z);
        va.set(n0[i * 3], n0[i * 3 + 1], n0[i * 3 + 2]); vb.copy(va).applyQuaternion(B.q); va.applyQuaternion(A.q).lerp(vb, w).normalize(); N0.setXYZ(i, va.x, va.y, va.z);
      }
      P0.needsUpdate = N0.needsUpdate = true;
    }
  };
  const bl = P.braco, bd = td * 0.94, topoB = bl / 2, pontaB = -(th0 - bl / 2), alcance = -pontaB - 0.16, b1 = alcance * 0.505, b2 = alcance * 0.495;
  const bra = [0, 1].map(i => {
    const ps: Peca[] = [], dentro = i === 0 ? 1 : -1;   // lado encostado no tronco: mais escuro
    const vinco = (x: number) => 1 - 0.2 * degrau(x * dentro, bl / 2 - 0.12, bl / 2), manga = s.manga === 'curta' ? -(b1 + 0.08) : pontaB + 0.27;
    vestirMembro(ps, C.pele, bl, topoB - 0.03, pontaB, bd, { ao: 0, sombra: (x, y) => vinco(x) * (1 - 0.3 * degrau(y + (topoB - 0.03 + pontaB) / 2, manga - 0.1, manga)) });
    vestirMembro(ps, C.camisa, bl + 0.035, topoB, manga, bd + 0.035, { ao: 0.06, sombra: vinco });
    return ps;
  });
  const pl = P.perna, TORN = 0.12, compL = P.compPerna - TORN;
  const per = [0, 1].map(i => {
    const ps: Peca[] = [], dentro = i === 0 ? 1 : -1, topo = 0.1, ponta = -P.compPerna + 0.02;
    vestirMembro(ps, C.calca, pl, topo, ponta, td * 0.97, { ao: 0, sombra: (x, y) => { const Y = y + (topo + ponta) / 2; return (1 - 0.32 * degrau(Y, -0.16, 0)) * (1 - 0.24 * degrau(x * dentro, pl / 2 - 0.1, pl / 2)) * (1 - 0.18 * (1 - degrau(Y, ponta + 0.2, ponta + 0.34))); } });
    const pe = no(); bloco(pe, C.sapato, pl + 0.012, 0.25, td + 0.1, 0, 0.125 - TORN, 0.045, { canto: 0.08, liso: true });
    return { ps, pe };
  });

  // ── número de força ──
  let numero: THREE.Sprite | null = null;
  if (s.forca) { numero = criarNumero(s.forca, 2.3 * H); lixo.push(numero.material.map!, numero.material); grupo.add(numero); }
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
  const osso = (de: V, ate: V, y: number, comp: number): Osso => {
    tmp.subVectors(ate, de); const L = tmp.length(); tmp.divideScalar(L);
    // a "frente" acompanha a dobra, para o bloco não torcer
    mirar(guia, de, ate, Math.abs(tmp.z) > 0.8 ? tmp2.set(0, tmp.z > 0 ? 1 : -1, 0) : Z); return { o: de, q: guia.quaternion.clone(), y: y * H, k: L / (comp * H) };
  };
  const guia = new THREE.Object3D();
  vestirTronco(th0); emCamada();
  return {
    grupo, espec: s,
    m: { ombroX: (tw / 2 + bl / 2 + 0.012) * H, ombroY: -topoB * H, pernaX: (pl / 2 + 0.001) * H, braco1: b1 * H, braco2: b2 * H, perna: compL * H, tornozelo: TORN * H, tronco: th0 * H, troncoLP: [tw * H, td * H], lado: bl * H },
    posar(p) {
      mirar(tronco, p.base, p.topo, Z, true); nT.scale.y = p.base.distanceTo(p.topo) / (th0 * H);
      mirar(cabeca, p.topo, tmp.addVectors(p.topo, p.cabeca.cima), Z, true);
      cabeca.quaternion.multiply(giroQ.setFromEuler(new THREE.Euler(p.cabeca.aceno ?? 0, p.cabeca.giro, 0, 'YXZ')));
      chapeu.rotation.z = p.balancoChapeu ?? 0;
      p.bracos.forEach((b, i) => dobrar(bra[i], [osso(b.ombro, b.cotovelo, 0, b1), osso(b.cotovelo, b.mao, -b1, b2)], [[-b1 * H, 0.17 * H]]));
      p.pernas.forEach((q, i) => {
        dobrar(per[i].ps, [osso(q.quadril, q.joelho, 0, compL / 2), osso(q.joelho, q.pe, -compL / 2, compL / 2), { o: q.pe, q: new THREE.Quaternion(), y: -compL * H, k: 1 }], [[-compL / 2 * H, 0.17 * H], [(-compL + 0.05) * H, 0.07 * H]]);
        per[i].pe.position.copy(q.pe);
      });
      if (numero) numero.position.copy(p.topo).add(tmp.set(0, (ch + (s.chapeu ? 1.08 : s.cabelo === 'coque' ? 1.12 : 0.72)) * H, 0));
    },
    expressar(x) { desenharRosto(g2, cv.width, cv.height, s, x); texR.needsUpdate = true; },
    luz(c) { uPreenche.value.copy(c); },
    dispose() { for (const x of lixo) x.dispose(); },
  };
}
