// CADEIA DE PÓS (browser): cena HDR → ink → desfoque de lente → bloom → exposição → tone map NEUTRAL → controle
// de altas luzes → grade → vinheta → tela. Passes próprios (three puro, sem a lib postprocessing).
// Tudo o que é medido em pixel está especificado a 1080x1920 e é multiplicado por ctx.escalaPx.
//
// Ink (contorno do mundo, ~3 px, #0b0a0c): passe PRÓPRIO antes do desfoque (as linhas desfocam junto com o fundo).
//  1. normais de vista + profundidade só do MUNDO (camada 0) — cartões de personagem e efeitos ficam na
//     CAMADA_SEM_TINTA e nunca ganham contorno; céu (BackSide/sem depthWrite) também não.
//  2. cobertura do que está na CAMADA_SEM_TINTA (com a profundidade do mundo na frente): máscara DILATADA, para
//     nunca desenhar linha do mundo por cima de personagem, fumaça ou chama.
//  3. máscara de borda (saltos de profundidade pelo lado de perto + dobras de normal) e composição, num passe só.
// Exposição: média geométrica da luminância (redução 64→16→4→1 na GPU, no MESMO quadro: determinístico) puxa a
// exposição metade do caminho para o alvo; depois do tone map, as altas luzes são comprimidas pelo canal máximo
// (preserva matiz: fogo fica laranja/amarelo, não branco) com teto ~0,95.
import * as THREE from 'three';
import type { CriarCompositor } from '../nucleo/render-tipos';
import { CAMADA_SEM_TINTA } from '../nucleo/tipos';

/** parâmetros do visual (ajustados com o clipe de teste _teste-fogo; ver relatório no fim do arquivo) */
export const POS = {
  tinta: { cor: '#0b0a0c', largPerto: 3.4, largLonge: 2.7, distPerto: 6, distLonge: 90, dobra: 0.8, saltoLo: 0.01, saltoHi: 0.03, anguloLo: 35, anguloHi: 50, concavo: 0.7, opacLonge: 0.92, somePerto: 150, someLonge: 450 },
  lente: { maxCoC: 24, pertoX: 1.2 },
  bloom: { limiar: 1.0, joelho: 0.25, intensidade: 0.5, raio: 0.6, niveis: 6 },
  /** alvo da média geométrica da luminância linear (antes do tone map) e quanto a exposição automática corrige (0..1) */
  exposicao: { alvo: 0.13, forca: 0.7, min: 0.6, max: 1.15, alvoSat: 0.27, forcaSat: 1.0 },
  /** só em cenas com boneco de blocos (estilo 'blocos'): mais claro e com as cores inteiras; as demais cenas não mudam */
  blocos: { alvo: 0.26, alvoSat: 0.5, levanta: 0.025, /** desfoque mínimo do fundo (px a 1080) */ fundo: 13 },
  grade: { joelho: 0.8, teto: 0.95, levanta: 0.075, contraste: 1.06, saturacao: 1.0, vinheta: 0.12, vinhetaR0: 0.45 },
};

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// ───────────────────────── ink ─────────────────────────
const NORMAL_VERT = /* glsl */ `
#include <common>
uniform mat3 cutUv;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  vN = transformedNormal;
  vCut = (cutUv * vec3(uv, 1.0)).xy;
  #include <begin_vertex>
  #include <project_vertex>
  vV = mvPosition.xyz;
}`;
const NORMAL_FRAG = /* glsl */ `
uniform sampler2D tCut;
uniform float cut;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  if (cut > 0.0 && texture2D(tCut, vCut).a < cut) discard;
  vec3 n;
  if (dot(vN, vN) < 1e-8) n = normalize(cross(dFdx(vV), dFdy(vV)));
  else n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  gl_FragColor = vec4(n, 1.0);
}`;

