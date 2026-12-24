// CENÁRIO EM BLOCOS: usado só quando a história tem personagem com `estilo: 'blocos'`. Mesmos dados do lugar (marcas, alturas,
// colisores): muda apenas o desenho. Lugar ou objeto sem versão em blocos devolve null e o motor usa o desenho de sempre.
import * as THREE from 'three';
import type { ContextoRender, Plano } from '../../nucleo/tipos';
import type { ModuloLugar, ModuloObjeto } from '../../nucleo/render-tipos';
import { hashStr } from '../../nucleo/util';
import { LUGARES } from '../catalogo';
import type { LugarMundo } from '../lugares/base';
import { distLinha } from '../lugares/base';
import { criarNumero, texGrao } from '../../personagens/blocos/boneco';
import { comLuzMacia, LUZ_BLOCOS, Obra, sorteio } from './obra';
import { PECAS, casinha } from './pecas';
import { LUGARES_PESCADOR, linhaViva } from './lugares-pescador';

export const usaBlocos = (p: Plano) => Object.values(p.personagens).some(x => x.visual.estilo === 'blocos');

/** o píer quebra daqui para a ponta (objeto pier-quebrado) */
export const QUEBRA = -18.4;
const TABUAS = ['#b98468', '#ab765c', '#c49074', '#b27e64'], PEDRAS = ['#d9d3e2', '#cbc5d8', '#e3dde8', '#d2cadb'];

