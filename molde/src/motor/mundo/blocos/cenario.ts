// CENÁRIO EM BLOCOS: usado só quando a história tem personagem com `estilo: 'blocos'`. Mesmos dados do lugar (marcas, alturas,
// colisores): muda apenas o desenho. Lugar ou objeto sem versão em blocos devolve null e o motor usa o desenho de sempre.
import * as THREE from 'three';
import type { ContextoRender, Plano } from '../../nucleo/tipos';
import type { ModuloLugar, ModuloObjeto } from '../../nucleo/render-tipos';
import { hashStr } from '../../nucleo/util';
import { LUGARES } from '../catalogo';
import type { LugarMundo } from '../lugares/base';
import { comLuzMacia, LUZ_BLOCOS, Obra, sorteio } from './obra';
import { PECAS } from './pecas';

export const usaBlocos = (p: Plano) => Object.values(p.personagens).some(x => x.visual.estilo === 'blocos');

const TABUAS = ['#b98468', '#ab765c', '#c49074', '#b27e64'], PEDRAS = ['#d9d3e2', '#cbc5d8', '#e3dde8', '#d2cadb'];

function porto(L: LugarMundo): { malhas: THREE.Mesh[]; postes: THREE.Vector3[] } {
  const r = sorteio(91), perto = new Obra(r, 2), longe = new Obra(r, 1), postes: THREE.Vector3[] = [];
  // píer: tábuas soltas, vigas, estacas e guarda-corpo
  for (let z = -25.78, i = 0; z < 0; z += 0.46, i++) perto.bloco(TABUAS[Math.floor(r() * 4)], [4.1 + r() * 0.1, 0.16, 0.43], [(r() - 0.5) * 0.06, -0.08 - r() * 0.012, z], { canto: 0.035, varia: 0.14 });
  for (const x of [-1, 1]) {
    perto.bloco('#7a4430', [0.24, 0.3, 26], [x * 1.75, -0.3, -13]);
    for (let z = -25.6; z < 0; z += 2.84) {
      perto.bloco('#8a4c33', [0.34, 4.6, 0.34], [x * 2.02, -1.5, z], { canto: 0.07 }).bloco('#fff3e2', [0.42, 0.14, 0.42], [x * 2.02, 0.84, z], { canto: 0.05 }).bloco('#e8fbff', [0.72, 0.06, 0.72], [x * 2.02, -0.98, z], { canto: 0.03, ao: 0 });
      if (z < -2.9) perto.bloco('#9c5839', [0.13, 0.15, 2.84], [x * 2.02, 0.56, z + 1.42], { canto: 0.04 });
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
    const f = PECAS[o.tipo]; if (!f) return; const h = hashStr(o.id ?? `${o.tipo}${i}`), alvo = Math.abs(o.pos[0]) > 25 || o.pos[2] > 15 ? longe : perto;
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
    const y = Math.max(0, Math.round((d * 15 * (0.6 + 0.5 * Math.sin(cx * 0.045 + 1.3) ** 2) + Math.sin(cx * 0.21 + cz * 0.13)) * 1.2) / 1.2), praia = cz > -73 + borda;
    longe.bloco(praia ? '#ffe6bd' : y > 9 ? '#4fb27a' : ['#63c957', '#72d45c'][Math.floor(r() * 2)], [6.02, y + 3, 6.02], [cx, (y - 3) / 2 + 0.2 - (praia ? y : 0), cz], { canto: 0.25, ao: 0.35, varia: 0.06 });
  }
  const morro = (x: number, z: number) => { const d = (-62 - z) / 70; return Math.max(0, d * 15 * (0.6 + 0.5 * Math.sin(x * 0.045 + 1.3) ** 2)); };
  for (const [x, z, t, g] of [[-38, -80, 'casa', 12], [-25, -84, 'casa-alta', -6], [-12, -79, 'casa', 4], [8, -82, 'casa', -8], [21, -86, 'casa-alta', 6], [33, -80, 'casa', -14], [48, -84, 'casa', -10], [-52, -84, 'casa-alta', 16]] as const)
    PECAS[t](longe.em([x, morro(x, z) + 0.3, z], g, 1.15), Math.floor(r() * 60));
  for (let i = 0; i < 46; i++) { const x = -110 + r() * 220, z = -90 - r() * 32; PECAS[r() < 0.45 ? 'pinheiro' : 'arvore'](longe.em([x, morro(x, z) - 0.2, z], r() * 90, 0.9 + r() * 0.6), Math.floor(r() * 9)); }
  longe.em([-21, -1.4, -50], 0).bloco('#b9b3c8', [9, 2, 8], [0, 0.2, 0], { canto: 0.4 }).bloco('#a9a3ba', [5, 1.6, 6], [3.5, 0, 2], { canto: 0.4 }).bloco('#6fcf52', [6.5, 0.6, 6], [0, 1.4, 0], { canto: 0.2 });
  PECAS.farol(longe.em([-21, 0.2, -50], 15, 1.05), 0); longe.em([0, 0, 0]);
  return { malhas: [...perto.malhas(), ...longe.malhas()], postes };
}

function agua(nivel: number) {
  const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); g.translate(0, nivel, -150);
  const m = comLuzMacia(new THREE.MeshLambertMaterial({ color: '#ffffff' }), 'agua', `{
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
    diffuseColor.rgb = mix( c, vec3( 0.72, 0.97, 1.0 ), brilho * 0.8 ); }`, 'float hB( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }');
  const malha = new THREE.Mesh(g, m); malha.receiveShadow = true; return malha;
}