const TINTA_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tCor;
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform sampler2D tCob;
uniform sampler2D tMasc;
uniform vec2 texel;
uniform float cNear, cFar, p00, p11;
uniform float wNear, wFar, dNear, dFar, creaseScale, depthLo, depthHi, cosLo, cosHi, concaveGain, farOpacity, fadeNear, fadeFar;
uniform float pxScale;
uniform vec3 inkColor;
uniform vec3 fogColor;
uniform vec2 fogRange;
varying vec2 vUv;
const vec2 STEP[4] = vec2[4](vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0), vec2(1.0, -1.0));
const float SLEN[4] = float[4](1.0, 1.0, 1.41421, 1.41421);
#define RMAX 7
float dist(vec2 uv) { return -perspectiveDepthToViewZ(textureLod(tDepth, uv, 0.0).x, cNear, cFar); }
vec3 viewPos(vec2 uv, float d) { vec2 n = uv * 2.0 - 1.0; return vec3(n.x * d / p00, n.y * d / p11, -d); }
float crease(vec3 n0, vec3 P0, float zc, vec2 uq, float zq) {
  vec4 nq = textureLod(tNormal, uq, 0.0);
  if (nq.a < 0.5 || abs(zq - zc) > zc * depthLo) return 0.0;
  float k = 1.0 - smoothstep(cosHi, cosLo, dot(n0, nq.xyz));
  if (dot(viewPos(uq, zq) - P0, n0) > 0.0) k *= concaveGain;
  return k;
}
float cobAt(vec2 uv) { return max(texture2D(tMasc, uv).r, clamp(texture2D(tCob, uv).a, 0.0, 1.0)); }
float tinta() {
  vec4 nc = textureLod(tNormal, vUv, 0.0);
  if (nc.a < 0.5) return 0.0;
  float zc = dist(vUv);
  float t = clamp(log(zc / dNear) / log(dFar / dNear), 0.0, 1.0);
  float w = mix(wNear, wFar, t) * pxScale;
  float hc = 0.5 * w * creaseScale;
  float Wc = 1.0 / zc;
  vec3 n0 = nc.xyz; vec3 P0 = viewPos(vUv, zc);
  float eD = 0.0, eN = 0.0;
  for (int a = 0; a < 4; a++) {
    for (int r = 1; r <= RMAX; r++) {
      vec2 o = STEP[a] * texel * float(r);
      float d = (float(r) - 0.5) * SLEN[a];
      float cw = clamp(w + 0.5 - d, 0.0, 1.0);
      float ch = clamp(hc + 0.5 - d, 0.0, 1.0);
      if (cw <= 0.0 && ch <= 0.0) break;
      float z1 = dist(vUv - o), z2 = dist(vUv + o);
      float s = (1.0 / z1 + 1.0 / z2 - 2.0 * Wc) / Wc;
      eD = max(eD, smoothstep(depthLo, depthHi, -s) * cw);
      if (ch > 0.0) eN = max(eN, max(crease(n0, P0, zc, vUv - o, z1), crease(n0, P0, zc, vUv + o, z2)) * ch);
    }
  }
  float ink = max(eD, eN) * mix(1.0, farOpacity, t) * (1.0 - smoothstep(fadeNear, fadeFar, zc));
  return ink;
}
void main() {
  vec4 c = texture2D(tCor, vUv);
  float a = tinta();
  if (a > 0.0) {
    // máscara dilatada do que está na CAMADA_SEM_TINTA (personagens, chamas, fumaça): ali não entra linha do mundo
    float cob = cobAt(vUv);
    float R = (wNear * pxScale + 1.5);
    for (int k = 0; k < 8; k++) {
      float ang = float(k) * 0.785398;
      vec2 o = vec2(cos(ang), sin(ang)) * texel;
      cob = max(cob, cobAt(vUv + o * R));
      cob = max(cob, cobAt(vUv + o * R * 0.5));
    }
    a *= 1.0 - clamp(cob * 4.0, 0.0, 1.0);   // qualquer cobertura (até fumaça fina) zera a linha
    float zc = dist(vUv);
    float fk = fogRange.y > fogRange.x ? clamp((zc - max(fogRange.x, 60.0)) / (fogRange.y - max(fogRange.x, 60.0)), 0.0, 1.0) : 0.0;
    vec3 ic = mix(inkColor, fogColor, fk * 0.3);
    // mistura em espaço de tela (gama), como o Canvas2D dos personagens: a largura medida = cobertura
    vec3 g = pow(max(c.rgb, 0.0), vec3(1.0 / 2.2));
    c.rgb = pow(mix(g, pow(ic, vec3(1.0 / 2.2)), a), vec3(2.2));
  }
  gl_FragColor = c;
}`;

// ───────────────────────── lente (thin lens, 2 passes de coleta; ver skill lensblur.ts) ─────────────────────────
const LENTE_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tCor;
uniform sampler2D tDepth;
uniform vec2 texelSize;
uniform vec2 resolution;
uniform float cNear, cFar;
uniform float focus, cInf, nearScale, maxCoC;
varying vec2 vUv;
#define GOLDEN 2.39996323
float viewZ(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cNear, cFar); }
float cocAt(float d, float s) {
  float c = cInf * s * (1.0 - focus / max(d, 1e-3));
  if (c < 0.0) c *= nearScale;
  return clamp(c, -maxCoC * s, maxCoC * s);
}
void main() {
  vec4 inputColor = texture2D(tCor, vUv);
  float s = resolution.y / 1920.0;
  float d0 = viewZ(vUv);
  float r0 = abs(cocAt(d0, s));
  float R = r0 * SPREAD;
  vec3 acc = inputColor.rgb; float wsum = 1.0;
  if (R > 0.5) {
    for (int i = 0; i < TAPS; i++) {
      float rr = sqrt((float(i) + 0.5) / float(TAPS)) * R;
      float a = float(i) * GOLDEN + ROT;
      vec2 suv = vUv + vec2(cos(a), sin(a)) * rr * texelSize;
      float ds = viewZ(suv);
      float rs = abs(cocAt(ds, s)) * SPREAD;
      if (ds > d0) rs = min(rs, R);
      float w = clamp(rs - rr + 0.5, 0.0, 1.0);
      acc += texture2D(tCor, suv).rgb * w; wsum += w;
    }
  }
  vec3 col = acc / wsum;
#if NEAR_TAPS > 0
  float M = maxCoC * s;
  vec3 fg = vec3(0.0); float fw = 0.0, cov = 0.0;
  for (int i = 0; i < NEAR_TAPS; i++) {
    float rr = sqrt((float(i) + 0.5) / float(NEAR_TAPS)) * M;
    if (rr <= R) continue;
    float a = float(i) * GOLDEN + 1.0;
    vec2 suv = vUv + vec2(cos(a), sin(a)) * rr * texelSize;
    float ds = viewZ(suv);
    if (ds >= d0 * 0.97) continue;
    float rs = abs(cocAt(ds, s));
    float w = clamp(rs - rr + 0.5, 0.0, 1.0);
    fg += texture2D(tCor, suv).rgb * w; fw += w;
    cov += w * (M * M) / max(rs * rs, 1.0);
  }
  if (fw > 0.0) col = mix(col, fg / fw, clamp(cov / float(NEAR_TAPS), 0.0, 1.0));
#endif
  gl_FragColor = vec4(col, inputColor.a);
}`;