function porto(L: LugarMundo, plano: Plano): { malhas: THREE.Mesh[]; postes: THREE.Vector3[]; ponta: THREE.Mesh[] } {
  const ponta = new Obra(sorteio(92), 2);   // fim do píer (z < -18): some quando entra o objeto pier-quebrado
  const barcoProprio = plano.objetosCena.some(o => o.tipo === 'barco' && o.lugar === 'porto');   // a história traz o barco do Tico: tira o do cenário
  const r = sorteio(91), perto = new Obra(r, 2), longe = new Obra(r, 1), postes: THREE.Vector3[] = [];
  // píer: tábuas soltas, vigas, estacas e guarda-corpo
  for (let z = -25.78, i = 0; z < 0; z += 0.46, i++) (z < QUEBRA ? ponta : perto).bloco(TABUAS[Math.floor(r() * 4)], [4.1 + r() * 0.1, 0.16, 0.43], [(r() - 0.5) * 0.06, -0.08 - r() * 0.012, z], { canto: 0.035, varia: 0.14 });
  for (const x of [-1, 1]) {
    perto.bloco('#7a4430', [0.24, 0.3, -QUEBRA], [x * 1.75, -0.3, QUEBRA / 2]); ponta.bloco('#7a4430', [0.24, 0.3, 26 + QUEBRA], [x * 1.75, -0.3, (QUEBRA - 26) / 2]);
    // guarda-corpo baixo: não tapa quem está no píer nem o monstro atrás
    for (let z = -25.6; z < 0; z += 3.65) { const o = z < QUEBRA ? ponta : perto;
      o.bloco('#8a4c33', [0.28, 4.2, 0.28], [x * 2.02, -1.72, z], { canto: 0.06 }).bloco('#fff3e2', [0.34, 0.1, 0.34], [x * 2.02, 0.42, z], { canto: 0.04 }).bloco('#c9f3fb', [0.5, 0.05, 0.5], [x * 2.02, -0.98, z], { canto: 0.02, ao: 0 });
      if (z < -3.7) o.bloco('#9c5839', [0.1, 0.11, 3.65], [x * 2.02, 0.24, z + 1.82], { canto: 0.035 });
    }
  }
  // cais: fileira de pedras grandes na borda e calçamento
  for (let x = -40; x < 40; x += 1.6) { if (Math.abs(x + 0.8) > 1.6) perto.bloco('#f4eef6', [1.56, 0.5, 0.8], [x + 0.8, -0.19, 0.4], { canto: 0.09, varia: 0.08 }); for (let k = 0; k < 3; k++) longe.bloco(PEDRAS[Math.floor(r() * 4)], [1.58, 0.9, 0.7], [x + 0.8 * (k % 2), -0.8 - k * 0.9, 0.42], { canto: 0.1, varia: 0.1 }); }
  perto.bloco('#f4eef6', [3.3, 0.5, 0.8], [0, -0.26, 0.4], { canto: 0.09 });
  for (let x = -18; x < 18; x += 1.2) for (let z = 0.82; z < 6.5; z += 1.14) perto.bloco(PEDRAS[Math.floor(r() * 4)], [1.16, 0.3, 1.1], [x + 0.6, -0.15 - r() * 0.012, z + 0.57], { canto: 0.07, varia: 0.08 });
  longe.bloco('#aaa2ba', [80, 0.4, 6.2], [0, -0.42, 3.5], { ao: 0 });   // rejunte: não deixa ver a água entre as pedras
  for (const x of [-29, 29]) longe.bloco(PEDRAS[0], [22, 0.3, 5.7], [x, -0.16, 3.65]);
  // terra em degraus (mesma altura do lugar), com caminho claro
  for (let x = -98; x < 98; x += 4) for (let z = 6.5; z < 90; z += 4) {
    const cx = x + 2, cz = z + 2, y = Math.min(L.altura(x, z), L.altura(x + 4, z + 4), L.altura(cx, cz)), trilha = Math.abs(cx) < 3 && z < 30;
    longe.bloco(trilha ? '#efd9bd' : ['#6fcf52', '#7ad85a', '#64c44c'][Math.floor(r() * 3)], [4.02, 3, 4.02], [cx, y - 1.5 + (y > 0.1 ? 0.1 : 0), cz], { canto: 0.14, varia: 0.05, ao: 0.5 });
  }
  // peças do lugar, nas mesmas posições
  L.objetos.forEach((o, i) => {
    const f = PECAS[o.tipo]; if (!f || (o.id === 'barco' && barcoProprio) || (o.tipo === 'poste' && o.pos[2] < -20)) return;   // o poste da ponta ficava na frente do monstro
    const h = hashStr(o.id ?? `${o.tipo}${i}`), alvo = Math.abs(o.pos[0]) > 25 || o.pos[2] > 15 ? longe : o.pos[2] < QUEBRA && Math.abs(o.pos[0]) < 2 ? ponta : perto;
    f(alvo.em(o.pos, o.giro ?? 0, o.escala ?? 1), o.tipo === 'barco' ? (o.id === 'barco' ? 0 : 1) : o.tipo === 'veleiro' ? (o.id ? 0 : 1) : h % 6 + i); alvo.em([0, 0, 0]);
    if (o.tipo === 'poste') postes.push(new THREE.Vector3(o.pos[0], o.pos[1] + 3.4, o.pos[2]));
  });
  // vila subindo o morro atrás do cais (depois do limite da câmera)
  for (const [x, z, t, g] of [[-9, 31, 'casa', 172], [9.5, 34, 'casa-alta', 188], [-24, 38, 'casa-alta', 165], [25, 40, 'casa', 196], [0, 52, 'casa', 180]] as const) PECAS[t](longe.em([x, L.altura(x, z) - 0.2, z], g), Math.floor(r() * 60));
  for (let i = 0; i < 26; i++) { const k = r() < 0.5 ? -1 : 1, x = k * (15 + r() * 45), z = 25 + r() * 45; PECAS[r() < 0.35 ? 'pinheiro' : 'arvore'](longe.em([x, L.altura(x, z) - 0.2, z], r() * 90, 0.7 + r() * 0.5), Math.floor(r() * 9)); }
  for (let i = 0; i < 70; i++) { const k = r() < 0.5 ? -1 : 1, x = k * (3.6 + r() * 16), z = 7 + r() * 16, y = L.altura(x, z); longe.em([0, 0, 0]).bloco(['#ff6f91', '#ffffff', '#ff8a5c', '#b08cff'][i % 4], [0.28, 0.24, 0.28], [x, y + 0.2, z], { canto: 0.09 }); }
  longe.em([0, 0, 0]);
  // enfeites leves perto do píer (fora do caminho e das marcas)
  for (const [x, z, c] of [[-6.5, -5, '#ff5a4a'], [7.5, -13, '#ff5a4a'], [-7, -16, '#ffffff']] as const) perto.em([x, -1.1, z], r() * 90).bloco(c, [0.6, 0.6, 0.6], [0, 0.2, 0], { canto: 0.2 }).bloco('#ffffff', [0.64, 0.16, 0.64], [0, 0.22, 0]).bloco('#3e4660', [0.1, 0.5, 0.1], [0, 0.65, 0]).em([0, 0, 0]);
  // outra margem do lago: praia, morros em degraus, vila colorida, árvores e farol
  for (let x = -130; x < 130; x += 6) for (let z = -132; z < -62; z += 6) {
    const cx = x + 3, cz = z + 3, d = (-62 - cz) / 70, borda = Math.sin(cx * 0.05) * 5; if (cz > -66 + borda) continue;
    const y = Math.max(0, Math.round((d * d * 11 * (0.6 + 0.5 * Math.sin(cx * 0.045 + 1.3) ** 2) + Math.max(0, d - 0.3) * Math.sin(cx * 0.21 + cz * 0.13)) * 1.2) / 1.2), praia = cz > -73 + borda;
    longe.bloco(praia ? '#ffe6bd' : y > 5 ? '#4fb27a' : ['#63c957', '#72d45c'][Math.floor(r() * 2)], [6.02, y + 3, 6.02], [cx, (y - 3) / 2 + 0.2 - (praia ? y : 0), cz], { canto: 0.25, ao: 0.35, varia: 0.06 });
  }
  const morro = (x: number, z: number) => { const d = (-62 - z) / 70; return Math.max(0, d * d * 11 * (0.6 + 0.5 * Math.sin(x * 0.045 + 1.3) ** 2)); };
  for (const [x, z, t, g] of [[-38, -80, 'casa', 12], [-25, -84, 'casa-alta', -6], [-12, -79, 'casa', 4], [8, -82, 'casa', -8], [21, -86, 'casa-alta', 6], [33, -80, 'casa', -14], [48, -84, 'casa', -10], [-52, -84, 'casa-alta', 16]] as const)
    PECAS[t](longe.em([x, morro(x, z) + 0.1, z], g, t === 'casa' ? 0.82 : 0.66), Math.floor(r() * 60));   // baixinha: o número sobre a cabeça fica no céu, não no telhado
  for (let i = 0; i < 46; i++) { const x = -110 + r() * 220, z = -90 - r() * 32; PECAS[r() < 0.45 ? 'pinheiro' : 'arvore'](longe.em([x, morro(x, z) - 0.2, z], r() * 90, 0.6 + r() * 0.35), Math.floor(r() * 9)); }
  longe.em([-21, -1.4, -50], 0).bloco('#b9b3c8', [9, 2, 8], [0, 0.2, 0], { canto: 0.4 }).bloco('#a9a3ba', [5, 1.6, 6], [3.5, 0, 2], { canto: 0.4 }).bloco('#6fcf52', [6.5, 0.6, 6], [0, 1.4, 0], { canto: 0.2 });
  PECAS.farol(longe.em([-21, 0.2, -50], 15, 1.05), 0); longe.em([0, 0, 0]);
  const mp = ponta.malhas(); return { malhas: [...perto.malhas(), ...longe.malhas(), ...mp], postes, ponta: mp };
}

