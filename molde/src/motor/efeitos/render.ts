// RENDER DOS EFEITOS (browser). Só desenha o que estado.ts / particulas.ts calcularam (funções puras de t).
//  - chamas cartoon 2D: billboards instanciados (cilíndricos: a base fica presa no topo do combustível), shader com
//    camadas vermelho-escuro / laranja / amarelo, contorno escuro e tremulação por fase + t. Núcleo só um pouco
//    acima de 1,0 (acende o bloom sem estourar).
//  - cartões 2D (fumaça, brasas, faíscas, chuva, neve, explosão, estrelas...): um único InstancedBufferGeometry.
//  - luz do fogo: pool FIXO de PointLights criado uma vez (mudar o número de luzes recompila shaders).
// Tudo na CAMADA_SEM_TINTA: o ink do mundo não contorna efeitos.
import * as THREE from 'three';
import type { CriarEfeitos } from '../nucleo/render-tipos';
import { CAMADA_SEM_TINTA } from '../nucleo/tipos';
import { lugar as getLugar } from '../nucleo/lugares';
import { cartoesEm, MAX_CARTOES } from './particulas';
import { CANDELA_POR_UNIDADE, MAX_LUZES_FOGO } from './estado';

const MAX_CHAMAS = 1000;
/** contorno dos efeitos em px a 1080 de largura */
const CONTORNO_PX = 2.4;

// ───────────────────────── chamas ─────────────────────────
const CHAMA_VERT = /* glsl */ `
attribute vec3 iPos;
attribute vec4 iDados;      // tam, fase, -, -
uniform float uT;
varying vec2 vP;
varying float vFase;
varying float vPerto;
void main() {
  float tam = iDados.x, fase = iDados.y;
  float tremor = 1.0 + 0.08 * sin(uT * 9.0 + fase * 40.0) + 0.05 * sin(uT * 17.0 + fase * 13.0);
  // cada chama tem sua proporção (nada de fileira de cones iguais)
  float H = tam * 2.1 * tremor * (0.7 + 0.6 * fract(fase * 7.31));   // altura da chama
  float W = tam * 0.75 * (0.8 + 0.4 * fract(fase * 3.17));            // meia-largura do cartão
  vec3 paraCam = cameraPosition - iPos;
  vec3 h = vec3(paraCam.x, 0.0, paraCam.z);
  vec3 dir = dot(h, h) > 1e-6 ? normalize(vec3(h.z, 0.0, -h.x)) : vec3(1.0, 0.0, 0.0);
  // de cima, inclina um pouco o cartão para a câmera (não vira uma linha)
  vec3 pc = normalize(paraCam);
  vec3 cima = normalize(vec3(0.0, 1.0, 0.0) - pc * max(0.0, pc.y - 0.5) * 0.8);
  vec3 p = iPos + dir * position.x * W + cima * position.y * H;
  p += pc * min(0.2, tam * 0.25);          // um tico à frente: a base não some dentro dos talos da própria célula
  vP = vec2(position.x, position.y);
  vFase = fase;
  // chama a menos de 1,5 m da câmera SOME (nunca uma tela de fogo nem véu sobre o rosto); volta inteira a 2,5 m
  float dc = length(cameraPosition - (iPos + vec3(0.0, H * 0.5, 0.0))) - 0.5 * H;
  vPerto = smoothstep(1.5, 2.5, dc);
  if (vPerto <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const CHAMA_FRAG = /* glsl */ `