// ───────────────────────── bloom (só emissivos HDR) ─────────────────────────
const BRILHO_FRAG = /* glsl */ `
uniform sampler2D tCor;
uniform vec2 texel;      // da fonte
uniform float limiar, joelho;
varying vec2 vUv;
vec3 corte(vec3 c) {
  float m = max(c.r, max(c.g, c.b));
  float k = clamp((m - limiar + joelho) / (2.0 * joelho), 0.0, 1.0);
  float w = m >= limiar + joelho ? (m - limiar) : joelho * k * k;   // joelho suave
  return c * (w / max(m, 1e-4));
}
void main() {
  vec3 a = corte(texture2D(tCor, vUv + texel * vec2(-1.0, -1.0)).rgb);
  vec3 b = corte(texture2D(tCor, vUv + texel * vec2(1.0, -1.0)).rgb);
  vec3 c = corte(texture2D(tCor, vUv + texel * vec2(-1.0, 1.0)).rgb);
  vec3 d = corte(texture2D(tCor, vUv + texel * vec2(1.0, 1.0)).rgb);
  gl_FragColor = vec4((a + b + c + d) * 0.25, 1.0);
}`;
const DESCE_FRAG = /* glsl */ `
uniform sampler2D tCor;
uniform vec2 texel;
varying vec2 vUv;
vec3 s(vec2 o) { return texture2D(tCor, vUv + o * texel).rgb; }
void main() {   // 13 taps (Jimenez 2014)
  vec3 c = s(vec2(0.0)) * 0.125;
  c += (s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0))) * 0.125;
  c += (s(vec2(-2.0, -2.0)) + s(vec2(2.0, -2.0)) + s(vec2(-2.0, 2.0)) + s(vec2(2.0, 2.0))) * 0.03125;
  c += (s(vec2(0.0, -2.0)) + s(vec2(0.0, 2.0)) + s(vec2(-2.0, 0.0)) + s(vec2(2.0, 0.0))) * 0.0625;
  gl_FragColor = vec4(c, 1.0);
}`;
const SOBE_FRAG = /* glsl */ `
uniform sampler2D tCor;     // nível de baixo (menor), já acumulado
uniform sampler2D tNivel;   // nível atual (descida)
uniform vec2 texel;         // do nível de baixo
uniform float raio;
varying vec2 vUv;
vec3 s(vec2 o) { return texture2D(tCor, vUv + o * texel).rgb; }
void main() {   // tenda 3x3
  vec3 up = s(vec2(0.0)) * 4.0 + (s(vec2(1.0, 0.0)) + s(vec2(-1.0, 0.0)) + s(vec2(0.0, 1.0)) + s(vec2(0.0, -1.0))) * 2.0
          + s(vec2(1.0, 1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, -1.0));
  up /= 16.0;
  gl_FragColor = vec4(mix(texture2D(tNivel, vUv).rgb, up, raio), 1.0);
}`;