/** vila: largo de grama em blocos, caminhos claros dos mesmos traçados do lugar, casas, poço e horta */
function vila(L: LugarMundo): { malhas: THREE.Mesh[]; postes: THREE.Vector3[] } {
  const r = sorteio(57), perto = new Obra(r, 2), longe = new Obra(r, 1), postes: THREE.Vector3[] = [];
  const trilhas = L.pisos.filter(p => p.tipo === 'terra' && p.largura), horta = L.pisos.find(p => p.tipo === 'campo')!.pontos;
  const G = ['#6fcf52', '#7ad85a', '#64c44c'], T = ['#f0dcc6', '#e6cfb8', '#f5e4d2'];
  const chao = (x0: number, x1: number, t: number, fora: number, o: Obra) => {
    for (let x = x0; x < x1 - 0.01; x += t) for (let z = x0; z < x1 - 0.01; z += t) {
      const cx = x + t / 2, cz = z + t / 2; if (Math.abs(cx) < fora && Math.abs(cz) < fora) continue;
      const y = L.altura(cx, cz), longeC = Math.hypot(cx, cz) > 50, tr = trilhas.some(p => distLinha([cx, cz], p.pontos) < p.largura! / 2 + 0.15) || Math.hypot(cx, cz) < 3.4, h = cx > horta[0][0] && cx < horta[1][0] && cz > horta[0][1] && cz < horta[2][1];
      o.bloco((tr ? T : h ? ['#8a5a3c', '#7a4e34'] : longeC && y > 7 ? ['#4fb27a', '#48a870'] : G)[Math.floor(r() * (h || (longeC && y > 7) ? 2 : 3))], [t * 0.995, t < 3 ? 0.5 : 4, t * 0.995], [cx, y - (t < 3 ? 0.25 : 2) - (tr && t < 2 ? r() * 0.012 : 0), cz], { canto: t < 2 ? 0.06 : 0.12, varia: 0.05, ao: 0.3 });
    }
  };
  chao(-15, 15, 1.25, 0, longe); chao(-40, 40, 2.5, 15, longe); chao(-112, 112, 8, 40, longe);
  let n = 0; L.objetos.forEach((o, i) => {
    const f = PECAS[o.tipo]; if (!f) return; const alvo = Math.hypot(o.pos[0], o.pos[2]) > 13 ? longe : perto;
    // casinhas térreas: o número sobre a cabeça de quem está no largo cai no céu, não no telhado
    if (/casa|chale/.test(o.tipo)) casinha(alvo.em(o.pos, o.giro ?? 0), [0, 1, 3, 4, 2][n++ % 5]); else f(alvo.em(o.pos, o.giro ?? 0, o.tipo === 'celeiro' ? 0.62 : o.escala ?? 1), i); alvo.em([0, 0, 0]);
  });
  // horta, flores, lampiões e vizinhança ao longe
  for (let x = -9; x < -1; x += 1.3) for (let z = 10.8; z < 16; z += 1.3) perto.bloco('#4fc04a', [0.34, 0.3, 0.34], [x, 0.15, z], { canto: 0.1 }).bloco(['#ff8a3c', '#ff5f7e'][Math.floor(r() * 2)], [0.17, 0.17, 0.17], [x, 0.34, z], { canto: 0.05 });
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 5 + r() * 15, x = Math.sin(a) * d, z = Math.cos(a) * d; if (trilhas.some(p => distLinha([x, z], p.pontos) < p.largura! / 2 + 0.6)) continue; longe.bloco(['#ff6f91', '#ffffff', '#ff8a5c', '#b08cff'][i % 4], [0.2, 0.2, 0.2], [x, L.altura(x, z) + 0.08, z], { canto: 0.07 }); }
  for (const [x, z] of [[-7.5, 5.5], [8, 4.8], [-6.5, -11.5], [8.2, -9.5]]) { PECAS.poste(perto.em([x, 0, z]), 0); perto.em([0, 0, 0]); postes.push(new THREE.Vector3(x, 3.4, z)); }
  for (let i = 0; i < 44; i++) { const a = r() * 6.28, d = 42 + r() * 45, x = Math.sin(a) * d, z = Math.cos(a) * d; PECAS[r() < 0.5 ? 'pinheiro' : 'arvore'](longe.em([x, L.altura(x, z) - 0.3, z], r() * 90, 0.8 + r() * 0.5), i); }
  for (const [x, z, g, v] of [[-30, -46, 25, 5], [8, -52, -5, 2], [34, -48, -30, 1], [-48, 6, 85, 3], [-20, 46, 165, 4], [22, 48, 195, 0]] as const) casinha(longe.em([x, L.altura(x, z) - 0.3, z], g), v);
  longe.em([0, 0, 0]); return { malhas: [...perto.malhas(), ...longe.malhas()], postes };
}

