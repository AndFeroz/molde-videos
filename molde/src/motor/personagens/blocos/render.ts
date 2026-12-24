// Liga o boneco de blocos ao motor de histórias: mesma interface do cartão (CriarPersonagem), movido pelo mesmo esqueleto
// (poses, gestos, ações, passos, olhar, fala e expressões do catálogo).
import * as THREE from 'three';
import type { CriarPersonagem } from '../../nucleo/render-tipos';
import type { Vec3 } from '../../nucleo/tipos';
import { CAMADA_SEM_TINTA } from '../../nucleo/tipos';
import type { Desenho, Esqueleto3D } from '../desenho-tipos';
import { semente } from '../tempo';
import { criarMancha } from '../render';
import { criarBoneco } from './boneco';
import { especBlocos } from './spec';

/** corpo (frente, direita, cima) → local do boneco */
const L = (b: Vec3) => new THREE.Vector3(-b[1], b[2], b[0]);

export const criarPersonagemBlocos: CriarPersonagem = (pp) => {
  const B = criarBoneco(especBlocos(pp.visual, semente(pp.id))), H = B.espec.HH;
  const grupo = new THREE.Group(); grupo.add(B.grupo);
  const blob = criarMancha(); grupo.add(blob.grupo);
  let sombraLigada = false; const desloc = new THREE.Vector3(), eixo = new THREE.Vector3(), q = new THREE.Quaternion(), sol = new THREE.Color(), fogo = new THREE.Color();
  return {
    grupo,
    atualizar(ep, e) {
      if (!sombraLigada && grupo.parent) {
        let raiz: THREE.Object3D = grupo; while (raiz.parent) raiz = raiz.parent;
        raiz.traverse(o => { const l = o as THREE.DirectionalLight; if (l.isDirectionalLight && l.castShadow) l.shadow.camera.layers.enable(CAMADA_SEM_TINTA); });
        sombraLigada = true;
      }
      const d = ep.desenho as unknown as Desenho, s = d.esq3d as Esqueleto3D;
      // braços: transladados para o ombro do bloco (mais largo e com o topo na altura do queixo)
      const du = 0.12 * H - B.ladoBraco / 2;
      const bracos = s.bracos.map((b, i) => { const k = i === 0 ? 1 : -1, dr = k * (B.ombroX - Math.abs(b.ombro[1])), m = (v: Vec3) => L([v[0], v[1] + dr, v[2] + du]); return { ombro: m(b.ombro), cotovelo: m(b.cotovelo), mao: m(b.mao) }; });
      const pernas = s.pes.map((p, i) => {
        const k = i === 0 ? 1 : -1, r = k * Math.max(B.pernaX, k * p[1]);
        const a = L([s.quadril[0], k * B.pernaX, s.quadril[2]]), pe = L([p[0], r, p[2] + 0.1 * H]);
        // joelho por dois segmentos iguais, dobrando para a frente
        const v = pe.clone().sub(a), c = Math.min(v.length(), s.seg * 1.998), dir = v.clone().normalize(), alt = Math.sqrt(Math.max(0, s.seg ** 2 - (c / 2) ** 2));
        const fr = new THREE.Vector3(0, 0, 1).addScaledVector(dir, -dir.z); if (fr.lengthSq() < 1e-4) fr.set(0, 1, 0); fr.normalize();
        return { quadril: a, joelho: a.clone().addScaledVector(dir, c / 2).addScaledVector(fr, alt), pe };
      });
      const lado = Math.atan2(-s.olhar[1], Math.max(0.25, s.olhar[0]));   // + = esquerda do personagem
      const giroCab = THREE.MathUtils.clamp(lado * 0.55, -0.6, 0.6) - s.cabGiro * 0.7;
      B.posar({ base: L(s.base), topo: L(s.queixo), cabeca: { cima: L(s.eixoCabeca), giro: giroCab, aceno: THREE.MathUtils.clamp(-s.olhar[2] * 0.25, -0.15, 0.15) }, bracos, pernas, balancoChapeu: d.chapeuRot * 0.6 });
      B.expressar({ ...d.rosto, olhar: [THREE.MathUtils.clamp((lado - giroCab) * 1.6, -1, 1), THREE.MathUtils.clamp(s.olhar[2], -1, 1)], extras: d.extras });
      // corpo no mundo; queda = giro em torno do eixo que aponta para a câmera (igual ao cartão)
      B.grupo.position.set(...ep.pos); B.grupo.rotation.set(0, ep.rumo, 0);
      const cam = e.camera.pos; eixo.set(cam[0] - ep.pos[0], 0, cam[2] - ep.pos[2]).normalize();
      if (d.giro) { B.grupo.quaternion.premultiply(q.setFromAxisAngle(eixo, d.giro)); B.grupo.position.y += 0.3 * H * Math.abs(Math.sin(d.giro)); }
      // preenchimento: cor do sol suavizada; de noite cai; fogo por perto esquenta
      sol.set(e.luz.sol.cor).lerp(new THREE.Color(1, 1, 1), 0.5).multiplyScalar(PREENCHE * (1 - 0.6 * e.luz.escuridao));
      for (const f of e.efeitos.luzesFogo) { const k = Math.max(0, 1 - Math.hypot(f.pos[0] - ep.cabeca[0], f.pos[1] - ep.cabeca[1], f.pos[2] - ep.cabeca[2]) / Math.max(0.01, f.alcance)); sol.add(fogo.set(f.cor).multiplyScalar(f.intensidade * k * k * 0.6)); }
      B.luz(sol);
      const alt = Math.max(0, Math.min(ep.pes[0][1], ep.pes[1][1]) - ep.pos[1]), k = Math.max(0.35, 1 - alt / (0.6 * H));
      blob.por(ep.pos, ep.rumo, 1.9 * H * k * (d.giro ? 1.6 : 1), 1.25 * H * k);
    },
    /** o objeto segurado acompanha a mão do bloco (o motor calcula para o corpo do cartão) */
    ajusteMao(ep) {
      const s = (ep.desenho as unknown as Desenho).esq3d as Esqueleto3D, i = ep.segura?.mao === 'esq' ? 1 : 0;
      const dr = (i === 0 ? 1 : -1) * (B.ombroX - Math.abs(s.bracos[i].ombro[1]));
      return desloc.set(-dr, 0.12 * H - B.ladoBraco / 2, 0).applyQuaternion(B.grupo.quaternion).toArray() as Vec3;
    },
    dispose() { B.dispose(); blob.dispose(); },
  };
};
/** força da luz de preenchimento (calibrada com a tarde do molde) */
export const PREENCHE = 1.0;