const COPIA_A_FRAG = /* glsl */ `
uniform sampler2D tCor;
varying vec2 vUv;
void main() { gl_FragColor = vec4(clamp(texture2D(tCor, vUv).a, 0.0, 1.0), 0.0, 0.0, 1.0); }`;

// ───────────────────────── luminância média (exposição) ─────────────────────────
const LUM0_FRAG = /* glsl */ `
uniform sampler2D tCor;
uniform float expo;
varying vec2 vUv;
void main() {
  float acc = 0.0, sacc = 0.0;
  for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) {
    vec2 o = (vec2(float(i), float(j)) - 1.5) / (4.0 * 64.0);
    vec3 c = texture2D(tCor, vUv + o).rgb * expo;
    acc += log(dot(c, vec3(0.2126, 0.7152, 0.0722)) + 1e-3);
    vec3 g = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));             // saturação "HSV" aproximada em espaço de tela
    float mx = max(g.r, max(g.g, g.b)), mn = min(g.r, min(g.g, g.b));
    sacc += mx > 0.004 ? (mx - mn) / mx : 0.0;
  }
  gl_FragColor = vec4(acc / 16.0, sacc / 16.0, 0.0, 1.0);
}`;
const LUMN_FRAG = /* glsl */ `
uniform sampler2D tCor;
uniform float n;    // tamanho da fonte
varying vec2 vUv;
void main() {
  float acc = 0.0;
  float sacc = 0.0;
  for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { vec2 t = texture2D(tCor, vUv + (vec2(float(i), float(j)) - 1.5) / n).rg; acc += t.r; sacc += t.g; }
  gl_FragColor = vec4(acc / 16.0, sacc / 16.0, 0.0, 1.0);
}`;