/** farol por dentro: sala redonda de pedra aberta para a câmera (+Z), janela grande para o lago, escada em caracol e lampião de teto */
function farolDentro(): ModuloLugar {
  const o = new Obra(sorteio(33), 2), R = 5.2, P = ['#a79fbd', '#988fb0', '#b5adca'], grupo = new THREE.Group(); grupo.name = 'lugar-blocos:farol-dentro';
  for (let z = -5; z < 5.4; z += 0.6) { const w = 2 * Math.sqrt(Math.max(1, (R + 0.3) ** 2 - Math.min(z, 3.2) ** 2)); o.bloco(TABUAS[Math.abs(Math.round(z * 10)) % 4], [w, 0.2, 0.57], [0, -0.1, z + 0.3], { canto: 0.04, varia: 0.12 }); }
  const N = 26; for (let k = 0; k < 10; k++) for (let i = 0; i < N; i++) { // paredes: fiadas de pedra; deixa a frente (câmera) e a janela abertas
    const a = (i + (k % 2) * 0.5) / N * Math.PI * 2; if (Math.cos(a) > 0.35) continue; const x = Math.sin(a) * R, y = 0.3 + k * 0.6; if (Math.cos(a) < 0 && Math.abs(x + 1.7) < 1.25 && y > 1.1 && y < 3.6) continue;
    o.bloco(P[Math.floor(o.r() * 3)], [1.3, 0.58, 0.6], [x, y, Math.cos(a) * R], { rot: [0, a, 0], canto: 0.08, varia: 0.08 });
  }
  // moldura e cruz da janela
  for (const x of [-3, -0.4]) o.bloco('#fff3e2', [0.22, 2.8, 0.5], [x, 2.35, -4.75]); for (const y of [1.0, 3.7]) o.bloco('#fff3e2', [2.9, 0.22, 0.6], [-1.7, y, -4.75]); o.bloco('#fff3e2', [0.12, 2.6, 0.14], [-1.7, 2.35, -4.8]).bloco('#fff3e2', [2.5, 0.12, 0.14], [-1.7, 2.35, -4.8]);
  for (let i = 0; i < 12; i++) { const a = -0.55 - i * 0.16 + Math.PI, x = Math.sin(a) * (R - 1.05), z = Math.cos(a) * (R - 1.05); o.bloco('#8a4c33', [1.5, 0.18, 0.66], [x, 0.35 + i * 0.42, z], { rot: [0, a + Math.PI / 2, 0], canto: 0.04 }); }
  for (const [t, x, z, g] of [['barril', -3.9, -1.6, 0], ['barril', -3.6, -0.7, 20], ['caixa', -4, 0.6, 15], ['corda-rolo', 3, 1.4, 0]] as const) PECAS[t](o.em([x, 0, z], g, 1.15), 0); o.em([0, 0, 0]);
  o.bloco('#5b4a78', [0.24, 0.24, 9], [0, 5.9, -0.4]).bloco('#3e4660', [0.05, 1.5, 0.05], [0.6, 5.1, -0.8]); PECAS.lampiao(o.em([0.6, 3.25, -0.8], 0, 2.1), 0); o.em([0, 0, 0]);
  const malhas = o.malhas(), ceu = nuvens(), mar = agua(-6), L1 = new THREE.PointLight('#ffb860', 30, 22, 1.3), L2 = new THREE.PointLight('#7f9cff', 8, 14, 1.4); L1.position.set(0.6, 3.2, 0.4); L2.position.set(-1.7, 2.6, -3.6); grupo.add(...malhas, ceu.grupo, ceu.lua, mar, L1, L2);
  return {
    grupo,
    atualizar(e) {
      const esc = e.luz.escuridao; LUZ_BLOCOS.uTempo.value = e.t; LUZ_BLOCOS.uNoite.value = 1; LUZ_BLOCOS.uCeu.value.setRGB(0.62, 0.55, 0.6).multiplyScalar(1 - 0.45 * esc); LUZ_BLOCOS.uAstroCor.value.setRGB(0, 0, 0);
      ceu.mat.color.set(e.luz.ceuHorizonte).multiplyScalar(1.2 * (1 - 0.6 * esc)); ceu.lua.visible = e.luz.hora === 'noite'; L1.intensity = (26 + 10 * esc) * (0.95 + 0.05 * Math.sin(e.t * 9));
    },
    dispose() { for (const m of [...malhas, mar, ...ceu.grupo.children, ...ceu.lua.children] as THREE.Mesh[]) m.geometry.dispose(); (mar.material as THREE.Material).dispose(); ceu.mat.dispose(); ceu.matLua.dispose(); },
  };
}

