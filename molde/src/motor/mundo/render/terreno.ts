// Terreno: malha seguindo altura(x,z), cor pintada por zonas (pisos) num canvas + detalhe em atlas (grama, pedra, lajes, tábuas)
// + chão queimado atrás da frente de fogo (máscara compartilhada em TOM.uQueima).
import * as THREE from 'three';
import type { Vec2 } from '../../nucleo/tipos';
import type { LugarMundo, TipoPiso } from '../lugares/base';
import { atlasChao, semente, tela } from './pintura';
import { duasCores } from './tom';

const PISO: Record<TipoPiso, { cor: string; claro: string; escuro: string; det: number }> = {
  grama: { cor: '#78b444', claro: '#8fca55', escuro: '#5f9c34', det: 0 },
  'grama-seca': { cor: '#a8a24c', claro: '#bcb35a', escuro: '#8c8a40', det: 0 },
  terra: { cor: '#c9a06a', claro: '#d8b27e', escuro: '#b08a58', det: 0 },
  campo: { cor: '#b98d55', claro: '#c99c62', escuro: '#a07848', det: 0 },
  rua: { cor: '#c6bba8', claro: '#d2c8b6', escuro: '#b4a994', det: 1 },
  pedra: { cor: '#d6cab6', claro: '#e0d6c4', escuro: '#c4b8a4', det: 2 },
  calcada: { cor: '#e0d7c6', claro: '#e9e1d2', escuro: '#cfc5b3', det: 2 },
  areia: { cor: '#e4cf98', claro: '#eedcaa', escuro: '#d4bc84', det: 0 },
  cascalho: { cor: '#c2b49a', claro: '#d0c4aa', escuro: '#ab9e86', det: 0 },
  madeira: { cor: '#d09a62', claro: '#dcaa72', escuro: '#bc8a56', det: 3 },
  rocha: { cor: '#c08a5a', claro: '#cf9c6a', escuro: '#a8784e', det: 0 },
};

/** região pintada em detalhe (núcleo) */
function nucleo(L: LugarMundo) {
  const [x0, z0, x1, z1] = L.limites; const m = L.sala ? 1 : 45;
  const lado = Math.max(x1 - x0, z1 - z0) + 2 * m; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return { x: cx - lado / 2, z: cz - lado / 2, lado };
}