// ───────────────────────── final: exposição → NEUTRAL → altas luzes → grade → vinheta ─────────────────────────
const FINAL_FRAG = /* glsl */ `
uniform sampler2D tCor;
uniform sampler2D tBloom;
uniform sampler2D tLum;
uniform float bloom, expo, alvo, forca, eMin, eMax, alvoSat, forcaSat;
uniform float joelho, teto, levanta, contraste, sat, vinheta, vinhetaR0;
varying vec2 vUv;
vec3 neutral(vec3 color) {   // Khronos PBR Neutral
  const float startCompression = 0.8 - 0.04;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) return color;
  const float d = 1.0 - startCompression;
  float newPeak = 1.0 - d * d / (peak + d - startCompression);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, newPeak * vec3(1.0), g);
}
vec3 srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
float mx(vec3 c) { return max(c.r, max(c.g, c.b)); }
vec3 comprime(vec3 s) {      // compressão suave pelo canal máximo: preserva matiz e saturação
  float m = mx(s);
  if (m <= joelho) return s;
  float r = teto - joelho;
  float m2 = joelho + r * (1.0 - exp(-(m - joelho) / r));
  return s * (m2 / m);
}
void main() {
  vec3 hdr = texture2D(tCor, vUv).rgb + bloom * texture2D(tBloom, vUv).rgb;
  vec2 med = texture2D(tLum, vec2(0.5)).rg;
  float lg = exp(med.r);
  // saturação puxada para o alvo (~0,46) no mesmo quadro: mundo berrante vira "pintado", cena cinza ganha um pouco
  float satAuto = clamp(pow(alvoSat / max(med.g, 0.05), forcaSat), 0.4, 1.15);
  float auto_ = clamp(pow(alvo / max(lg, 1e-4), forca), eMin, eMax);
  vec3 h = max(hdr * expo * auto_, 0.0);
  // emissivos (fogo, brasas) não perdem cor no controle de saturação
  float quente = smoothstep(0.65, 1.0, max(h.r, max(h.g, h.b)));
  vec3 s = srgb(neutral(h));
  s = comprime(s);
  s = levanta + s * (1.0 - levanta);                         // pretos sem esmagar
  s = clamp(0.5 + (s - 0.5) * contraste, 0.0, 1.0);
  float y = dot(s, vec3(0.2126, 0.7152, 0.0722));
  s = max(vec3(y) + sat * mix(satAuto, 1.0, quente) * (s - vec3(y)), 0.0);
  float m = mx(s); if (m > teto) s *= teto / m;             // nada passa do teto (nem depois da saturação)
  vec2 p = vUv * 2.0 - 1.0;
  s *= 1.0 - vinheta * smoothstep(vinhetaR0, 1.0, length(p) * 0.70710678);
  gl_FragColor = vec4(s, 1.0);
}`;