/** nuvens de blocos arredondados, brancas, em volta do lugar; devagar com o vento */
function nuvens() {
  const r = sorteio(17), grupo = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  for (let i = 0; i < 20; i++) {
    const o = new Obra(r, 3), n = 4 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n - 0.5, h = 9 * (1 - Math.abs(u) * 1.3) + r() * 3; o.bloco('#ffffff', [12 + r() * 5, h, 9 + r() * 4], [u * 42, h / 2, (r() - 0.5) * 5], { canto: 2.6, varia: 0.05, ao: 0.42 }); }
    const [m] = o.malhas(); const a = i / 20 * Math.PI * 2 + r() * 0.2, R = 230 + r() * 60;
    m.material = mat; m.castShadow = m.receiveShadow = false; m.position.set(Math.sin(a) * R, 48 + r() * 62, Math.cos(a) * R); m.rotation.y = a; m.scale.setScalar(0.8 + r() * 0.6); grupo.add(m);
  }
  return { grupo, mat };
}

export function construirLugarBlocos(nome: string, _plano: Plano, _ctx: ContextoRender): ModuloLugar | null {
  if (nome !== 'porto') return null;
  const L = (LUGARES as Record<string, LugarMundo>)[nome], grupo = new THREE.Group(); grupo.name = 'lugar-blocos:' + nome;
  const { malhas, postes } = porto(L), mar = agua(L.agua!.nivel), ceu = nuvens(); grupo.add(...malhas, mar, ceu.grupo);
  const luzes = postes.map(p => { const l = new THREE.PointLight('#ffd08a', 0, 15, 1.6); l.position.copy(p); grupo.add(l); return l; });
  const branco = new THREE.Color(1, 1, 1);
  return {
    grupo,
    atualizar(e) {
      const esc = e.luz.escuridao, noite = THREE.MathUtils.smoothstep(esc, 0.4, 0.62);
      LUZ_BLOCOS.uTempo.value = e.t; LUZ_BLOCOS.uNoite.value = noite;
      LUZ_BLOCOS.uCeu.value.set(e.luz.sol.cor).lerp(branco, 0.55).multiplyScalar(0.8 * (1 - 0.72 * esc));
      // brancas de dia; de noite e no pôr do sol pegam a cor do céu
      ceu.mat.color.set(e.luz.ceuHorizonte).lerp(branco, e.luz.hora === 'tarde' || e.luz.hora === 'manha' ? 0.93 : 0.35).multiplyScalar(1.2 * (1 - 0.72 * esc)); ceu.grupo.rotation.y = e.t * 0.0012;
      for (const l of luzes) l.intensity = noite * 9;
    },
    dispose() { for (const m of [...malhas, mar, ...ceu.grupo.children as THREE.Mesh[]]) m.geometry.dispose(); (mar.material as THREE.Material).dispose(); ceu.mat.dispose(); },
  };
}

export function criarObjetoBlocos(tipo: string): ModuloObjeto | null {
  const f = PECAS[tipo]; if (!f || tipo === 'farol') return null;
  const o = new Obra(sorteio(hashStr(tipo) % 9973), 2); f(o, 0); const malhas = o.malhas(), grupo = new THREE.Group(); grupo.name = 'objeto-blocos:' + tipo; grupo.add(...malhas);
  return { grupo, atualizar() { /* parado: posição e giro vêm do motor */ }, dispose() { for (const m of malhas) m.geometry.dispose(); } };
}