function pintarChao(L: LugarMundo) {
  const N = 2048; const nc = nucleo(L); const px = N / nc.lado;
  const cor = tela(N), sel = tela(N); const g = cor.getContext('2d')!, s = sel.getContext('2d')!;
  const r = semente(L.nome.length * 131 + 7);
  const P = (p: Vec2): Vec2 => [(p[0] - nc.x) * px, (p[1] - nc.z) * px];
  const caminho = (ctx: CanvasRenderingContext2D, pts: Vec2[], fechado: boolean) => { ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = P(p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); if (fechado) ctx.closePath(); };
  const tmp = tela(N); const t = tmp.getContext('2d')!;
  const forma = (ctx: CanvasRenderingContext2D, fill: string, pts: Vec2[] | null, largura?: number) => {
    if (!pts) { ctx.fillStyle = fill; ctx.fillRect(0, 0, N, N); return; }
    if (largura) { ctx.lineWidth = largura * px; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = fill; caminho(ctx, pts, false); ctx.stroke(); }
    else { caminho(ctx, pts, true); ctx.fillStyle = fill; ctx.fill(); }
  };
  const pinta = (tipo: TipoPiso, pts: Vec2[] | null, largura?: number) => {
    const d = PISO[tipo];
    forma(s, `rgb(${Math.round(d.det / 3 * 255)},0,0)`, pts, largura);
    // a cor é pintada numa camada à parte: manchas só caem dentro da forma (source-atop)
    t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, N, N); forma(t, d.cor, pts, largura);
    t.globalCompositeOperation = 'source-atop';
    const area = pts ? bbox(pts.map(P), (largura ?? 0) * px) : [0, 0, N, N];
    const n = Math.min(500, Math.max(8, Math.round((area[2] - area[0]) * (area[3] - area[1]) / 9000)));
    for (let i = 0; i < n; i++) {
      const x = area[0] + r() * (area[2] - area[0]), y = area[1] + r() * (area[3] - area[1]), rr = (1.2 + r() * 3.5) * px;
      const gr = t.createRadialGradient(x, y, 0, x, y, rr); const c = r() < 0.5 ? d.claro : d.escuro;
      gr.addColorStop(0, c + '80'); gr.addColorStop(1, c + '00'); t.fillStyle = gr; t.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    if (tipo === 'campo') { t.strokeStyle = d.escuro + '90'; t.lineWidth = 0.18 * px; for (let x = 0; x < N; x += 0.9 * px) { t.beginPath(); t.moveTo(x, 0); t.lineTo(x, N); t.stroke(); } }
    if (tipo === 'cascalho' || tipo === 'terra') for (let i = 0; i < n * 8; i++) { t.fillStyle = r() < 0.5 ? '#ffffff30' : '#5a463030'; const x = area[0] + r() * (area[2] - area[0]), y = area[1] + r() * (area[3] - area[1]); t.fillRect(x, y, 0.08 * px + 1, 0.08 * px + 1); }
    if (tipo === 'grama') for (let i = 0; i < n * 3; i++) { t.fillStyle = ['#f7f3e8', '#f4d24a', '#f3a9bb'][Math.floor(r() * 3)]; const x = area[0] + r() * (area[2] - area[0]), y = area[1] + r() * (area[3] - area[1]); t.beginPath(); t.arc(x, y, 0.05 * px + 0.6, 0, 7); t.fill(); }
    g.drawImage(tmp, 0, 0);
  };
  pinta(L.pisoBase, null);
  for (const p of L.pisos) pinta(p.tipo, p.pontos, p.largura);
  const tc = new THREE.CanvasTexture(cor); tc.colorSpace = THREE.SRGBColorSpace; tc.anisotropy = 8; tc.wrapS = tc.wrapT = THREE.ClampToEdgeWrapping; tc.flipY = false;
  const ts = new THREE.CanvasTexture(sel); ts.colorSpace = THREE.NoColorSpace; ts.minFilter = ts.magFilter = THREE.NearestFilter; ts.generateMipmaps = false; ts.flipY = false;
  return { tc, ts, nc };
}
function bbox(pts: Vec2[], m: number): [number, number, number, number] {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return [a - m, b - m, c + m, d + m];
}
export function construirTerreno(L: LugarMundo): { malha: THREE.Mesh; dispose(): void } {
  const { tc, ts, nc } = pintarChao(L);
  let geo: THREE.BufferGeometry;
  if (L.sala) {
    const S = L.sala; geo = new THREE.PlaneGeometry(S.x1 - S.x0, S.z1 - S.z0, 4, 4); geo.rotateX(-Math.PI / 2); geo.translate((S.x0 + S.x1) / 2, 0, (S.z0 + S.z1) / 2);
  } else {
    const T = L.terreno ?? 420; const [x0, z0, x1, z1] = L.limites; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const seg = Math.min(300, Math.round(T / 1.6));
    geo = new THREE.PlaneGeometry(T, T, seg, seg); geo.rotateX(-Math.PI / 2); geo.translate(cx, 0, cz);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, (L.alturaTerreno ?? L.altura)(p.getX(i), p.getZ(i)));
    geo.computeVertexNormals();
  }
  // rocha nas encostas íngremes (mina, morros)
  const n = geo.attributes.normal, nr = new Float32Array(n.count); const inc = L.rochaInclinacao ?? 0;
  if (inc > 0) for (let i = 0; i < n.count; i++) nr[i] = THREE.MathUtils.smoothstep(1 - n.getY(i), inc * 0.6, inc);
  geo.setAttribute('aRocha', new THREE.BufferAttribute(nr, 1));
  const base = PISO[L.pisoBase];
  const U = {
    uCorChao: { value: tc }, uSelChao: { value: ts }, uAtlas: { value: atlasChao() },
    uNucleo: { value: new THREE.Vector4(nc.x, nc.z, nc.lado, nc.lado) },
    uBaseCor: { value: new THREE.Color(base.cor) }, uBaseSel: { value: base.det / 3 }, uCorRocha: { value: new THREE.Color('#bf8858') },
  };
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  duasCores(mat, {
    chave: 'terreno',
    declVert: 'attribute float aRocha; varying float vRocha;',
    vertice: 'vRocha = aRocha;',
    declFrag: 'uniform sampler2D uCorChao; uniform sampler2D uSelChao; uniform sampler2D uAtlas; uniform vec4 uNucleo; uniform vec3 uBaseCor; uniform float uBaseSel; uniform vec3 uCorRocha; varying float vRocha;',
    cor: `{
      vec2 uvc = ( vMundo.xz - uNucleo.xy ) / uNucleo.zw;
      bool dentro = uvc.x >= 0.0 && uvc.y >= 0.0 && uvc.x <= 1.0 && uvc.y <= 1.0;
      vec3 alb = dentro ? texture2D( uCorChao, uvc ).rgb : uBaseCor;
      float sel = dentro ? texture2D( uSelChao, uvc ).r : uBaseSel;
      float idx = floor( sel * 3.0 + 0.5 );
      vec2 dd = vMundo.xz / 4.0;
      vec2 cel = vec2( mod( idx, 2.0 ), floor( idx / 2.0 ) ) * 0.5;
      vec3 det = textureGrad( uAtlas, cel + ( fract( dd ) * 0.996 + 0.002 ) * 0.5, dFdx( dd ) * 0.5, dFdy( dd ) * 0.5 ).rgb;
      // paredão: estratos ocre/creme ondulados + manchas
      float est = sin( vMundo.y * 1.7 + sin( vMundo.x * 0.21 + vMundo.z * 0.17 ) * 1.6 );
      vec3 rocha = uCorRocha * ( 0.86 + 0.16 * smoothstep( -0.3, 0.3, est ) ) * mix( vec3( 1.0 ), vec3( 1.08, 1.0, 0.86 ), step( 0.75, est ) );
      alb = mix( alb, rocha, vRocha );
      diffuseColor.rgb *= alb * mix( vec3( 1.0 ), det, 0.9 );
      float q = queimaEm( vMundo );
      // queimado: terra preta/carvão com manchas de cinza (bem visível)
      // manchas tortas em duas escalas (o seno alinhado aos eixos virava zigue-zague de tapete visto de cima)
      vec2 xz = vMundo.xz;
      float ca = sin( dot( xz, vec2( 0.91, 0.37 ) ) + 2.1 * sin( dot( xz, vec2( -0.29, 0.61 ) ) ) + 1.3 * sin( dot( xz, vec2( 0.53, -0.17 ) ) ) );
      float cb1 = sin( dot( xz, vec2( -1.7, 2.3 ) ) + 2.6 * sin( dot( xz, vec2( 1.13, 0.71 ) ) ) );
      float cinza = smoothstep( -0.7, 1.0, ca * 0.65 + cb1 * 0.35 );
      // carvão não é preto puro: à noite, preto * luar = buraco sem detalhe (luma 0,14). Cinza-carvão com cinzas claras
      // pouco azul no albedo: a sombra do mundo é azul (#5262a8) e deixava o queimado azul-marinho, parecendo água
      vec3 carvao = mix( vec3( 0.105, 0.066, 0.030 ), vec3( 0.24, 0.175, 0.095 ), cinza * 0.7 );
      diffuseColor.rgb = mix( diffuseColor.rgb, carvao, smoothstep( 0.02, 0.45, q ) * 0.97 );
    }`,
    emis: `{ float q = queimaEm( vMundo ); totalEmissiveRadiance += vec3( 1.0, 0.32, 0.06 ) * 0.9 * smoothstep( 0.0, 0.08, q ) * ( 1.0 - smoothstep( 0.15, 0.6, q ) );
      // queimado: base quente (não azula na sombra) + brasinhas espalhadas que pulsam
      float qq = smoothstep( 0.3, 0.7, q ); totalEmissiveRadiance += vec3( 0.030, 0.019, 0.010 ) * qq;
      vec2 cb = floor( vMundo.xz * 2.2 ); vec2 fb = fract( vMundo.xz * 2.2 ) - 0.5;
      float hb = fract( sin( dot( cb, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
      float br = step( 0.9, hb ) * ( 1.0 - smoothstep( 0.10, 0.20, length( fb ) ) ) * ( 0.6 + 0.4 * sin( uTempo * 3.0 + hb * 90.0 ) );
      totalEmissiveRadiance += vec3( 1.0, 0.30, 0.05 ) * br * qq; }`,
  });
  const ob = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { Object.assign(sh.uniforms, U); ob.call(mat, sh, r); };
  const malha = new THREE.Mesh(geo, mat); malha.receiveShadow = true; malha.castShadow = !L.sala;
  return { malha, dispose() { geo.dispose(); mat.dispose(); tc.dispose(); ts.dispose(); } };
}