export const criarCompositor: CriarCompositor = (renderer, ctx) => {
  const W = ctx.largura, H = ctx.altura, px = ctx.escalaPx;
  const P = POS;
  const rtHDR = (w: number, h: number, o: Partial<THREE.RenderTargetOptions> = {}) => new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, ...o,
  });
  // cena principal (todas as camadas), MSAA 4 + textura de profundidade (lente)
  const rtCena = rtHDR(W, H, { depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
  // mundo só (normais + profundidade) para o ink
  const rtNormal = rtHDR(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
  // cobertura da CAMADA_SEM_TINTA (atrás do mundo não conta)
  const rtCob = rtHDR(W, H, { depthBuffer: true });
  const rtMasc = new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: false });
  const rtA = rtHDR(W, H), rtB = rtHDR(W, H);
  // bloom: cadeia de mips a partir de 540x960 (proporcional ao quadro em qualquer resolução)
  const bW = Math.max(2, Math.round(W / 2)), bH = Math.max(2, Math.round(H / 2));
  const desce: THREE.WebGLRenderTarget[] = [], sobe: THREE.WebGLRenderTarget[] = [];
  for (let i = 0; i < P.bloom.niveis; i++) {
    const w = Math.max(1, bW >> i), h = Math.max(1, bH >> i);
    desce.push(rtHDR(w, h)); sobe.push(rtHDR(w, h));
  }
  const lumRT = [64, 16, 4, 1].map(n => new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false }));

  const fsCena = new THREE.Scene(); const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; fsCena.add(quad);
  const fs = (frag: string, uniforms: Record<string, THREE.IUniform>, defines?: Record<string, string>) =>
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false });
  const desenhar = (m: THREE.ShaderMaterial, alvo: THREE.WebGLRenderTarget | null) => { quad.material = m; renderer.setRenderTarget(alvo); renderer.render(fsCena, fsCam); };

  const T = P.tinta;
  const mNormal = new THREE.ShaderMaterial({ vertexShader: NORMAL_VERT, fragmentShader: NORMAL_FRAG, side: THREE.DoubleSide, uniforms: { tCut: { value: null }, cut: { value: 0 }, cutUv: { value: new THREE.Matrix3() } } });
  // recortes (map + alphaTest: trigo, cercas em cartão) mantêm a forma no passe de normais
  mNormal.onBeforeRender = (_r, _s, _c, _g, obj, grupo) => {
    const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[];
    const gi = (grupo as unknown as { materialIndex?: number } | null)?.materialIndex ?? 0;
    const src = (Array.isArray(mat) ? mat[gi] : mat) as THREE.MeshLambertMaterial;
    const u = mNormal.uniforms; const map = src && src.alphaTest > 0 ? src.map : null;
    u.tCut.value = map; u.cut.value = map ? src.alphaTest : 0;
    if (map) { map.updateMatrix(); (u.cutUv.value as THREE.Matrix3).copy(map.matrix); }
    mNormal.uniformsNeedUpdate = true;
  };
  const texel = new THREE.Vector2(1 / W, 1 / H);
  const mTinta = fs(TINTA_FRAG, {
    tCor: { value: rtCena.texture }, tNormal: { value: rtNormal.texture }, tDepth: { value: rtNormal.depthTexture }, tCob: { value: rtCob.texture }, tMasc: { value: rtMasc.texture },
    texel: { value: texel }, cNear: { value: 0.1 }, cFar: { value: 1500 }, p00: { value: 1 }, p11: { value: 1 },
    wNear: { value: T.largPerto }, wFar: { value: T.largLonge }, dNear: { value: T.distPerto }, dFar: { value: T.distLonge },
    creaseScale: { value: T.dobra }, depthLo: { value: T.saltoLo }, depthHi: { value: T.saltoHi },
    cosLo: { value: Math.cos(T.anguloLo * Math.PI / 180) }, cosHi: { value: Math.cos(T.anguloHi * Math.PI / 180) },
    concaveGain: { value: T.concavo }, farOpacity: { value: T.opacLonge }, fadeNear: { value: T.somePerto }, fadeFar: { value: T.someLonge },
    pxScale: { value: px }, inkColor: { value: new THREE.Color(T.cor) }, fogColor: { value: new THREE.Color() }, fogRange: { value: new THREE.Vector2() },
  });
  const lenteU = () => ({
    tCor: { value: null }, tDepth: { value: rtCena.depthTexture }, texelSize: { value: texel }, resolution: { value: new THREE.Vector2(W, H) },
    cNear: { value: 0.1 }, cFar: { value: 1500 }, focus: { value: 10 }, cInf: { value: 0 }, nearScale: { value: P.lente.pertoX }, maxCoC: { value: P.lente.maxCoC },
  });
  const mLentePre = fs(LENTE_FRAG, lenteU(), { TAPS: '16', SPREAD: '0.2870', NEAR_TAPS: '0', ROT: '0.6100' });
  const mLente = fs(LENTE_FRAG, lenteU(), { TAPS: '64', SPREAD: '0.9580', NEAR_TAPS: '32', ROT: '0.0000' });
  const mBrilho = fs(BRILHO_FRAG, { tCor: { value: null }, texel: { value: new THREE.Vector2(0.5 / W, 0.5 / H) }, limiar: { value: P.bloom.limiar }, joelho: { value: P.bloom.joelho } });
  const mDesce = fs(DESCE_FRAG, { tCor: { value: null }, texel: { value: new THREE.Vector2() } });
  const mSobe = fs(SOBE_FRAG, { tCor: { value: null }, tNivel: { value: null }, texel: { value: new THREE.Vector2() }, raio: { value: P.bloom.raio } });
  const mCopiaA = fs(COPIA_A_FRAG, { tCor: { value: null } });
  const mCopia = fs('uniform sampler2D tCor;\nvarying vec2 vUv;\nvoid main() { gl_FragColor = texture2D(tCor, vUv); }', { tCor: { value: null } });
  const mLum0 = fs(LUM0_FRAG, { tCor: { value: null }, expo: { value: 1 } });
  const mLumN = fs(LUMN_FRAG, { tCor: { value: null }, n: { value: 64 } });
  const G = P.grade, E = P.exposicao;
  const mFinal = fs(FINAL_FRAG, {
    tCor: { value: null }, tBloom: { value: sobe[0].texture }, tLum: { value: lumRT[3].texture },
    bloom: { value: P.bloom.intensidade }, expo: { value: 1 }, alvoSat: { value: P.exposicao.alvoSat }, forcaSat: { value: P.exposicao.forcaSat }, alvo: { value: E.alvo }, forca: { value: E.forca }, eMin: { value: E.min }, eMax: { value: E.max },
    joelho: { value: G.joelho }, teto: { value: G.teto }, levanta: { value: G.levanta }, contraste: { value: G.contraste }, sat: { value: 1 },
    vinheta: { value: G.vinheta }, vinhetaR0: { value: G.vinhetaR0 },
  });

  const corLimpa = new THREE.Color(); const escondidos: THREE.Object3D[] = [];
  /** céu e coisas sem profundidade não entram no passe de normais (sem linha no horizonte) */
  const esconderSemTinta = (cena: THREE.Scene) => {
    escondidos.length = 0;
    cena.traverseVisible(o => {
      const m = o as THREE.Mesh; if (!m.isMesh && !(o as THREE.Points).isPoints && !(o as THREE.Line).isLine && !(o as THREE.Sprite).isSprite) return;
      const mats = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.Material[];
      const fora = o.userData.semTinta || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints || (o as THREE.Line).isLine
        || mats.some(x => x && (x.side === THREE.BackSide || x.depthWrite === false));
      if (fora) { o.visible = false; escondidos.push(o); }
    });
  };
  const mostrar = () => { for (const o of escondidos) o.visible = true; escondidos.length = 0; };

  return {
    renderizar(cena, camera, e) {
      const autoClear = renderer.autoClear, sombraAuto = renderer.shadowMap.autoUpdate;
      const mascara = camera.layers.mask, fundo = cena.background;
      renderer.getClearColor(corLimpa); const alfaLimpo = renderer.getClearAlpha();
      const proj = camera.projectionMatrix.elements;

      // 1) cena inteira (HDR linear; sombras atualizadas aqui, com personagens)
      camera.layers.enable(CAMADA_SEM_TINTA);
      renderer.autoClear = true;
      renderer.setRenderTarget(rtCena); renderer.clear(true, true, true); renderer.render(cena, camera);

      // 2) mundo só: normais + profundidade; 3) cobertura do que não leva tinta, com o mundo na frente
      renderer.shadowMap.autoUpdate = false;
      renderer.autoClear = false;
      cena.background = null; renderer.setClearColor(0x000000, 0);
      esconderSemTinta(cena);
      camera.layers.set(0);
      cena.overrideMaterial = mNormal;
      renderer.setRenderTarget(rtNormal); renderer.clear(true, true, false); renderer.render(cena, camera);
      renderer.setRenderTarget(rtCob); renderer.clear(true, true, false); renderer.render(cena, camera); // só profundidade interessa
      renderer.clear(true, false, false);                                                             // apaga a cor, mantém a profundidade
      cena.overrideMaterial = null;
      mostrar();
      camera.layers.set(CAMADA_SEM_TINTA);
      // 3a) personagens e o resto da camada (sem os efeitos): cobertura → rtMasc
      const ef = cena.getObjectByName('efeitos'); const efVis = ef ? ef.visible : false;
      if (ef) ef.visible = false;
      renderer.render(cena, camera);
      if (ef) ef.visible = efVis;
      mCopiaA.uniforms.tCor.value = rtCob.texture; desenhar(mCopiaA, rtMasc);
      // 3b) só os efeitos, atrás do mundo E dos personagens (profundidade já está no rtCob): cobertura dos efeitos e
      //     fonte do bloom (só emissivos: rosto iluminado pelo fogo nunca vira fantasma no bloom)
      renderer.setRenderTarget(rtCob); renderer.clear(true, false, false);
      if (ef && efVis) {
        const outros = cena.children.filter(o => o !== ef && o.visible); for (const o of outros) o.visible = false;
        renderer.render(cena, camera);
        for (const o of outros) o.visible = true;
      }
      camera.layers.mask = mascara;
      cena.background = fundo; renderer.setClearColor(corLimpa, alfaLimpo);
      renderer.shadowMap.autoUpdate = sombraAuto;
      renderer.autoClear = autoClear;

      // 4) ink → rtA
      const u = mTinta.uniforms;
      u.cNear.value = camera.near; u.cFar.value = camera.far; u.p00.value = proj[0]; u.p11.value = proj[5];
      const fog = cena.fog as THREE.Fog | null;
      if (fog && fog.isFog) { (u.fogRange.value as THREE.Vector2).set(fog.near, fog.far); (u.fogColor.value as THREE.Color).copy(fog.color); }
      else (u.fogRange.value as THREE.Vector2).set(0, 0);
      // cena com boneco de blocos: sem contorno de tinta e fundo levemente desfocado, para o cenário combinar com o boneco
      const heroi = e.personagens.filter(p => p.visivel && p.desenho.esq3d), blocos = !!cena.userData.blocos;
      if (blocos) { mCopia.uniforms.tCor.value = rtCena.texture; desenhar(mCopia, rtA); } else desenhar(mTinta, rtA);
      let atual = rtA, livre = rtB;

      // 5) lente (só quando a câmera pede)
      let dof = e.camera.dof;
      if (blocos && (!dof || dof.forca < P.blocos.fundo)) { const c = e.camera.pos, al = e.camera.alvo, perto = heroi.filter(p => Math.hypot(p.cabeca[0] - al[0], p.cabeca[2] - al[2]) < 3.5); /* a câmera mira um objeto longe das pessoas: o foco é ele */ dof = { foco: dof?.foco ?? Math.min(...(perto.length ? perto.map(p => p.cabeca) : [e.camera.alvo]).map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]))), forca: heroi.length && !perto.length ? 2.2 : P.blocos.fundo }; /* gente na frente de um fundo que também importa (monstro): quase tudo nítido */ }
      if (dof && dof.forca >= 0.25) {
        for (const m of [mLentePre, mLente]) {
          const lu = m.uniforms; lu.tCor.value = atual.texture; lu.cNear.value = camera.near; lu.cFar.value = camera.far;
          lu.focus.value = Math.max(0.3, dof.foco); lu.cInf.value = dof.forca;
          desenhar(m, livre); [atual, livre] = [livre, atual];
        }
      }

      // 6) bloom
      mBrilho.uniforms.tCor.value = rtCob.texture; desenhar(mBrilho, desce[0]);
      for (let i = 1; i < desce.length; i++) {
        mDesce.uniforms.tCor.value = desce[i - 1].texture; (mDesce.uniforms.texel.value as THREE.Vector2).set(1 / desce[i - 1].width, 1 / desce[i - 1].height);
        desenhar(mDesce, desce[i]);
      }
      let baixo = desce[desce.length - 1];
      for (let i = desce.length - 2; i >= 0; i--) {
        const su = mSobe.uniforms; su.tCor.value = baixo.texture; su.tNivel.value = desce[i].texture;
        (su.texel.value as THREE.Vector2).set(1 / baixo.width, 1 / baixo.height);
        desenhar(mSobe, sobe[i]); baixo = sobe[i];
      }
      mFinal.uniforms.tBloom.value = baixo.texture;

      // 7) luminância média do próprio quadro
      const expo = e.luz.exposicao;
      mLum0.uniforms.tCor.value = atual.texture; mLum0.uniforms.expo.value = expo; desenhar(mLum0, lumRT[0]);
      for (let i = 1; i < lumRT.length; i++) { mLumN.uniforms.tCor.value = lumRT[i - 1].texture; mLumN.uniforms.n.value = lumRT[i - 1].width; desenhar(mLumN, lumRT[i]); }

      // 8) final na tela
      const fu = mFinal.uniforms;
      fu.tCor.value = atual.texture; fu.expo.value = expo; fu.sat.value = G.saturacao * e.luz.saturacao;
      // à noite a exposição automática pode subir mais (cena escura + chão queimado não vira buraco preto)
      fu.eMax.value = E.max + 0.5 * (e.luz.escuridao ?? 0);
      fu.alvo.value = blocos ? P.blocos.alvo : E.alvo; fu.alvoSat.value = blocos ? P.blocos.alvoSat : E.alvoSat; fu.levanta.value = blocos ? P.blocos.levanta : G.levanta;
      desenhar(mFinal, null);
    },
    dispose() {
      for (const r of [rtCena, rtNormal, rtCob, rtMasc, rtA, rtB, ...desce, ...sobe, ...lumRT]) { r.depthTexture?.dispose(); r.dispose(); }
      for (const m of [mCopia, mCopiaA, mNormal, mTinta, mLentePre, mLente, mBrilho, mDesce, mSobe, mLum0, mLumN, mFinal]) m.dispose();
      quad.geometry.dispose();
    },
  };
};
