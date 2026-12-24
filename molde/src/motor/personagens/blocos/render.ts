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
  let sombraLigada = false, maos = [new THREE.Vector3(), new THREE.Vector3()]; const desloc = new THREE.Vector3(), eixo = new THREE.Vector3(), q = new THREE.Quaternion(), sol = new THREE.Color(), fogo = new THREE.Color();
  return {
    grupo,
    atualizar(ep, e) {
      if (!sombraLigada && grupo.parent) {
        let raiz: THREE.Object3D = grupo; while (raiz.parent) raiz = raiz.parent;
        raiz.traverse(o => { const l = o as THREE.DirectionalLight; if (l.isDirectionalLight && l.castShadow) l.shadow.camera.layers.enable(CAMADA_SEM_TINTA); });
        sombraLigada = true;
      }
      const d = ep.desenho as unknown as Desenho, s = d.esq3d as Esqueleto3D;
      const M = B.m, eixoT = L(s.queixo).sub(L(s.base)).normalize(), topo = L(s.queixo);
      topo.y += s.senta * Math.max(0, M.tronco - Math.hypot(s.queixo[0] - s.base[0], s.queixo[1] - s.base[1], s.queixo[2] - s.base[2]) / s.estica);   // sentado: não afunda no assento
      const base = topo.clone().addScaledVector(eixoT, -M.tronco * s.estica);
      // braços: mesmas direções do esqueleto, com o comprimento do bloco; caídos ficam retos e colados no tronco
      const bracos = s.bracos.map((b, i) => {
        const fora = i === 0 ? -1 : 1, d1 = L(b.cotovelo).sub(L(b.ombro)).normalize(), d2 = L(b.mao).sub(L(b.cotovelo)).normalize();
        const reto = 1 - THREE.MathUtils.smoothstep(d1.angleTo(d2), 0.2, 0.6), meio = d1.clone().add(d2).normalize(); d1.lerp(meio, reto).normalize(); d2.lerp(meio, reto).normalize();
        for (const v of [d1, d2]) { const o = v.x * fora; if (o > 0 && v.y < 0) { v.x *= THREE.MathUtils.smoothstep(o, 0.12, 0.42); v.normalize(); } }
        const ombro = topo.clone().addScaledVector(eixoT, M.ombroY); ombro.x += fora * M.ombroX; ombro.y += Math.max(0, b.ombro[2] - s.queixo[2] + 0.12 * H) * 0.6;
        const cotovelo = ombro.clone().addScaledVector(d1, M.braco1), mao = cotovelo.clone().addScaledVector(d2, M.braco2);
        // mão cruzando o corpo passa pela frente (ou por trás) do tronco, nunca por dentro
        const livre = M.troncoLP[1] / 2 + M.lado * 0.42;
        if (mao.x * fora < M.troncoLP[0] / 2 && mao.y < topo.y && Math.abs(mao.z - base.z) < livre) mao.z = base.z + (mao.z < base.z ? -livre : livre);
        return { ombro, cotovelo, mao };
      });
      maos = bracos.map((b, i) => b.mao.clone().sub(L(s.bracos[i].mao)));
      const pernas = s.pes.map((p, i) => {
        const k = i === 0 ? 1 : -1, r = k * Math.max(M.pernaX, k * p[1]);
        const a = base.clone(); a.x -= k * M.pernaX; const pe = L([p[0], r, p[2] + M.tornozelo]);
        // joelho por dois segmentos iguais, dobrando para a frente (estica um pouco no passo largo)
        const v = pe.clone().sub(a), c = v.length(), seg = Math.max(M.perna / 2, c / 2), dir = v.clone().normalize(); let alt = Math.sqrt(Math.max(0, seg ** 2 - (c / 2) ** 2));
        alt *= THREE.MathUtils.smoothstep(alt, 0.1 * H, 0.28 * H);   // folga mínima não vira joelho dobrado
        const fr = new THREE.Vector3(0, 0, 1).addScaledVector(dir, -dir.z); if (fr.lengthSq() < 1e-4) fr.set(0, 1, 0); fr.normalize();
        return { quadril: a, joelho: a.clone().addScaledVector(dir, c / 2).addScaledVector(fr, alt), pe };
      });
      const lado = Math.atan2(-s.olhar[1], Math.max(0.25, s.olhar[0]));   // + = esquerda do personagem
      const giroCab = THREE.MathUtils.clamp(lado * 0.55, -0.6, 0.6) - s.cabGiro * 0.7;
      B.posar({ base, topo, cabeca: { cima: L(s.eixoCabeca), giro: giroCab, aceno: THREE.MathUtils.clamp(-s.olhar[2] * 0.25, -0.15, 0.15) }, bracos, pernas, balancoChapeu: d.chapeuRot * 0.6 });
      B.expressar({ ...d.rosto, olhar: [THREE.MathUtils.clamp((lado - giroCab) * 1.6, -1, 1), THREE.MathUtils.clamp(s.olhar[2], -1, 1)], extras: d.extras });
      // corpo no mundo; queda = giro em torno do eixo que aponta para a câmera (igual ao cartão)
      B.grupo.position.set(...ep.pos); B.grupo.rotation.set(0, ep.rumo, 0);
      const cam = e.camera.pos; eixo.set(cam[0] - ep.pos[0], 0, cam[2] - ep.pos[2]).normalize();
      if (d.giro) { B.grupo.quaternion.premultiply(q.setFromAxisAngle(eixo, d.giro)); B.grupo.position.y += 0.3 * H * Math.abs(Math.sin(d.giro)); }
      // preenchimento: cor do sol suavizada; de noite cai; fogo por perto esquenta
      sol.set(e.luz.sol.cor).lerp(new THREE.Color(1, 1, 1), 0.5).multiplyScalar(PREENCHE * (1 - 0.6 * e.luz.escuridao)); if (SALAS.has(e.lugar) && e.luz.escuridao > 0.8) sol.set('#ffd2a6').multiplyScalar(PREENCHE * 0.78);   // sala com lampião: o rosto não fica cinza
      for (const f of e.efeitos.luzesFogo) { const k = Math.max(0, 1 - Math.hypot(f.pos[0] - ep.cabeca[0], f.pos[1] - ep.cabeca[1], f.pos[2] - ep.cabeca[2]) / Math.max(0.01, f.alcance)); sol.add(fogo.set(f.cor).multiplyScalar(f.intensidade * k * k * 0.6)); }
      B.luz(sol);
      const alt = Math.max(0, Math.min(ep.pes[0][1], ep.pes[1][1]) - ep.pos[1]), k = Math.max(0.35, 1 - alt / (0.6 * H));
      blob.por(ep.pos, ep.rumo, B.m.troncoLP[0] * 1.75 * k * (d.giro ? 1.5 : 1), B.m.troncoLP[1] * 2.3 * k);
    },
    /** o objeto segurado acompanha a mão do bloco (o motor calcula para o corpo do cartão) */
    ajusteMao(ep) {
      return desloc.copy(maos[ep.segura?.mao === 'esq' ? 1 : 0]).applyQuaternion(B.grupo.quaternion).toArray() as Vec3;
    },
    dispose() { B.dispose(); blob.dispose(); },
  };
};
/** lugares fechados com luz própria */
const SALAS = new Set(['farol-dentro', 'quarto-capitao', 'boca-bocarra']);
/** força da luz de preenchimento (calibrada com a tarde do molde) */
export const PREENCHE = 1.3;