export function agua(nivel: number) {
  const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); g.translate(0, nivel, -150);
  const m = comLuzMacia(new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true }), 'agua', `{
    float d = length( vMundoB.xz - cameraPosition.xz );
    vec3 c = mix( vec3( 0.02, 0.56, 0.66 ), vec3( 0.01, 0.34, 0.74 ), smoothstep( 5.0, 60.0, d ) );
    // marolas em bloquinhos: traços claros de cantos redondos que correm devagar, linha a linha
    float brilho = 0.0;
    for ( int k = 0; k < 2; k ++ ) {
      float fk = float( k ); vec2 p = vMundoB.xz * ( k == 0 ? vec2( 0.34, 0.95 ) : vec2( 0.17, 0.42 ) ) + 7.3 * fk;
      float lin = floor( p.y ); p.x += uTempo * ( 0.12 + 0.1 * hB( vec2( lin, 3.0 + fk ) ) ) + 9.0 * hB( vec2( lin, 1.0 ) );
      vec2 id = vec2( floor( p.x ), lin ), f = fract( p ) - 0.5; float h = hB( id );
      vec2 meio = vec2( 0.12 + 0.26 * h, 0.075 ), q = abs( f ) - meio + 0.07; float s = length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - 0.07;
      float a = step( 0.5, hB( id + 4.7 ) ) * ( 0.5 + 0.5 * sin( uTempo * 1.4 + h * 30.0 ) ), l = max( fwidth( p.y ), 0.01 );
      brilho = max( brilho, a * ( 1.0 - smoothstep( -l, l, s ) ) * ( 1.0 - smoothstep( 40.0, 110.0, d ) ) );
      c *= 1.0 - 0.1 * ( 1.0 - fk ) * step( 0.6, hB( id + 9.1 ) ) * ( 1.0 - smoothstep( 20.0, 60.0, d ) );
    }
    diffuseColor.rgb = mix( c, vec3( 0.72, 0.97, 1.0 ), brilho * 0.8 );
    // rastro do sol baixo / da lua, quebrado nas marolas
    vec2 dir = normalize( vMundoB.xz - cameraPosition.xz ); float ang = max( dot( dir, normalize( uAstro.xz ) ), 0.0 );
    float fila = hB( vec2( floor( vMundoB.x * 0.55 + hB( vec2( floor( vMundoB.z * 1.1 ), 2.0 ) ) * 9.0 + uTempo * 0.3 ), floor( vMundoB.z * 1.1 ) ) );
    astro = uAstroCor * pow( ang, 220.0 ) * mix( step( 0.42, fila ), 0.55, smoothstep( 30.0, 90.0, d ) );
    // olhando de raspão a água deixa ver o reflexo do cenário (malha espelhada embaixo dela)
    float raso = 1.0 - clamp( abs( cameraPosition.y - vMundoB.y ) / max( length( cameraPosition - vMundoB ), 0.01 ), 0.0, 1.0 );
    diffuseColor.a = clamp( mix( 0.93, 0.5, pow( raso, 3.0 ) ) + brilho * 0.3 + length( astro ), 0.0, 1.0 ); }`, 'float hB( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }\nuniform vec3 uAstro; uniform vec3 uAstroCor; vec3 astro = vec3( 0.0 );');
  const ob = m.onBeforeCompile; m.onBeforeCompile = (sh, rr) => { ob.call(m, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += astro;\n#include <opaque_fragment>'); };
  const malha = new THREE.Mesh(g, m); malha.receiveShadow = true; malha.renderOrder = 1; return malha;
}
/** reflexo barato: o próprio cenário espelhado sob a água, ondulando (sem renderizar a cena duas vezes) */
export function espelhar(malhas: THREE.Mesh[], nivel: number) {
  const m = comLuzMacia(new THREE.MeshLambertMaterial({ vertexColors: true, map: texGrao(true), color: '#d5e4f2' }), 'reflexo', `if ( vMundoB.y > ${(nivel - 0.02).toFixed(3)} ) discard;   // a parte que fica embaixo d'água, espelhada, sairia para cima
`, '', 'transformed.x += sin( position.y * 2.6 + uTempo * 1.6 ) * 0.05 * clamp( position.y + 1.0, 0.0, 4.0 );');
  const g = new THREE.Group(); g.scale.y = -1; g.position.y = 2 * nivel; for (const x of malhas) { const c = new THREE.Mesh(x.geometry, m); c.receiveShadow = false; g.add(c); } return { g, m };
}

/** direção da lua (por cima do lago, à esquerda) */
const LUA = new THREE.Vector3(-0.24, 0.27, -0.93).normalize();
/** nuvens de blocos arredondados, brancas, em volta do lugar; devagar com o vento */
export function nuvens() {
  const r = sorteio(17), grupo = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  for (let i = 0; i < 20; i++) {
    const o = new Obra(r, 3), n = 4 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n - 0.5, h = 9 * (1 - Math.abs(u) * 1.3) + r() * 3; o.bloco('#ffffff', [12 + r() * 5, h, 9 + r() * 4], [u * 42, h / 2, (r() - 0.5) * 5], { canto: 2.6, varia: 0.04, ao: 0.3 }); }
    const [m] = o.malhas(); const a = i / 20 * Math.PI * 2 + r() * 0.2, R = 230 + r() * 60;
    m.material = mat; m.castShadow = m.receiveShadow = false; m.position.set(Math.sin(a) * R, 48 + r() * 62, Math.cos(a) * R); m.rotation.y = a; m.scale.setScalar(0.8 + r() * 0.6); grupo.add(m);
  }
  const lua = new THREE.Group(), matLua = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, color: new THREE.Color(2.2, 2.1, 1.75) }), o = new Obra(r, 3);
  o.bloco('#fff6d8', [26, 26, 8], [0, 0, 0], { canto: 3.9, ao: 0.08 }).bloco('#e8dcb4', [6, 6, 2], [-5, 4, 3.6], { canto: 0.9, ao: 0 }).bloco('#e8dcb4', [4, 4, 2], [5, -5, 3.6], { canto: 0.9, ao: 0 }).bloco('#e8dcb4', [3, 3, 2], [6, 6, 3.6], { canto: 0.9, ao: 0 });
  for (const m of o.malhas()) { m.material = matLua; m.castShadow = m.receiveShadow = false; lua.add(m); } lua.position.copy(LUA).multiplyScalar(330); lua.lookAt(0, 0, 0);
  return { grupo, mat, lua, matLua };
}

