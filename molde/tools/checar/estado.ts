// CHECAGEM SOBRE O ESTADO (sem render): percorre todos os quadros de estado(plano,t) e marca faixas com problema.
import type { Plano, Estado, Vec3 } from '../../src/motor/nucleo/tipos';
import { estado } from '../../src/motor/nucleo/estado';
import { lugar as getLugar, objeto as getObjeto } from '../../src/motor/nucleo/lugares';
import { dentroColisor, fracaoRosto, problemaCamera, projetar } from '../../src/motor/camera/geometria';
import { rotQuat } from '../../src/motor/nucleo/estado';
import { OBJ } from '../cobertura';
import { v3 } from '../../src/motor/nucleo/util';

export interface Marca { tipo: string; de: number; ate: number; detalhe: string }
export interface ResultadoEstado { marcas: Marca[]; resumo: Record<string, number | string>; porTipo: Record<string, number> }

export const LIMITES = {
  peDesliza: 0.015,      // m por quadro com o pé de apoio no chão
  peFlutua: 0.04,        // m acima/abaixo do chão
  maoLonge: 0.025,       // m entre a mão e a pega do objeto
  objetoChao: 0.06,      // m de folga para objeto apoiado
  objetoRosto: 1.0,      // HH mínimo entre a haste do objeto na mão e o centro da cabeça
  objetoMin: 0.06,       // altura mínima (fração do quadro) do objeto citado na fala
  corpoMin: 0.16,        // altura mínima do corpo do foco, fração da altura do quadro (abaixo = boneco minúsculo)
  corpoVisivel: 0.6,     // fração mínima do corpo do foco dentro do quadro
  rostoMax: 0.36,        // fração da altura do quadro (o planejador mira 0,35)
  expressaoAntes: [1, 6] as [number, number],   // quadros ANTES da palavra (alvo 2–4)
  gestoAntes: [3, 12] as [number, number],      // início do gesto, quadros antes da palavra (5–6 + 0–3)
};

/** junta quadros seguidos com o mesmo tipo+detalhe numa faixa */
function juntar(brutas: { q: number; tipo: string; detalhe: string }[]): Marca[] {
  const out: Marca[] = []; const ult = new Map<string, Marca>();
  for (const b of brutas.sort((a, c) => a.q - c.q)) {
    const k = b.tipo + '|' + b.detalhe; const m = ult.get(k);
    if (m && b.q - m.ate <= 2) m.ate = b.q; else { const n = { tipo: b.tipo, de: b.q, ate: b.q, detalhe: b.detalhe }; out.push(n); ult.set(k, n); }
  }
  return out;
}

