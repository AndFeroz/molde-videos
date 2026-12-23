// Luz "duas cores" do mundo (receita do workflow): albedo × mix(corSombra, corLuz, visibilidadeDoSol).
// A sombra é uma COR (azul/roxa do preset), não preto. O sol direto padrão do three é retirado e trocado por isso;
// luzes pontuais (fogo, lampião, postes) continuam somando normalmente.
import * as THREE from 'three';

/** uniforms compartilhados por TODOS os materiais do mundo; o ambiente atualiza uma vez por quadro */
export const TOM = {
  uLuz: { value: new THREE.Vector3(1.15, 1.1, 1.0) },
  uSombra: { value: new THREE.Vector3(0.45, 0.47, 0.62) },
  uLambert: { value: 0.35 }, uLado: { value: 0.86 }, uTerm: { value: 0.2 },
  uSat: { value: 1.08 },
  /** queimado: máscara (R = 0 intacto .. 1 queimado) na grade do fogo */
  uQueima: { value: null as THREE.Texture | null },
  uQueimaGrade: { value: new THREE.Vector4(0, 0, 1, 1) },   // x0, z0, largura, profundidade (m)
  uTemQueima: { value: 0 },
  uTempo: { value: 0 },
  /** neve acumulada (0..1): embranquece o que olha para cima */
  uNeve: { value: 0 },
  /** sala (x0, z0, x1, z1) onde não neva: em lugar interior a neve só pega lá fora, visto pela janela */
  uSala: { value: new THREE.Vector4(1, 1, 0, 0) },
};

const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',
    'sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]')
  .replace(/(sunVis = [^\n]*vDirectionalShadowCoord\[ i \] \) : 1\.0;)/, '$1\n\t\tdirectLight.color *= sunVis;');
export const TOM_OK = LFB.includes('directLight.color *= sunVis');

const DUAS_CORES = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  float ndl = saturate( dot( geometryNormal, sunV ) );
  // tira o sol "físico" do three (as outras luzes ficam)
  reflectedLight.directDiffuse -= sunVis * ndl * directionalLights[ 0 ].color * BRDF_Lambert( diffuseColor.rgb );
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );
  float skyK = mix( uLado, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );
  vec3 luz = uLuz * mix( 1.0, ndl, uLambert );
  vec3 alb = max( mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uSat ), 0.0 );
  float paraCima = dot( inverseTransformDirection( geometryNormal, viewMatrix ), vec3( 0.0, 1.0, 0.0 ) );
  float foraDaSala = ( vMundo.x > uSala.x && vMundo.z > uSala.y && vMundo.x < uSala.z && vMundo.z < uSala.w ) ? 0.0 : 1.0;
  alb = mix( alb, vec3( 0.80, 0.86, 0.95 ), uNeve * foraDaSala * smoothstep( 0.45, 0.75, paraCima ) );
  reflectedLight.directDiffuse += alb * mix( uSombra, luz, sunTerm ) * skyK;
  reflectedLight.indirectDiffuse = vec3( 0.0 );
}
#endif
`;
const DECL_QUEIMA = `uniform sampler2D uQueima; uniform vec4 uQueimaGrade; uniform float uTemQueima;
float queimaEm( vec3 p ) {
  if ( uTemQueima < 0.5 ) return 0.0;
  vec2 uv = ( p.xz - uQueimaGrade.xy ) / uQueimaGrade.zw;
  if ( uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 ) return 0.0;
  return texture2D( uQueima, uv ).r;
}`;
const DECL = `#include <common>
uniform vec3 uLuz; uniform vec3 uSombra; uniform float uLambert; uniform float uLado; uniform float uTerm; uniform float uSat;
uniform float uTempo; uniform float uNeve; uniform vec4 uSala;
${DECL_QUEIMA}`;

export interface OpcoesTom {
  /** trecho GLSL extra no fragment (depois do map/cor), com vMundo disponível */
  cor?: string;
  /** trecho GLSL no vertex depois de <begin_vertex> (transformed = posição local) */
  vertice?: string;
  /** declarações extras de vertex (queimaEm() já disponível) */
  declVert?: string;
  /** declarações extras de fragment */
  declFrag?: string;
  /** trecho GLSL depois de <emissivemap_fragment> (somar em totalEmissiveRadiance) */
  emis?: string;
  chave: string;
}

/** aplica a luz duas-cores num material Lambert (uma vez por material) */
export function duasCores<T extends THREE.MeshLambertMaterial>(m: T, op: OpcoesTom = { chave: 'base' }): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TOM);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundo;\nuniform float uTempo;\n${DECL_QUEIMA}\n${op.declVert ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${op.vertice ?? ''}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\n{ vec4 wp = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n wp = instanceMatrix * wp;\n#endif\n vMundo = ( modelMatrix * wp ).xyz; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', DECL + '\nvarying vec3 vMundo;\n' + (op.declFrag ?? ''))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${op.emis ?? ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${op.cor ?? ''}`)
      .replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + DUAS_CORES);
  };
  m.customProgramCacheKey = () => 'duasCores4_' + op.chave;
  return m;
}