export function construirLugarBlocos(nome: string, _plano: Plano, _ctx: ContextoRender): ModuloLugar | null {
  if (nome === 'farol-dentro') return farolDentro();
  if (LUGARES_PESCADOR[nome]) return LUGARES_PESCADOR[nome]((LUGARES as Record<string, LugarMundo>)[nome]);
  if (nome !== 'porto' && nome !== 'vila') return null;
  const L = (LUGARES as Record<string, LugarMundo>)[nome], grupo = new THREE.Group(); grupo.name = 'lugar-blocos:' + nome;
  const { malhas, postes, ponta = [] } = nome === 'porto' ? porto(L, _plano) : { ...vila(L), ponta: [] as THREE.Mesh[] }, ceu = nuvens(); grupo.add(...malhas, ceu.grupo, ceu.lua);
  const mar = L.agua ? agua(L.agua.nivel) : null, reflexo = L.agua ? espelhar(malhas.filter(m => m.castShadow), L.agua.nivel) : null; if (mar && reflexo) grupo.add(mar, reflexo.g);
  const luzes = postes.map(p => { const l = new THREE.PointLight('#ffd08a', 0, 15, 1.6); l.position.copy(p); grupo.add(l); return l; });
  const branco = new THREE.Color(1, 1, 1);
  return {
    grupo,
    atualizar(e) {
      const esc = e.luz.escuridao, noite = THREE.MathUtils.smoothstep(esc, 0.4, 0.62);
      const quebrado = e.objetos.some(o => o.tipo === 'pier-quebrado'); for (const m of ponta) m.visible = !quebrado;
      LUZ_BLOCOS.uTempo.value = e.t; LUZ_BLOCOS.uNoite.value = noite;
      LUZ_BLOCOS.uCeu.value.set(e.luz.sol.cor).lerp(branco, 0.55).multiplyScalar(0.8 * (1 - 0.72 * esc));
      // brancas de dia; de noite e no pôr do sol pegam a cor do céu
      ceu.mat.color.set(e.luz.ceuHorizonte).lerp(branco, e.luz.hora === 'tarde' || e.luz.hora === 'manha' ? 0.93 : 0.35).multiplyScalar(1.36 * (1 - 0.72 * esc)); ceu.grupo.rotation.y = e.t * 0.0012;
      for (const l of luzes) l.intensity = noite * 9;
      const deNoite = e.luz.hora === 'noite', baixo = 1 - THREE.MathUtils.smoothstep(e.luz.sol.elevacao, 12, 30); ceu.lua.visible = deNoite;
      if (deNoite) { LUZ_BLOCOS.uAstro.value.copy(LUA); LUZ_BLOCOS.uAstroCor.value.setRGB(0.75, 0.8, 0.62); } else { LUZ_BLOCOS.uAstro.value.set(...e.luz.dirSol); LUZ_BLOCOS.uAstroCor.value.set(e.luz.sol.cor).multiplyScalar(e.luz.hora === 'tempestade' ? 0 : 1.5 * baixo); }
    },
    dispose() { for (const m of [...malhas, ...(mar ? [mar] : []), ...ceu.grupo.children, ...ceu.lua.children] as THREE.Mesh[]) m.geometry.dispose(); (mar?.material as THREE.Material | undefined)?.dispose(); reflexo?.m.dispose(); ceu.mat.dispose(); ceu.matLua.dispose(); },
  };
}

