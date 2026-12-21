// Materiais do mundo (um por nome, em cache): Lambert + luz duas-cores + cor de vértice + textura pintada.
import * as THREE from 'three';
import { duasCores, TOM } from './tom';
import { texMaterial } from './pintura';
import type { Mat } from './montador';

const cache = new Map<string, THREE.Material>();
/** acende janelas/lampiões/postes à noite (0..1); o lugar atualiza por quadro */
export const NOITE = { value: 0 };

export function material(nome: Mat): THREE.Material {
  let m = cache.get(nome); if (m) return m;
  if (nome === 'chama') {
    m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: true });
  } else {
    const { tex } = texMaterial(nome);
    const lm = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex ?? null });
    if (nome === 'metal') lm.color.setScalar(0.95);
    if (nome === 'janela') {
      // vidro azul de dia; à noite, luz quente acesa por dentro
      duasCores(lm, { chave: 'janela', declFrag: 'uniform float uNoite;', emis: 'totalEmissiveRadiance += vec3( 1.0, 0.62, 0.26 ) * 1.25 * uNoite;' });
      const ob = lm.onBeforeCompile; lm.onBeforeCompile = (sh, r) => { sh.uniforms.uNoite = NOITE; ob.call(lm, sh, r); };
    } else if (nome === 'vidro-luz') {
      duasCores(lm, { chave: 'vidroluz', declFrag: 'uniform float uNoite;', emis: 'totalEmissiveRadiance += vec3( 1.0, 0.78, 0.45 ) * ( 0.25 + 1.6 * uNoite );' });
      const ob = lm.onBeforeCompile; lm.onBeforeCompile = (sh, r) => { sh.uniforms.uNoite = NOITE; ob.call(lm, sh, r); };
    } else if (nome === 'agua-parada') {
      duasCores(lm, { chave: 'aguap', emis: 'totalEmissiveRadiance += diffuseColor.rgb * 0.25;' });
    } else duasCores(lm, { chave: 'base' });
    m = lm;
  }
  cache.set(nome, m); return m;
}
export { TOM };