export function checarEstado(plano: Plano, passo = 1, estadoFn: (p: Plano, t: number) => Estado = estado): ResultadoEstado {
  const brutas: { q: number; tipo: string; detalhe: string }[] = [];
  const marca = (q: number, tipo: string, detalhe: string) => brutas.push({ q, tipo, detalhe });
  let ant: Estado | null = null;
  let movendo = 0, comDof = 0;
  const fps = plano.fps;
  const estados: Estado[] = [];
  for (let q = 0; q < plano.quadros; q += passo) {
    const t = q / fps; const e = estadoFn(plano, t); estados[q] = e;
    const L = getLugar(e.lugar); const c = e.camera;
    // objeto do foco cortado na borda (mais de 15% da largura para fora)
    { const tf = plano.tomadas.find(x => t >= x.t0 && t < x.t1); for (const f of tf?.foco ?? []) if (f.startsWith('objeto:')) { const o = e.objetos.find(x => x.id === f.slice(7)); if (!o) continue;
      const tam = getObjeto(o.tipo).tamanho; const fr = v3.norm(v3.sub(c.alvo, c.pos)); const dr = v3.norm(v3.cross(fr, [0, 1, 0])); const meio = v3.add(o.pos, [0, tam[1] * o.escala * 0.6, 0]);
      const a = projetar({ ...c, rolagem: 0 }, v3.add(meio, v3.mul(dr, -tam[0] * o.escala / 2))), b = projetar({ ...c, rolagem: 0 }, v3.add(meio, v3.mul(dr, tam[0] * o.escala / 2)));
      if (a && b) { const fora = (Math.max(0, -a[0]) + Math.max(0, b[0] - 1)) / Math.max(1e-6, b[0] - a[0]); if (fora > 0.15) marca(q, 'objeto-cortado', `${o.id} cortado na borda`); } } }
    // câmera
    const pc = problemaCamera(L, c.pos, []);
    if (pc) marca(q, 'camera-dentro', pc);
    const tm = plano.tomadas.find(x => t >= x.t0 && t < x.t1);
    const focoId = tm?.foco.find(f => e.personagens.some(p => p.id === f));
    const ep = e.personagens.find(p => p.id === focoId);
    // dentro da transição (glide/chicote) a câmera ainda mostra o foco da tomada anterior: não marca
    const k0 = tm?.chaves[0]; const emTransicao = !!k0 && !k0.corte && k0.dur > 0 && t < k0.t + k0.dur + 0.05;
    const ehComposicao = !!tm && tm.chaves.some((k, j) => j > 0 && !k.corte && t >= k.t && t < k.t + k.dur);
    if (ep && !emTransicao && !ehComposicao) {
      const outros = e.personagens.filter(p => p.id !== ep.id).map(p => ({ col: { tipo: 'cilindro' as const, centro: v3.add(p.pos, [0, p.altura / 2, 0]), raio: 0.2, altura: p.altura }, quem: p.id }));
      const pf = problemaCamera(L, c.pos, [ep.olhos], outros);
      if (pf && !pf.startsWith('câmera')) marca(q, 'foco-tapado', `${ep.id}: ${pf}`);
      const s = projetar(c, ep.olhos);
      if (!s || s[0] < 0.03 || s[0] > 0.97 || s[1] < 0.03 || s[1] > 0.97) marca(q, 'foco-fora', ep.id);
      // quanto do corpo do foco aparece e com que tamanho (aberto demais = bonecos minúsculos; cortado = metade fora)
      const dentro = e.objetos.some(o => ['barril-aberto', 'caixa-grande'].includes(o.tipo));
      const sc = projetar(c, ep.cabeca), sp = projetar(c, ep.pos);
      if (sc && sp && !dentro) {
        const h = sp[1] - sc[1];
        if (h > 0 && h < LIMITES.corpoMin) marca(q, 'boneco-minusculo', `${ep.id} ocupa ${(h * 100).toFixed(0)}% da altura do quadro`);
        const vis = (Math.min(sp[1], 1) - Math.max(sc[1], 0)) / Math.max(1e-6, sp[1] - sc[1]);
        if (h > 0 && vis < LIMITES.corpoVisivel) marca(q, 'boneco-cortado', `${ep.id}: só ${(Math.max(0, vis) * 100).toFixed(0)}% do corpo no quadro`);
      }
    }
    // rosto grande demais (zoom na cara)
    for (const p of e.personagens) {
      const f = fracaoRosto(c, p.cabeca, (p.desenho as { HH?: number }).HH ?? p.altura / 3.5);
      if (f != null && f > LIMITES.rostoMax) marca(q, 'rosto-grande', `${p.id} ${Math.round(f * 100)}% do quadro`);
    }
    // pé longe do corpo (perna esticada como vara atravessando o quadro)
    for (const p of e.personagens) if (p.pes.some(f => Math.hypot(f[0] - p.pos[0], f[2] - p.pos[2]) > 0.75 * p.altura)) marca(q, 'perna-esticada', p.id);
    // plano aéreo do fogo (foco só em marca, com chamas): o fogo é o assunto, não é cenário vazio
    const planoDoFogo = !!tm && tm.foco.length > 0 && tm.foco.every(f => f.startsWith('marca:')) && e.efeitos.chamas.length > 0;
    if (e.personagens.length && !planoDoFogo && !(tm?.foco.length && tm.foco.every(f => f.startsWith('objeto:'))) && !e.personagens.some(p => { const deitado = Math.abs((p.desenho as { giro?: number }).giro ?? 0) > 0.8; const g = (p.desenho as { giro?: number }).giro ?? 0, dx = c.pos[0] - p.pos[0], dz = c.pos[2] - p.pos[2], n = Math.hypot(dx, dz) || 1; const q2 = projetar(c, deitado ? [p.pos[0] - Math.sign(g) * dz / n, p.pos[1] + 0.2, p.pos[2] + Math.sign(g) * dx / n] : p.cabeca); return !!q2 && q2[0] > 0 && q2[0] < 1 && q2[1] > 0 && q2[1] < 1; })) marca(q, 'cena-vazia', 'nenhum personagem no quadro');
    if (c.dof) comDof++;
    // personagens
    for (const p of e.personagens) {
      for (let k = 0; k < 2; k++) {
        const pe = p.pes[k]; const h = L.altura(pe[0], pe[2]);
        if (p.apoio[k] && Math.abs(pe[1] - h) > LIMITES.peFlutua) marca(q, 'pe-flutua', `${p.id} pé ${k} a ${(pe[1] - h).toFixed(2)} m`);
        const pa = ant?.personagens.find(x => x.id === p.id);
        if (pa && pa.apoio[k] && p.apoio[k] && ant!.lugar === e.lugar && ant!.cena.i === e.cena.i) {
          const d = Math.hypot(pe[0] - pa.pes[k][0], pe[2] - pa.pes[k][2]) / passo;
          if (d > LIMITES.peDesliza) marca(q, 'pe-desliza', `${p.id} pé ${k} ${(d * 100).toFixed(1)} cm/q`);
        }
      }
      for (const col of L.colisores) if (dentroColisor(v3.add(p.pos, [0, 0.9, 0]), col, -0.05)) marca(q, 'atravessa', `${p.id} dentro de ${col.nome ?? col.tipo}`);
      for (const o of e.personagens) if (o.id > p.id && Math.hypot(o.pos[0] - p.pos[0], o.pos[2] - p.pos[2]) < 0.6) marca(q, 'sobrepostos', `${p.id} e ${o.id} a menos de 60 cm`);
    }
    // objetos
    for (const o of e.objetos) {
      const d = getObjeto(o.tipo);
      if (o.preso) {
        const p = e.personagens.find(x => x.id === o.preso); if (!p || !p.segura) continue;
        const pega = v3.add(o.pos, rotQuat(o.quat, d.pega ?? [0, d.tamanho[1] * 0.3, 0]));
        const dist = v3.dist(pega, p.maos[p.segura.mao].pos);
        if (dist > LIMITES.maoLonge) marca(q, 'objeto-longe-da-mao', `${o.tipo} a ${(dist * 100).toFixed(0)} cm da mão de ${p.id}`);
        if (o.ponta && o.ponta[1] < L.altura(o.ponta[0], o.ponta[2]) - 0.05) marca(q, 'objeto-no-chao', `${o.tipo} atravessa o chão`);
        if (o.ponta) {
          const HH = (p.desenho as { HH?: number }).HH ?? p.altura / 3.5;
          const ab = v3.sub(o.ponta, pega); const u = Math.max(0, Math.min(1, v3.dot(v3.sub(p.cabeca, pega), ab) / Math.max(1e-9, v3.dot(ab, ab))));
          const dc = v3.dist(v3.add(pega, v3.mul(ab, u)), p.cabeca) / HH;
          if (dc < LIMITES.objetoRosto) marca(q, 'objeto-no-rosto', `${o.tipo} a ${dc.toFixed(2)} HH da cabeça de ${p.id}`);
        }
      } else {
        const h = L.altura(o.pos[0], o.pos[2]);
        const emVoo = plano.objetosCena.some(oc => oc.id === o.id && (!!oc.alto || (oc.mov ?? []).some(m => t >= m.t0 && t < m.t1)));
        // em cima ou dentro de um recipiente/mesa: não flutua
        const apoiado = e.objetos.some(x => x !== o && ['caixa-grande', 'barril-aberto', 'mesa', 'balcao', 'caixa-tijolos', 'pilha-caixas'].includes(x.tipo) && Math.abs(x.pos[0] - o.pos[0]) < 0.8 * x.escala && Math.abs(x.pos[2] - o.pos[2]) < 0.6 * x.escala && o.pos[1] - x.pos[1] <= getObjeto(x.tipo).tamanho[1] * x.escala + 0.05);
        if (!emVoo && !apoiado && Math.abs(o.pos[1] - h) > LIMITES.objetoChao) marca(q, o.pos[1] > h ? 'objeto-flutua' : 'objeto-enterrado', `${o.id} ${(o.pos[1] - h).toFixed(2)} m`);
        for (const col of L.colisores) if (dentroColisor(v3.add(o.pos, [0, d.tamanho[1] / 2, 0]), col, -0.05)) marca(q, 'atravessa', `${o.id} dentro de ${col.nome ?? col.tipo}`);
      }
    }
    // fogo sem origem: chama acesa antes do fogo nascer
    for (const ch of e.efeitos.chamas) {
      const def = plano.fogo?.defs[ch.fonte];
      if (!def || !def.origem.pos || t < def.t0 - 1e-3) { marca(q, 'fogo-sem-origem', def ? def.id : '?'); break; }
    }
    if (ant && v3.dist(ant.camera.pos, c.pos) + Math.abs(ant.camera.fov - c.fov) * 0.02 > 1e-4) movendo++;
    ant = e;
  }
  // fala cita um objeto → ele tem que estar DENTRO do quadro (projetado, com tamanho legível) perto da palavra, não só existir na cena
  // objeto citado 2+ vezes é central na história (reprova); citado 1 vez só vira aviso leve
  const citado = new Map<string, number>(); for (const w of plano.tempos.palavras) { const o = OBJ.find(([re]) => re.test(w.norm)); if (o) citado.set(o[2], (citado.get(o[2]) ?? 0) + 1); }
  for (const w of plano.tempos.palavras) {
    const o3 = OBJ.find(([re]) => re.test(w.norm)); if (!o3) continue;
    let viu = false, maior = 0;
    for (let q = Math.max(0, Math.round((w.s - 0.4) * fps)); q < Math.min(plano.quadros, Math.round((w.e + 1.6) * fps)) && !viu; q += 3) {
      const e = estados[q] ?? estadoFn(plano, q / fps); const L = getLugar(e.lugar);
      const cands = [...e.objetos.map(o => ({ tipo: o.tipo, pos: o.pos, esc: o.escala, mao: !!o.preso })), ...L.objetos.map(o => ({ tipo: o.tipo, pos: o.pos, esc: o.escala ?? 1, mao: false }))].filter(o => o3[1].includes(o.tipo));
      for (const o of cands) {
        const h = getObjeto(o.tipo).tamanho[1] * o.esc; const a = projetar(e.camera, o.pos), b = projetar(e.camera, v3.add(o.pos, [0, h, 0])); if (!a || !b) continue;
        const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, tam = Math.abs(a[1] - b[1]);
        if (cx > 0.02 && cx < 0.98 && cy > 0.02 && cy < 0.98) { maior = Math.max(maior, tam); if (tam >= (o.mao ? 0.03 : LIMITES.objetoMin)) { viu = true; break; } }
      }
    }
    if (!viu) brutas.push({ q: Math.round(w.s * fps), tipo: (citado.get(o3[2]) ?? 0) >= 2 ? 'objeto-ausente' : 'objeto-ausente-leve', detalhe: `fala cita "${w.w}" e ${o3[2]} ${maior ? `aparece com só ${(maior * 100).toFixed(1)}% da altura` : 'não está no quadro'}` });
  }
  // primeira célula de cada fogo perto da origem
  if (plano.fogo) for (const [k, d] of plano.fogo.defs.entries()) {
    if (!d.origem.pos) { brutas.push({ q: Math.round(d.t0 * fps), tipo: 'fogo-sem-origem', detalhe: `${d.id}: sem combustível na origem` }); continue; }
    let melhor = Infinity, idx = -1;
    plano.fogo.chegada.forEach((ch, i) => { if (plano.fogo!.fonte[i] === k && ch < melhor) { melhor = ch; idx = i; } });
    if (idx >= 0) {
      const g = plano.fogo.grade; const x = g.x0 + ((idx % g.nx) + 0.5) * g.passo, z = g.z0 + (Math.floor(idx / g.nx) + 0.5) * g.passo;
      const dist = Math.hypot(x - d.origem.pos[0], z - d.origem.pos[2]);
      if (dist > 1.2 + g.passo) brutas.push({ q: Math.round(d.t0 * fps), tipo: 'fogo-sem-origem', detalhe: `${d.id}: nasce a ${dist.toFixed(1)} m da origem` });
    }
  }
  // tempos de expressão e gesto em relação à palavra
  for (const pp of Object.values(plano.personagens)) {
    for (const r of pp.rostos) {
      if (r.auto) continue;
      const qw = Math.round(r.t * fps); let qm = -1;
      for (let q = Math.max(0, qw - 12); q <= Math.min(plano.quadros - 1, qw + 8); q++) {
        const e = estados[q] ?? estadoFn(plano, q / fps); const p = e.personagens.find(x => x.id === pp.id);
        if (p && p.expressao === r.expressao) { qm = q; break; }
      }
      if (qm < 0) continue; // personagem fora de cena nesse momento
      if (qm === Math.max(0, qw - 12)) continue; // já estava com essa cara: não houve troca
      if (plano.cenas.some(c => c.t0 >= r.t - 0.05 && c.t0 <= r.t + 0.2)) continue; // cara de começo de cena: pronta no corte
      if (/^chamuscado/.test(r.expressao)) continue; // vem junto do raio (sem antecipação de propósito)
      const antes = qw - qm;
      if (antes < LIMITES.expressaoAntes[0] || antes > LIMITES.expressaoAntes[1]) brutas.push({ q: qw, tipo: antes < LIMITES.expressaoAntes[0] ? 'expressao-atrasada' : 'expressao-adiantada', detalhe: `${pp.id} ${r.expressao}: ${antes} q antes da palavra` });
    }
    for (const g of pp.gestos) {
      const qw = Math.round(g.t * fps); let qm = -1;
      for (let q = Math.max(0, qw - 16); q <= Math.min(plano.quadros - 1, qw + 8); q++) {
        const e = estados[q] ?? estadoFn(plano, q / fps); const p = e.personagens.find(x => x.id === pp.id);
        if (p && p.gesto === g.gesto) { qm = q; break; }
      }
      if (qm < 0) continue;
      const antes = qw - qm;
      if (antes < LIMITES.gestoAntes[0] || antes > LIMITES.gestoAntes[1]) brutas.push({ q: qw, tipo: 'gesto-atrasado', detalhe: `${pp.id} ${g.gesto}: começa ${antes} q antes da palavra` });
    }
  }
  const marcas = juntar(brutas).filter(m => !['cena-vazia', 'objeto-cortado'].includes(m.tipo) || m.ate - m.de >= (m.tipo === 'cena-vazia' ? 9 : 14));   // passagem rápida de câmera (<0,3 s) não é cena vazia
  const porTipo: Record<string, number> = {};
  for (const m of marcas) porTipo[m.tipo] = (porTipo[m.tipo] ?? 0) + 1;
  const n = Math.ceil(plano.quadros / passo);
  const bruscas = plano.tomadas.filter(t => t.cena > 0 && (t.transicao === 'corte' || t.transicao === 'chicote')).length;
  const flashes = plano.eventos.filter(e => e.tipo === 'flash').length;
  const crashZooms = plano.tomadas.filter(t => t.plano === 'crash-zoom').length;
  if (flashes > Math.round(plano.duracao / 8) + 1) brutas.push({ q: 0, tipo: 'flashes-demais', detalhe: `${flashes} flashes em ${plano.duracao.toFixed(0)} s (alvo ~1 a cada 8 s)` });
  const composicoes = plano.tomadas.reduce((s, t) => s + t.chaves.length, 0);
  const mudancasRosto = Object.values(plano.personagens).reduce((s, p) => s + p.rostos.length, 0);
  return {
    marcas, porTipo,
    resumo: {
      quadros: plano.quadros, cenas: plano.cenas.length, composicoesPorS: +(composicoes / plano.duracao).toFixed(2),
      cortesEChicotes: bruscas, flashes, crashZooms, cameraMovendo: +(movendo / n).toFixed(2), comDesfoque: +(comDof / n).toFixed(2),
      trocasDeExpressao: mudancasRosto,
    },
  };
}