/** vara de pescar: cabo, vara curva para a frente, carretilha; a linha desce reta (no mundo) até a água */
function vara(envergada: boolean): ModuloObjeto {
  const grupo = new THREE.Group(), corpo = new THREE.Group(), o = new Obra(sorteio(5), 2); grupo.add(corpo);
  o.bloco('#3e4660', [0.12, 0.5, 0.12], [0, 0.14, 0]).bloco('#d8433a', [0.16, 0.16, 0.2], [0, 0.46, 0.1]).bloco('#ffcf3f', [0.24, 0.07, 0.07], [0.12, 0.46, 0.12]);
  let y = 0.36, z = 0, a = 0.16; const n = 9; for (let i = 0; i < n; i++) { const c = 0.27, w = 0.075 - i * 0.005; o.bloco(i % 3 === 2 ? '#fff3e2' : '#c4573a', [w, c + 0.03, w], [0, y + Math.cos(a) * c / 2, z + Math.sin(a) * c / 2], { rot: [a, 0, 0], canto: 0.015 }); y += Math.cos(a) * c; z += Math.sin(a) * c; a += envergada ? 0.24 : 0.07; }
  corpo.add(...o.malhas()); const ponta = new THREE.Vector3(0, y, z), p = new THREE.Vector3();
  const fio = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), new THREE.MeshBasicMaterial({ color: '#ffffff' })), b = new Obra(sorteio(6), 2); b.bloco('#ff4a3a', [0.36, 0.22, 0.36], [0, 0.16, 0], { canto: 0.1 }).bloco('#ffffff', [0.36, 0.18, 0.36], [0, -0.02, 0], { canto: 0.08 }).bloco('#ff4a3a', [0.08, 0.2, 0.08], [0, 0.34, 0]);
  const boia = new THREE.Group(); boia.add(...b.malhas()); const solto = new THREE.Group(); solto.add(fio, boia); grupo.add(solto);
  return {
    grupo,
    atualizar(eo, e) {
      const dono = e.personagens.find(x => x.id === eo.preso); corpo.rotation.y = dono?.rumo ?? 0; grupo.updateMatrixWorld(true); p.copy(ponta).applyMatrix4(corpo.matrixWorld);
      const L = (LUGARES as Record<string, LugarMundo>)[e.lugar], fim = L.agua ? L.agua.nivel + 0.04 * Math.sin(e.t * 3) : L.altura(p.x, p.z), comp = Math.max(0.2, p.y - fim);
      solto.position.copy(ponta).applyEuler(corpo.rotation); solto.quaternion.copy(grupo.quaternion).invert(); fio.scale.y = comp; fio.position.y = -comp / 2; boia.position.y = -comp;
    },
    dispose() { fio.geometry.dispose(); (fio.material as THREE.Material).dispose(); grupo.traverse(x => { if ((x as THREE.Mesh).isMesh) (x as THREE.Mesh).geometry.dispose(); }); },
  };
}
/** altura do número sobre os objetos que têm força */
const ALTO_NUM: Record<string, [number, number]> = { gato: [1.42, 0.95], 'peixe-dourado': [1.2, 0.9], bolota: [1.5, 0.9], bocarra: [9.6, 5], 'bocarra-aberta': [11.8, 5], 'bocarra-medo': [11.8, 5], 'bocarra-triste': [9.6, 5], 'bocarra-fechado': [9.6, 5], 'bocarra-olhos': [6.5, 5] };