uniform float uT;
uniform float uContorno;   // px
uniform vec3 cFora, cMeio, cNucleo, cTinta;
uniform vec3 uGanho;       // brilho de cada camada (núcleo ~1,2: só um pouco acima de 1)
varying vec2 vP;
varying float vFase;
varying float vPerto;
float n1(float x) { return sin(x) * 0.5 + sin(x * 2.13 + 1.7) * 0.3 + sin(x * 4.7 + 0.3) * 0.2; }
// distância normalizada à borda de uma camada (1 = borda)
float camada(vec2 p, float larg, float alt, float fase) {
  float y = p.y / alt;
  if (y >= 1.0) return 9.0;
  float fl = uT * 7.0 + fase * 30.0;
  float curva = 0.2 * n1(y * 3.0 - fl) * y * y;                     // a ponta balança
  float r = sqrt(clamp(y / 0.16, 0.0, 1.0)) * pow(1.0 - y, 1.1) * 1.18; // base redonda, ponta fina
  r *= 1.0 + 0.24 * sin(y * 9.0 - fl * 1.3 + fase * 7.0) * smoothstep(0.25, 0.85, y); // línguas
  r *= larg;
  return abs(p.x * 1.15 - curva) / max(r, 1e-3);
}
void main() {
  vec2 p = vP;
  float d0 = camada(p, 1.0, 1.0, vFase);
  float d1 = camada(p - vec2(0.0, 0.015), 0.7, 0.78, vFase + 0.31);
  float d2 = camada(p - vec2(0.0, 0.03), 0.42, 0.5, vFase + 0.67);
  if (p.y >= 0.995) discard;
  // fwidth limitado: no topo do cartão d salta para 9 e viraria uma linha horizontal de contorno
  float fw = clamp(fwidth(d0), 1e-4, 0.25);
  float borda = 1.0 + fw * uContorno;
  float a = (1.0 - smoothstep(borda - fw, borda + fw * 0.5, d0)) * vPerto;
  if (a <= 0.01) discard;
  vec3 c = cTinta;
  float k0 = 1.0 - smoothstep(1.0 - fw, 1.0, d0);
  c = mix(c, cFora * uGanho.x * mix(0.75, 1.0, smoothstep(0.0, 0.2, p.y)), k0);
  float f1 = clamp(fwidth(d1), 1e-4, 0.25);
  c = mix(c, cMeio * uGanho.y, 1.0 - smoothstep(1.0 - f1, 1.0, d1));
  float f2 = clamp(fwidth(d2), 1e-4, 0.25);
  c = mix(c, cNucleo * uGanho.z, 1.0 - smoothstep(1.0 - f2, 1.0, d2));
  gl_FragColor = vec4(c, a);
}`;

// ───────────────────────── cartões 2D ─────────────────────────
const CARTAO_VERT = /* glsl */ `
attribute vec3 iPos;
attribute vec3 iDir;
attribute vec3 iCor;
attribute vec4 iA;   // tam, estica, giro, alfa
attribute vec4 iB;   // forma, emissao, contorno, fase
varying vec2 vP;
varying vec3 vCor;
varying vec4 vA;
varying vec4 vB;
void main() {
  vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
  float ang = iA.z;
  if (dot(iDir, iDir) > 1e-8) {
    vec3 vd = (viewMatrix * vec4(iDir, 0.0)).xyz;
    if (dot(vd.xy, vd.xy) > 1e-8) ang = atan(vd.y, vd.x) - 1.5707963;
  }
  vec2 q = position.xy * vec2(iA.x, iA.x * iA.y);
  float c = cos(ang), s = sin(ang);
  mv.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  gl_Position = projectionMatrix * mv;
  vP = position.xy; vCor = iCor; vA = iA; vB = iB;
  vA.w *= smoothstep(1.5, 2.5, -mv.z - iA.x);   // cartão colado na câmera some (sem véu de fumaça/faísca na lente)
}`;

const CARTAO_FRAG = /* glsl */ `
uniform float uContorno;
varying vec2 vP;
varying vec3 vCor;
varying vec4 vA;
varying vec4 vB;
void main() {
  vec2 p = vP;
  int forma = int(vB.x + 0.5);
  float fase = vB.w;
  float a = atan(p.y, p.x);
  float d = 9.0;
  vec3 col = vCor;
  float luz = 1.0;
  if (forma == 6) {                                   // ponto: brilho redondo macio (brasas, vaga-lumes)
    float r = length(p);
    float al = pow(clamp(1.0 - r, 0.0, 1.0), 1.6);
    if (al <= 0.01) discard;
    vec3 cc = mix(col, vec3(1.0, 0.95, 0.8), smoothstep(0.55, 0.0, r) * 0.6);
    gl_FragColor = vec4(cc * vB.y, al * vA.w);
    return;
  }
  if (forma == 0) {                                   // bolha (fumaça, poeira, puff): borda ondulada, topo iluminado
    float r = 0.84 + 0.07 * sin(a * 5.0 + fase * 6.28) + 0.04 * sin(a * 9.0 + fase * 3.1);
    d = length(p) / r;
    luz = 0.8 + 0.3 * clamp(p.y * 0.6 + 0.5, 0.0, 1.0);
  } else if (forma == 1) {                            // estrela de 5 pontas arredondada
    float r = 0.48 + 0.5 * pow(0.5 + 0.5 * cos(a * 5.0 - 1.5708 * 5.0), 2.2);
    d = length(p) / (0.95 * r);
  } else if (forma == 2) {                            // risco (faísca, chuva, velocidade): mais largo na frente
    float w = 0.45 + 0.55 * clamp(p.y * 0.5 + 0.5, 0.0, 1.0);
    d = length(vec2(p.x / w, p.y));
  } else if (forma == 3) {                            // gota
    float r = p.y < 0.0 ? 0.78 : 0.78 * (1.0 - p.y * 0.85);
    d = length(p) / max(r, 0.05);
    luz = 0.85 + 0.25 * clamp(p.y + 0.5, 0.0, 1.0);
  } else if (forma == 4) {                            // brilho de 4 pontas
    d = pow(sqrt(abs(p.x)) + sqrt(abs(p.y)), 2.0) / 0.92;
  } else if (forma == 5) {                            // anel
    d = abs(length(p) - 0.8) / 0.14;
  } else if (forma == 7) {                            // explosão: estrela cheia de pontas com camadas
    float r = 0.6 + 0.36 * pow(abs(sin(a * 4.5 + fase * 3.0)), 0.55);
    d = length(p) / r;
    if (d < 0.5) col = vec3(1.0, 0.95, 0.72);
    else if (d > 0.78) col = vec3(1.0, 0.36, 0.06);
  }
  float fw = max(fwidth(d), 1e-4);
  float borda = 1.0 + fw * uContorno * vB.z;
  float al = 1.0 - smoothstep(borda - fw, borda + fw * 0.5, d);
  if (al <= 0.01) discard;
  vec3 c = col * luz * vB.y;
  if (vB.z > 0.0) c = mix(col * 0.16, c, 1.0 - smoothstep(1.0 - fw, 1.0, d));   // contorno escuro da mesma cor
  gl_FragColor = vec4(c, al * vA.w);
}`;

const linear = (h: string) => new THREE.Color(h); // THREE.Color converte o hex sRGB para o espaço linear de trabalho

export const criarEfeitos: CriarEfeitos = (plano, ctx) => {
  const grupo = new THREE.Group();
  grupo.name = 'efeitos';

  // ── chamas ──
  const gChama = new THREE.InstancedBufferGeometry();
  const base = new THREE.PlaneGeometry(2, 1); base.translate(0, 0.5, 0);
  gChama.index = base.index; gChama.setAttribute('position', base.getAttribute('position'));
  const aPos = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CHAMAS * 3), 3); aPos.setUsage(THREE.DynamicDrawUsage);
  const aDados = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CHAMAS * 4), 4); aDados.setUsage(THREE.DynamicDrawUsage);
  gChama.setAttribute('iPos', aPos); gChama.setAttribute('iDados', aDados); gChama.instanceCount = 0;
  const mChama = new THREE.ShaderMaterial({
    vertexShader: CHAMA_VERT, fragmentShader: CHAMA_FRAG, side: THREE.DoubleSide,
    transparent: false, depthWrite: true, alphaToCoverage: true,
    uniforms: {
      uT: { value: 0 }, uContorno: { value: CONTORNO_PX * ctx.escalaPx },
      cFora: { value: linear('#c9301d') }, cMeio: { value: linear('#ff7a1f') }, cNucleo: { value: linear('#ffcf4a') },
      cTinta: { value: linear('#2a0c07') }, uGanho: { value: new THREE.Vector3(1.0, 1.04, 1.22) },
    },
  });
  const chamas = new THREE.Mesh(gChama, mChama);
  chamas.frustumCulled = false; chamas.renderOrder = 5; chamas.layers.set(CAMADA_SEM_TINTA);
  grupo.add(chamas);

  // ── cartões ──
  const gCart = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(2, 2);
  gCart.index = quad.index; gCart.setAttribute('position', quad.getAttribute('position'));
  const attr = (n: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CARTOES * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const cPos = attr(3), cDir = attr(3), cCor = attr(3), cA = attr(4), cB = attr(4);
  gCart.setAttribute('iPos', cPos); gCart.setAttribute('iDir', cDir); gCart.setAttribute('iCor', cCor); gCart.setAttribute('iA', cA); gCart.setAttribute('iB', cB);
  gCart.instanceCount = 0;
  const mCart = new THREE.ShaderMaterial({
    vertexShader: CARTAO_VERT, fragmentShader: CARTAO_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uContorno: { value: CONTORNO_PX * ctx.escalaPx } },
  });
  const cartoes = new THREE.Mesh(gCart, mCart);
  cartoes.frustumCulled = false; cartoes.renderOrder = 10; cartoes.layers.set(CAMADA_SEM_TINTA);
  grupo.add(cartoes);

  // ── luzes do fogo: pool fixo, sempre na cena (intensidade 0 quando sem uso) ──
  const luzes: THREE.PointLight[] = [];
  for (let i = 0; i < MAX_LUZES_FOGO; i++) {
    const l = new THREE.PointLight('#ff8a3a', 0, 10, 2);
    l.castShadow = false; l.layers.enableAll(); // presente em todos os passes (mesmo número de luzes = sem recompilar)
    grupo.add(l); luzes.push(l);
  }

  const cor = new THREE.Color();
  return {
    grupo,
    atualizar(e, pl) {
      const L = getLugar(e.lugar);
      // chamas
      const ch = e.efeitos.chamas; const n = Math.min(MAX_CHAMAS, ch.length);
      for (let i = 0; i < n; i++) {
        const c = ch[i];
        aPos.setXYZ(i, c.pos[0], c.pos[1], c.pos[2]);
        aDados.setXYZW(i, c.tam, c.fase, c.fonte, 0);
      }
      gChama.instanceCount = n; aPos.needsUpdate = true; aDados.needsUpdate = true;
      mChama.uniforms.uT.value = e.t;
      chamas.visible = n > 0;

      // cartões
      const cs = cartoesEm(pl ?? plano, e, L); const m = Math.min(MAX_CARTOES, cs.length);
      for (let i = 0; i < m; i++) {
        const c = cs[i];
        cor.setRGB(c.cor[0], c.cor[1], c.cor[2], THREE.SRGBColorSpace);
        cPos.setXYZ(i, c.pos[0], c.pos[1], c.pos[2]);
        cDir.setXYZ(i, c.dir[0], c.dir[1], c.dir[2]);
        cCor.setXYZ(i, cor.r, cor.g, cor.b);
        cA.setXYZW(i, c.tam, c.estica, c.giro, c.alfa);
        cB.setXYZW(i, c.forma, c.emissao, c.contorno, c.fase);
      }
      gCart.instanceCount = m;
      for (const a of [cPos, cDir, cCor, cA, cB]) a.needsUpdate = true;
      cartoes.visible = m > 0;

      // luzes
      const lf = e.efeitos.luzesFogo;
      luzes.forEach((l, i) => {
        const d = lf[i];
        if (!d) { l.intensity = 0; return; }
        l.position.set(d.pos[0], d.pos[1], d.pos[2]); l.color.set(d.cor); l.intensity = d.intensidade * CANDELA_POR_UNIDADE; l.distance = d.alcance;
      });
    },
    dispose() {
      gChama.dispose(); base.dispose(); mChama.dispose(); gCart.dispose(); quad.dispose(); mCart.dispose();
      for (const l of luzes) l.dispose();
    },
  };
};