export function criarObjetoBlocos(tipo: string): ModuloObjeto | null {
  if (tipo === 'vara-pesca' || tipo === 'vara-dobrada') return vara(tipo === 'vara-dobrada');
  if (tipo === 'linha' || tipo === 'corda-viva') return linhaViva(tipo === 'corda-viva');
  const monstro = tipo.startsWith('bocarra'), f = PECAS[tipo === 'bocarra-olhos' ? 'bocarra' : tipo]; if (!f) return null;
  const o = new Obra(sorteio(hashStr(tipo) % 9973), monstro ? 4 : 2); f(o, 0); const malhas = o.malhas(), grupo = new THREE.Group(), corpo = new THREE.Group(); grupo.name = 'objeto-blocos:' + tipo; corpo.add(...malhas); grupo.add(corpo);
  if (tipo === 'bocarra-olhos') corpo.position.y = -3.3;
  let numero: THREE.Sprite | null = null, luz: THREE.PointLight | null = null, espuma: THREE.Group | null = null;
  if (tipo === 'peixe-dourado') { luz = new THREE.PointLight('#ffc040', 0, 7, 1.5); luz.position.set(0, 0.4, 0.9); grupo.add(luz); }
  if (monstro) { // espuma: fica na linha d'água, qualquer que seja a altura do monstro
    const b = new Obra(sorteio(8), 2); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, t = 0.5 + b.r() * 0.6; b.bloco('#f2fdff', [t, 0.28, t], [Math.sin(a) * (3.9 + b.r() * 0.5), 0, -0.6 + Math.cos(a) * (3.4 + b.r() * 0.5)], { canto: 0.13, rot: [0, a, 0], ao: 0 }); }
    espuma = new THREE.Group(); espuma.add(...b.malhas()); grupo.add(espuma);
  }
  return {
    grupo,
    atualizar(eo, e) {
      if (eo.preso) corpo.rotation.y = e.personagens.find(x => x.id === eo.preso)?.rumo ?? 0;   // objeto na mão vira junto com a pessoa
      if (tipo === 'redemoinho') corpo.rotation.y = -e.t * 2.2;
      if (tipo === 'bolota') { corpo.position.y = 0.03 * Math.abs(Math.sin(e.t * 5)); corpo.rotation.z = 0.05 * Math.sin(e.t * 5); }
      if (tipo === 'peixe-dourado') { corpo.position.y = 0.05 * Math.sin(e.t * 2.4); corpo.rotation.z = 0.05 * Math.sin(e.t * 1.7); luz!.intensity = 0.6 + 2.2 * e.luz.escuridao; }
      if (monstro) { corpo.rotation.z = 0.015 * Math.sin(e.t * 1.1); const ag = (LUGARES as Record<string, LugarMundo>)[e.lugar].agua; espuma!.visible = !!ag; if (ag) espuma!.position.y = (ag.nivel - eo.pos[1]) / eo.escala + 0.05 * Math.sin(e.t * 2); }
      if (eo.forca && !numero) { const [y, w] = ALTO_NUM[tipo] ?? [1.5, 0.9]; numero = criarNumero(eo.forca, w); numero.position.y = y; grupo.add(numero); }
    },
    dispose() { for (const m of [...malhas, ...(espuma?.children ?? []) as THREE.Mesh[]]) m.geometry.dispose(); numero?.material.map?.dispose(); numero?.material.dispose(); },
  };
}
