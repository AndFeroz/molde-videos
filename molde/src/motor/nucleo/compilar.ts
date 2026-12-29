// compilar(historia, tempos) → Plano (serializável). Também é o VALIDADOR: junta erros e avisos.
import { rotaAPe } from './rota';
import type { HistoriaQualquer, Ancora } from '../historia';
import type { CenaPlano, DefFogo, EventoPlano, Lugar, Plano, PlanoPersonagem, Tempos, Vec2, Vec3 } from './tipos';
import { FPS, LARGURA, ALTURA } from './tipos';
import { acharAncora, ErroAncora, textoAncora } from './palavras';
import { hashStr, maisParecido, v3 } from './util';
import { lugar as getLugar, marca as getMarca, noChao, objeto as getObjeto } from './lugares';
import { LUGARES, HORAS, OBJETOS } from '../mundo/catalogo';
import { CORPOS, ROUPAS, CHAPEUS, CABELOS, EXPRESSOES, EXTRAS, POSES, GESTOS, ACOES } from '../personagens/catalogo';
import { FX, PONTUAIS } from '../efeitos/catalogo';
import { PLANOS } from '../camera/catalogo';
import { SONS, CLIMAS } from '../som/catalogo';
import { simularFogo } from '../efeitos/fogo';
import { planejarTomadas } from '../camera/planejar';
import { posicaoNaTrilha } from './trilha';
import { animarPersonagem } from '../personagens/animar';
import { posObjeto } from './estado';
import { compilarInterface } from '../interface/serie';

export interface Relatorio { erros: string[]; avisos: string[] }
export class ErroCompilar extends Error { constructor(public relatorio: Relatorio) { super(relatorio.erros.join('\n')); } }

const VELOC = { anda: 1.35, corre: 3.6 };
/** do gesto "derrama" até a água encostar no cabelo (s) */
const ATRASO_AGUA = 0.15;
/** golpes das ações de ferramenta: instante de cada contato (s depois da palavra) e o efeito no ponto */
const GOLPES: Record<string, { tempos: number[]; fx: string }> = { cava: { tempos: [0.22, 0.72, 1.22], fx: 'poeira' }, martela: { tempos: [0.14, 0.56, 0.98], fx: 'estrelas' } };
const ACAO_SOM: Record<string, string> = { 'encosta-tocha': 'acende', bate: 'batida', pula: 'pulo', cai: 'queda', entrega: 'whoosh', pega: 'pop' };

/** acrescenta uma caminhada de 'de' até 'para' contornando os colisores; devolve a duração usada */
function caminhada(trilha: PlanoPersonagem['trilha'], L: Lugar, lg: string, t0: number, tMax: number, de: Vec2, para: Vec2, modo: 'anda' | 'corre'): number {
  const r = rotaAPe(L, de, para);
  const lens = r.slice(1).map((p, i) => Math.hypot(p[0] - r[i][0], p[1] - r[i][1]));
  const total = lens.reduce((x, y) => x + y, 0);
  const tw = Math.min(tMax - t0, Math.max(0.6, total / VELOC[modo]));
  let t = t0;
  lens.forEach((l, i) => {
    const dt = total > 0 ? tw * l / total : tw;
    trilha.push({ t0: t, t1: t + dt, lugar: lg, de: r[i], para: r[i + 1], modo, ...(lens.length > 1 ? { suave: [i === 0, i === lens.length - 1] as [boolean, boolean] } : {}) });
    t += dt;
  });
  return tw;
}

export function compilar(h: HistoriaQualquer, tempos: Tempos, opcoes: { semFogo?: boolean } = {}): { plano: Plano; relatorio: Relatorio } {
  const R: Relatorio = { erros: [], avisos: [] };
  const ps = tempos.palavras;
  const dur = tempos.duracao + 0.25;
  const fim = Math.ceil(dur * FPS) / FPS;
  const quadro = (t: number) => Math.max(0, Math.floor(t * FPS + 1e-6) / FPS);

  // ── checagem de nomes (com sugestão) ──
  const nome = (tipo: string, valor: string | undefined | null, cat: Record<string, unknown>, onde: string) => {
    if (valor == null) return true;
    if (!(valor in cat)) {
      const s = maisParecido(valor, Object.keys(cat));
      R.erros.push(`${onde}: ${tipo} "${valor}" não existe${s ? ` (quis dizer "${s}"?)` : ''}`);
      return false;
    }
    return true;
  };
  const comAlvo = (v: string) => { const i = v.indexOf(':'); return i < 0 ? [v, undefined] as const : [v.slice(0, i), v.slice(i + 1)] as const; };
  const T = (a: Ancora, onde: string): number | null => {
    try { return ps[acharAncora(ps, a)[0]].s; } catch (e) {
      if (e instanceof ErroAncora) { R.erros.push(`${onde}: ${e.message}${e.sugestao ? ` (quis dizer "${e.sugestao}"?)` : ''}`); return null; }
      throw e;
    }
  };
  const TF = (a: Ancora, onde: string): number | null => {
    try { return ps[acharAncora(ps, a)[1]].e; } catch (e) {
      if (e instanceof ErroAncora) { R.erros.push(`${onde}: ${e.message}`); return null; } throw e;
    }
  };

  const ids = Object.keys(h.elenco);
  for (const id of ids) {
    const v = h.elenco[id]; const o = `elenco.${id}`;
    nome('corpo', v.corpo, CORPOS, o); nome('roupa', v.roupa, ROUPAS, o); nome('chapéu', v.chapeu, CHAPEUS, o); nome('cabelo', v.cabelo, CABELOS, o);
  }
  const ehPersonagem = (x: string, onde: string) => { if (!ids.includes(x)) { const s = maisParecido(x, ids); R.erros.push(`${onde}: personagem "${x}" não está no elenco${s ? ` (quis dizer "${s}"?)` : ''}`); return false; } return true; };

  // ── cenas ──
  if (!h.cenas.length) R.erros.push('a história não tem cenas');
  const cenas: CenaPlano[] = [];
  let lugarAtual = h.cenas[0]?.lugar ?? 'campo';
  h.cenas.forEach((c, i) => {
    const onde = `cena ${i + 1} (${textoAncora(c.de)})`;
    const t = T(c.de, onde);
    if (c.lugar) nome('lugar', c.lugar, LUGARES, onde);
    nome('hora', c.hora, HORAS, onde); nome('plano', c.plano, PLANOS, onde);
    for (const f of c.fx ?? []) nome('fx', comAlvo(f)[0], FX, onde);
    const lg = c.lugar ?? lugarAtual; const mudouLugar = i > 0 && lg !== lugarAtual; lugarAtual = lg;
    const foco = c.foco == null ? [] : Array.isArray(c.foco) ? c.foco : [c.foco];
    for (const f of foco) if (!f.includes(':') && f !== 'fogo') ehPersonagem(f, onde);
    cenas.push({
      i, t0: t == null ? 0 : quadro(t), t1: 0, lugar: lg, hora: c.hora ?? '', plano: c.plano ?? '', foco,
      transicao: c.transicao ?? (mudouLugar ? 'dissolve' : 'auto'), fx: c.fx ?? [], dof: c.dof ?? null, ancora: textoAncora(c.de), ...(c.camera ? { camera: c.camera } : {}),
    });
  });
  if (cenas.length) {
    if (cenas[0].t0 > 0.05) R.avisos.push(`a 1ª cena começa em ${cenas[0].t0.toFixed(2)} s: puxada para 0 (buraco no começo)`);
    cenas[0].t0 = 0;
  }
  for (let i = 1; i < cenas.length; i++) if (cenas[i].t0 <= cenas[i - 1].t0) R.erros.push(`cena ${i + 1} (${cenas[i].ancora}) começa antes ou junto da cena ${i} (${cenas[i - 1].ancora}): sobreposição`);
  cenas.forEach((c, i) => { c.t1 = i + 1 < cenas.length ? cenas[i + 1].t0 : fim; if (c.t1 - c.t0 > 7) R.avisos.push(`cena ${i + 1} dura ${(c.t1 - c.t0).toFixed(1)} s (ideal ≤ 5 s; o ritmo cria composições, mas confira)`); });

  // hora automática: arco claro → escuro → claro pela posição na história
  for (const c of cenas) {
    if (!c.hora) {
      const lg = (LUGARES as Record<string, { horaPadrao: string }>)[c.lugar];
      const p = (c.t0 + c.t1) / 2 / fim;
      c.hora = p < 0.5 ? (lg?.horaPadrao ?? 'tarde') : p < 0.62 ? 'por-do-sol' : p < 0.85 ? 'noite' : 'manha';
    }
    if (!c.plano) c.plano = '';
  }

  if (R.erros.length) return { plano: null as unknown as Plano, relatorio: R };

  // ── personagens ──
  const P: Record<string, PlanoPersonagem> = {};
  for (const id of ids) P[id] = { id, visual: { ...h.elenco[id] }, trilha: [], rostos: [], extras: [], poses: [], gestos: [], olhares: [], segura: [], acoes: [], falas: [], presente: [] };

  const pos: Record<string, Record<string, Vec2>> = {};       // pos[lugar][id]
  const presentes = new Set<string>();
  let lugarAnt = '';
  const eventos: EventoPlano[] = [];
  const objetosCena: Plano['objetosCena'] = [];
  let objetosLugar: Plano['objetosCena'] = [];
  const seguem: { reg: Plano['objetosCena'][number]; quem: string; dx: number; dz: number; sobe: number; atraso: number }[] = [];

  const resolveMarca = (lg: string, m0: string, onde: string): Vec2 | null => {
    const L = getLugar(lg);
    // "centro@0.6,-0.3" = a marca deslocada (dx, dz) em metros: agrupa gente com 0,6 m de intervalo em qualquer lugar
    const at = m0.indexOf('@'); let m = m0, off: Vec2 = [0, 0];
    if (at > 0) { m = m0.slice(0, at); const [dx, dz] = m0.slice(at + 1).split(',').map(Number); off = [Number.isFinite(dx) ? dx : 0, Number.isFinite(dz) ? dz : 0]; }
    if (!(m in L.marcas)) { const s = maisParecido(m, Object.keys(L.marcas)); R.erros.push(`${onde}: marca "${m}" não existe em ${lg}${s ? ` (quis dizer "${s}"?)` : ''}`); return null; }
    const b = getMarca(L, m); return off[0] || off[1] ? [b[0] + off[0], b[1] + off[1]] as Vec2 : b;
  };

  h.cenas.forEach((c, i) => {
    const C = cenas[i]; const lg = C.lugar; const onde = `cena ${i + 1} (${C.ancora})`;
    pos[lg] ??= {};
    if (c.isolada && lg === lugarAnt) { presentes.clear(); for (const o of objetosLugar) o.t1 = C.t0; objetosLugar = []; }
    if (lg !== lugarAnt) { presentes.clear(); for (const o of objetosLugar) o.t1 = C.t0; objetosLugar = []; }
    lugarAnt = lg;
    for (const s of c.sai ?? []) presentes.delete(s);
    const andando: Record<string, [Vec2, Vec2, 'anda' | 'corre' | 'desliza']> = {}, nivel: Record<string, number | undefined> = {};
    if (c.isolada) for (const id of Object.keys(c.quem ?? {})) if (id in P) { P[id].poses.push({ t: C.t0, pose: 'parado' }); P[id].olhares.push({ t: C.t0, alvo: 'camera' }); P[id].segura.push({ t: C.t0, objeto: null, mao: 'dir' }); }
    for (const [id, q] of Object.entries(c.quem ?? {})) {
      if (!ehPersonagem(id, onde) || q == null) continue;
      presentes.add(id);
      // duas pessoas na mesma marca: a que chega fica ao lado (1,1 m), nunca uma dentro da outra
      const livre = (m: Vec2): Vec2 => {
        for (let k = 0; k < 6; k++) {
          const c: Vec2 = [m[0] + (k === 0 ? 0 : (k % 2 ? 1 : -1) * 1.1 * Math.ceil(k / 2)), m[1]];
          if (![...presentes].some(o => o !== id && pos[lg][o] && Math.hypot(pos[lg][o][0] - c[0], pos[lg][o][1] - c[1]) < 0.95)) return c;
        }
        return m;
      };
      if (typeof q === 'object' && 'x' in q) { pos[lg][id] = [q.x, q.z]; nivel[id] = q.nivel; if (q.ate) andando[id] = [[q.x, q.z], q.ate, q.modo ?? 'anda']; }
      else if (typeof q === 'string') { const m = resolveMarca(lg, q, onde); if (m) pos[lg][id] = livre(m); }
      else { const a = resolveMarca(lg, q[0], onde), b = resolveMarca(lg, q[1], onde); if (a && b) { const b2 = livre(b); andando[id] = [a, b2, q[2] === 'corre' ? 'corre' : 'anda']; pos[lg][id] = a; } }
    }
    for (const id of presentes) {
      if (!pos[lg][id]) { const L = getLugar(lg); pos[lg][id] = getMarca(L, L.centro); R.avisos.push(`${onde}: ${id} sem marca em ${lg}: posto no centro`); }
      P[id].presente.push({ t0: C.t0, t1: C.t1 });
      const w = andando[id];
      if (w) {
        if (w[2] === 'desliza') P[id].trilha.push({ t0: C.t0, t1: C.t1, lugar: lg, de: w[0], para: w[1], modo: 'desliza', suave: [false, false] });
        const n0 = P[id].trilha.length, tw = w[2] === 'desliza' ? C.t1 - C.t0 : caminhada(P[id].trilha, getLugar(lg), lg, C.t0, C.t1, w[0], w[1], w[2]);
        if (C.t0 + tw < C.t1) P[id].trilha.push({ t0: C.t0 + tw, t1: C.t1, lugar: lg, de: w[1], para: w[1], modo: 'parado' });
        pos[lg][id] = w[1]; if (nivel[id] != null) for (const s of P[id].trilha.slice(w[2] === 'desliza' ? n0 - 1 : n0)) s.nivel = nivel[id];
      } else P[id].trilha.push({ t0: C.t0, t1: C.t1, lugar: lg, de: pos[lg][id], para: pos[lg][id], modo: 'parado', ...(nivel[id] != null ? { nivel: nivel[id] } : {}) });
    }
    for (const [id, v] of Object.entries(c.rosto ?? {})) if (ehPersonagem(id, onde) && nome('expressão', v, EXPRESSOES, onde)) P[id].rostos.push({ t: C.t0, expressao: v!, fixo: true });  // troca no quadro do corte, nunca antes (senão aparece na cena anterior)
    for (const [id, v] of Object.entries(c.ja ?? {})) if (ehPersonagem(id, onde) && nome('ação', v, ACOES, onde)) P[id].acoes.push({ t: C.t0 - 2, acao: v!, ini: C.t0 });
    for (const [id, v] of Object.entries(c.pose ?? {})) if (ehPersonagem(id, onde) && nome('pose', v, POSES, onde)) P[id].poses.push({ t: C.t0, pose: v! });
    for (const [id, v] of Object.entries(c.olha ?? {})) if (ehPersonagem(id, onde)) P[id].olhares.push({ t: C.t0, alvo: v! });
    for (const [id, v] of Object.entries(c.segura ?? {})) if (ehPersonagem(id, onde) && (v === null || nome('objeto', v, OBJETOS, onde))) P[id].segura.push({ t: C.t0, objeto: v ?? null, mao: 'dir', aceso: v ? !!getObjeto(v).luz : false });
    for (const x of c.tira ?? []) { const o = objetosLugar.find(y => y.id === x); if (o) { o.t1 = C.t0; objetosLugar = objetosLugar.filter(y => y !== o); } else R.erros.push(`${onde}: tira "${x}" não está na cena`); }
    for (const [oid, o] of Object.entries(c.objetos ?? {})) {
      if (!nome('objeto', o.tipo, OBJETOS, onde)) continue;
      const m = o.em === 'origem' ? [0, 0] as Vec2 : resolveMarca(lg, o.em, onde); if (!m) continue;
      const L = getLugar(lg);
      const reg = { id: oid, tipo: o.tipo, lugar: lg, pos: noChao(L, [m[0] + (o.desloca?.[0] ?? 0), m[1] + (o.desloca?.[1] ?? 0)], o.alto ?? o.sobe ?? 0), giro: o.giro ?? 0, ...(o.alto ? { alto: o.alto } : {}), escala: o.escala ?? 1, ...(o.forca ? { forca: o.forca } : {}), ...(o.liga ? { liga: o.liga, folga: o.folga } : {}), marca: m, t0: C.t0, t1: fim };
      if (o.nivel != null) reg.pos[1] = o.nivel;
      objetosCena.push(reg); objetosLugar.push(reg);
      if (o.com && ehPersonagem(o.com, onde)) seguem.push({ reg, quem: o.com, dx: o.desloca?.[0] ?? 0, dz: o.desloca?.[1] ?? 0, sobe: o.alto ?? o.sobe ?? 0, atraso: o.atraso ?? 0 });
    }
    if (C.transicao === 'dissolve' || (i > 0 && cenas[i - 1].lugar !== lg)) eventos.push({ t: C.t0, tipo: 'flash', valor: 'troca-lugar', forca: 0.35 });
  });
  if (R.erros.length) return { plano: null as unknown as Plano, relatorio: R };

  const cenaEm = (t: number) => cenas.find(c => t >= c.t0 && t < c.t1) ?? cenas[cenas.length - 1];

  // ── falas ──
  for (const [k, f] of (h.falas ?? []).entries()) {
    const onde = `fala ${k + 1}`;
    if (!ehPersonagem(f.quem, onde)) continue;
    const a = T(f.de, onde), b = TF(f.ate, onde);
    if (a != null && b != null) { if (b < a) R.erros.push(`${onde}: termina antes de começar`); else P[f.quem].falas.push({ t0: a, t1: b }); }
  }
  // aspas no roteiro sem fala atribuída
  let dentro = false, ini = -1;
  ps.forEach((p, idx) => {
    const abre = /^["“]/.test(p.w), fecha = /["”][.,!?]*$/.test(p.w);
    if (abre && !dentro) { dentro = true; ini = idx; }
    if (dentro && (fecha && (idx > ini || /^["“].*["”]/.test(p.w)))) {
      dentro = false;
      const coberta = Object.values(P).some(pp => pp.falas.some(f => f.t0 <= ps[ini].s + 0.01 && f.t1 >= p.e - 0.01));
      if (!coberta) R.avisos.push(`a fala entre aspas "${ps.slice(ini, idx + 1).map(x => x.w).join(' ')}" não tem personagem (falas: [{ de, ate, quem }])`);
    }
  });

  // ── batidas ──
  const fogosDefs: DefFogo[] = [];
  const ignicoesTocha: { id: string; quem: string; t: number }[] = [];
  for (const [k, b] of (h.batidas ?? []).entries()) {
    const onde = `batida ${k + 1} (${textoAncora(b.em)})`;
    const t = T(b.em, onde); if (t == null) continue;
    const C = cenaEm(t);
    for (const [id, v] of Object.entries(b.rosto ?? {})) if (ehPersonagem(id, onde) && nome('expressão', v, EXPRESSOES, onde)) P[id].rostos.push({ t, expressao: v!, fixo: /^chamuscado/.test(v!) });
    for (const [id, v] of Object.entries(b.pose ?? {})) if (ehPersonagem(id, onde) && nome('pose', v, POSES, onde)) P[id].poses.push({ t, pose: v! });
    for (const [id, v] of Object.entries(b.extra ?? {})) if (ehPersonagem(id, onde) && nome('extra', v, EXTRAS, onde)) P[id].extras.push({ t, t1: Math.min(C.t1, t + 2.2), extra: v! });
    for (const [id, v] of Object.entries(b.olha ?? {})) if (ehPersonagem(id, onde)) P[id].olhares.push({ t, alvo: v! });
    for (const [id, v] of Object.entries(b.segura ?? {})) if (ehPersonagem(id, onde) && (v === null || nome('objeto', v, OBJETOS, onde))) P[id].segura.push({ t, objeto: v ?? null, mao: 'dir', aceso: v ? !!getObjeto(v).luz : false });
    for (const [id, v] of Object.entries(b.gesto ?? {})) {
      if (!ehPersonagem(id, onde)) continue; const [g, alvo] = comAlvo(v!);
      if (nome('gesto', g, GESTOS, onde)) P[id].gestos.push({ t, gesto: g, alvo });
    }
    for (const [id, v] of Object.entries(b.acao ?? {})) {
      if (!ehPersonagem(id, onde)) continue; const [a, alvo] = comAlvo(v!);
      if (!nome('ação', a, ACOES, onde)) continue;
      const pp = P[id];
      if (a === 'anda' || a === 'corre' || a === 'salta') {
        const m = alvo ? resolveMarca(C.lugar, alvo, onde) : null; if (!m) { if (!alvo) R.erros.push(`${onde}: "${a}" precisa de marca ("${a}:<marca>")`); continue; }
        // corta o trecho atual e insere a caminhada
        const atual = posicaoNaTrilha(pp, t);
        const fimCena = C.t1;
        // cenas seguintes: só quem continuaria no lugar antigo passa a ficar na marca nova (marca explícita depois continua valendo)
        const antiga = pp.trilha.filter(s => s.t0 < fimCena && s.lugar === C.lugar).at(-1)?.para ?? atual; let segue = true;
        pp.trilha = pp.trilha.flatMap(s => {
          if (s.t1 <= t || s.lugar !== C.lugar) return [s];
          if (s.t0 >= fimCena) {
            if (segue && Math.hypot(s.de[0] - antiga[0], s.de[1] - antiga[1]) > 0.05) segue = false;
            if (!segue) return [s];
            if (s.modo !== 'parado') { segue = false; return [{ ...s, de: m }]; }
            return [{ ...s, de: m, para: m }];
          }
          const out = [] as typeof pp.trilha;
          if (s.t0 < t) out.push({ ...s, t1: t, para: s.modo === 'parado' ? s.de : atual });
          return out;
        });
        let tw: number;
        if (a === 'salta') {   // arco direto, sem desviar de nada: passa por cima da borda
          tw = Math.min(fimCena - t, 0.42 + 0.1 * Math.hypot(m[0] - atual[0], m[1] - atual[1]));
          pp.trilha.push({ t0: t, t1: t + tw, lugar: C.lugar, de: atual, para: m, modo: 'salta', suave: [false, false] });
        } else tw = caminhada(pp.trilha, getLugar(C.lugar), C.lugar, t, fimCena, atual, m, a);
        if (t + tw < fimCena) pp.trilha.push({ t0: t + tw, t1: fimCena, lugar: C.lugar, de: m, para: m, modo: 'parado' });
        pp.trilha.sort((x, y) => x.t0 - y.t0);
        continue;
      }
      let alvoPos: Vec3 | undefined;
      if (alvo) {
        const L = getLugar(C.lugar);
        if (alvo in L.marcas) alvoPos = noChao(L, L.marcas[alvo]);
        else if (ids.includes(alvo)) { const q = posicaoNaTrilha(P[alvo], t); alvoPos = noChao(L, q); }
        else if (!L.combustiveis.some(cb => cb.nome === alvo) && !objetosCena.some(o => o.id === alvo))
          R.avisos.push(`${onde}: alvo "${alvo}" não é marca, personagem, combustível nem objeto de ${C.lugar}`);
      }
      pp.acoes.push({ t, acao: a, alvo, alvoPos });
      if (a === 'encosta-tocha') ignicoesTocha.push({ id: `tocha-${id}-${k}`, quem: id, t });
      if (ACAO_SOM[a] && !b.som) eventos.push({ t, tipo: 'som', valor: ACAO_SOM[a], ancora: textoAncora(b.em) });
      // ferramenta precisa de material: cavar/martelar sem alvo parece "cavar o nada" (Canary, 7 s). Cada golpe solta poeira
      // no ponto de contato, a ~0,8 m de quem bate, na direção do alvo.
      if (GOLPES[a]) {
        if (!alvo) R.erros.push(`${onde}: "${a}" precisa de alvo com material ("${a}:<marca>", ex.: pedras, monte, trigo, carroca): sem alvo parece que bate no nada`);
        const L = getLugar(C.lugar); const q = posicaoNaTrilha(pp, t); const eu = noChao(L, q);
        const dir = alvoPos ? v3.norm(v3.sub([alvoPos[0], eu[1], alvoPos[2]], eu)) : [0, 0, 1] as Vec3;
        const ponto = noChao(L, [eu[0] + dir[0] * (a === 'cava' ? 1.2 : 0.8), eu[2] + dir[2] * (a === 'cava' ? 1.2 : 0.8)], 0.1);
        for (const dt of GOLPES[a].tempos) eventos.push({ t: t + dt, tipo: 'fx', valor: GOLPES[a].fx, pos: ponto, ancora: textoAncora(b.em) });
      }
    }
    for (const [oid, mv0] of Object.entries(b.move ?? {})) for (const mv of Array.isArray(mv0) ? mv0 : [mv0]) {
      const reg = [...objetosCena].reverse().find(o => o.id === oid && o.lugar === C.lugar && o.t0 <= t);
      const m = mv.para === 'origem' ? [0, 0] as Vec2 : mv.para ? resolveMarca(C.lugar, mv.para, onde) : reg?.marca;
      if (!reg || !m) { R.erros.push(`${onde}: move "${oid}" precisa de objeto da cena e marca válida`); continue; }
      const L = getLugar(C.lugar); const dur = mv.dur ?? 0.8;
      const ult = reg.mov?.length ? reg.mov[reg.mov.length - 1] : null;
      const de = ult ? ult.para : reg.pos;
      const para = noChao(L, [m[0] + (mv.desloca?.[0] ?? 0), m[1] + (mv.desloca?.[1] ?? 0)], mv.sobe ?? 0); if (mv.nivel != null) para[1] = mv.nivel;
      (reg.mov ??= []).push({ t0: t + (mv.espera ?? 0), t1: t + (mv.espera ?? 0) + dur, de, para, arco: mv.arco ?? 0.6 });
    }
    if (b.balanca) {
      const reg = [...objetosCena].reverse().find(o => o.id === b.balanca && o.lugar === C.lugar && o.t0 <= t);
      if (reg) (reg.balanca ??= []).push(t); else R.erros.push(`${onde}: balanca "${b.balanca}" não é objeto da cena`);
    }
    for (const [oid, v] of Object.entries(b.vira ?? {})) {
      const reg = [...objetosCena].reverse().find(o => o.id === oid && o.lugar === C.lugar && o.t0 <= t);
      if (!reg) { R.erros.push(`${onde}: vira "${oid}" precisa de objeto da cena`); continue; }
      for (const [tipo, atraso] of typeof v === 'string' ? [[v, 0] as const] : v) if (nome('objeto', tipo, OBJETOS, onde)) (reg.vira ??= []).push({ t: t + atraso, tipo });
    }
    const fxs = b.fx == null ? [] : Array.isArray(b.fx) ? b.fx : [b.fx];
    for (const f of fxs) {
      const [fx, alvo] = comAlvo(f); if (!nome('efeito pontual', fx, PONTUAIS, onde)) continue;
      const L = getLugar(C.lugar); let p: Vec3 | undefined;
      const alvoFinal = alvo ?? C.foco.find(x => ids.includes(x));
      if (alvoFinal && ids.includes(alvoFinal)) { p = noChao(L, posicaoNaTrilha(P[alvoFinal], t), 1.0); const nv = P[alvoFinal].trilha.find(s => t >= s.t0 && t < s.t1)?.nivel; if (nv != null) p[1] = nv + 1; }
      else if (alvoFinal && objetosCena.some(o => o.id === alvoFinal && o.lugar === C.lugar && o.t0 <= t)) { const o = [...objetosCena].reverse().find(x => x.id === alvoFinal && x.lugar === C.lugar && x.t0 <= t)!; const q = posObjeto(o, t + 0.05); p = [q[0], q[1] + 0.3, q[2]]; }
      else if (alvoFinal && alvoFinal in L.marcas) p = noChao(L, L.marcas[alvoFinal], 0.3);
      else p = noChao(L, L.marcas[L.centro], 0.5);
      eventos.push({ t, tipo: 'fx', valor: fx, pos: p, ancora: textoAncora(b.em), ...(b.fxEscala ? { forca: b.fxEscala } : {}) });
    }
    if (b.flash) eventos.push({ t, tipo: 'flash', valor: 'impacto', forca: 0.55, ancora: textoAncora(b.em) });
    if (b.tremida) eventos.push({ t, tipo: 'tremida', valor: 'impacto', forca: b.tremida, ancora: textoAncora(b.em) });
    for (const s of b.som == null ? [] : Array.isArray(b.som) ? b.som : [b.som]) if (nome('som', s, SONS, onde)) eventos.push({ t, tipo: 'som', valor: s, ancora: textoAncora(b.em) });
    if (b.evento) eventos.push({ t, tipo: 'evento', valor: b.evento, ancora: textoAncora(b.em) });
  }
  // cena isolada: ação que persiste (sentado, caído) não atravessa o corte
  h.cenas.forEach((c, i) => { if (c.isolada) for (const p of Object.values(P)) for (const a of p.acoes) if ((a.ini ?? a.t) < cenas[i].t0 - 0.02 && a.fim == null) a.fim = cenas[i].t0; });
  // água na cabeça apaga o cabelo em chamas no instante em que o jato encosta; sobra fumaça
  for (const p of Object.values(P)) for (const g of p.gestos.filter(g => g.gesto === 'derrama')) {
    const toca = g.t + ATRASO_AGUA;
    for (const x of p.extras.filter(x => x.extra === 'cabelo-fogo' && x.t < toca && x.t1 > toca)) {
      p.extras.push({ t: toca, t1: Math.max(x.t1, toca + 1.4), extra: 'fumaca' }); x.t1 = toca;
    }
  }
  // objeto que acompanha alguém (com): amostra a caminhada dele a 15 Hz e vira trechos de movimento
  for (const s of seguem) {
    if (s.reg.mov?.length) continue;   // a história já move este objeto
    const L = getLugar(s.reg.lugar); const PASSO = 1 / 15;
    const em = (t: number) => { const c = cenaEm(t); const tt = Math.max(c.t0, t - s.atraso); const q = posicaoNaTrilha(P[s.quem], tt); return noChao(L, [q[0] + s.dx, q[1] + s.dz], s.sobe); };
    const mov: NonNullable<typeof s.reg.mov> = []; let de = em(s.reg.t0 + 1e-3); s.reg.pos = de;
    for (let t = s.reg.t0; t < s.reg.t1; t += PASSO) {
      if (!P[s.quem].presente.some(p => t >= p.t0 && t < p.t1)) continue;
      const para = em(t + PASSO); if (v3.dist(de, para) > 1e-4) mov.push({ t0: t, t1: v3.dist(de, para) > 2 ? t + 1e-3 : t + PASSO, de, para, arco: 0 }); de = para;
    }
    if (mov.length) s.reg.mov = mov;
  }
  const tela = h.interface ? compilarInterface(h.interface, P, objetosCena, T, fim, R.erros) : undefined;
  if (h.musica) for (const m of h.musica) nome('clima de música', m, CLIMAS, 'musica');
  if (R.erros.length) return { plano: null as unknown as Plano, relatorio: R };

  // ── reações automáticas: expressão muda a cada frase para quem está em cena ──
  const familias: Record<string, string[]> = {};
  for (const [n, e] of Object.entries(EXPRESSOES as Record<string, { familia: string }>)) (familias[e.familia] ??= []).push(n);
  for (const pp of Object.values(P)) {
    pp.rostos.sort((a, b) => a.t - b.t);
    const explicitos = [...pp.rostos];
    for (const f of tempos.frases) {
      const t = f.s; if (!pp.presente.some(p => t >= p.t0 && t < p.t1)) continue;
      if (explicitos.some(r => r.t >= f.s - 0.05 && r.t < f.e)) continue;
      if (h.cenas[[...cenas].reverse().find(c => c.t0 <= t + 0.35)?.i ?? 0]?.rostoFixo) continue;
      const atual = [...explicitos].reverse().find(r => r.t <= t)?.expressao ?? 'neutro';
      const fam = familias[(EXPRESSOES as Record<string, { familia: string }>)[atual]?.familia ?? 'calmo'] ?? [atual];
      const opc = fam.filter(x => x !== atual); if (!opc.length) continue;
      const escolha = opc[hashStr(pp.id + ':' + f.i) % opc.length];
      // falando: troca na 1ª palavra; escutando: reage uns 0,3 s depois do começo da frase
      const fala = pp.falas.some(fl => fl.t0 <= t + 0.05 && fl.t1 > t);
      pp.rostos.push({ t: fala ? t : Math.min(f.e - 0.1, t + 0.3), expressao: escolha, auto: true });
      // volta para a expressão "de base" (a explícita) na frase seguinte, se ninguém mudar
    }
    pp.rostos.sort((a, b) => a.t - b.t);
    for (const k of ['poses', 'gestos', 'olhares', 'segura', 'acoes', 'extras', 'falas'] as const) (pp[k] as { t?: number; t0?: number }[]).sort((a, b) => (a.t ?? a.t0!) - (b.t ?? b.t0!));
    { const fg = pp.extras.filter(x => x.extra === 'cabelo-fogo'); for (let i = 1; i < fg.length; i++) if (fg[i].t - fg[i - 1].t1 < 0.1 && fg[i].t >= fg[i - 1].t1) fg[i - 1].t1 = fg[i].t; }  // fogo contínuo através de um corte
  }

  // ── plano parcial ──
  const plano: Plano = {
    versao: 1, titulo: h.titulo, fps: FPS, largura: LARGURA, altura: ALTURA, duracao: fim, quadros: Math.round(fim * FPS),
    tempos, personagens: P, cenas, eventos, objetosCena, fogo: null, tomadas: [],
    luz: cenas.map(c => ({ t: c.t0, hora: c.hora })), legenda: h.legenda ?? true, ...(tela ? { interface: tela } : {}),
    musica: h.musica ?? ['aventura', 'misterio', 'triunfo'],
    ritmo: { composicaoS: h.ritmo?.composicaoS ?? 1.1, creepMin: h.ritmo?.creepMin ?? 0.0015, creepMax: h.ritmo?.creepMax ?? 0.0035,
      rostoMax: h.ritmo?.rostoMax ?? 0.35, rostoClose: h.ritmo?.rostoClose ?? 0.27, crashIntervaloS: h.ritmo?.crashIntervaloS ?? 10 },
  };

  // câmera provisória (para achar a ponta da tocha), depois fogo, depois câmera final
  plano.tomadas = planejarTomadas(plano);

  // ── fogo ──
  const entradas = h.fogos ?? {};
  for (const [fid, f] of Object.entries(entradas)) {
    const onde = `fogo ${fid}`;
    let def: DefFogo | null = null;
    if ('tocha' in f.nasce) {
      const ig = ignicoesTocha.find(x => x.quem === (f.nasce as { tocha: string }).tocha);
      if (!ig) { R.erros.push(`${onde}: nasce na tocha de ${f.nasce.tocha}, mas não há batida com acao "encosta-tocha" para ele`); continue; }
      ignicoesTocha.splice(ignicoesTocha.indexOf(ig), 1);
      def = defTocha(plano, ig.quem, ig.t, fid);
    } else {
      const t0b = f.nasce.em ? T(f.nasce.em, onde) : 0; if (t0b == null) continue;
      const t0 = t0b - (f.nasce.antes ?? 0); const lg = cenaEm(t0b).lugar; const m = resolveMarca(lg, f.nasce.marca, onde); if (!m) continue;
      def = { id: fid, origem: { marca: f.nasce.marca, pos: noChao(getLugar(lg), m) }, t0, velocidade: 0.6, vento: [0, 0], escala: 1 };
    }
    if (!def) continue;
    if (f.vento) def.vento = f.vento; if (f.velocidade) def.velocidade = f.velocidade; if (f.escala) def.escala = f.escala; if (f.faixa) def.faixa = f.faixa;
    if (f.apaga) { const t = T(f.apaga, onde); if (t != null) def.apaga = t; }
    if (f.chega) { const t = T(f.chega.em, onde); const lg = cenaEm(t ?? 0).lugar; const m = resolveMarca(lg, f.chega.marca, onde); if (t != null && m) def.chega = { pos: m, t, ...(f.chega.corre ? { corre: f.chega.corre } : {}) }; }
    fogosDefs.push(def);
  }
  for (const ig of ignicoesTocha) fogosDefs.push(defTocha(plano, ig.quem, ig.t, ig.id));
  // fumaça precisa de fonte visível: fogo no plano, ou marca que queima (lareira, chaminé, forno, fogueira).
  // Coluna de fumaça "saindo do nada" não convence (Canary: fumaça na boca da mina para mostrar um gás invisível).
  for (const c of cenas) for (const f of c.fx) {
    const [fx, alvo] = comAlvo(f); if (fx !== 'fumaca') continue;
    const temFonte = fogosDefs.length > 0 || /lareira|chamin|forno|fogueira|fogo/.test(alvo ?? '')
      || objetosCena.some(o => o.lugar === c.lugar && o.t0 < c.t1 && o.t1 > c.t0 && ['trem', 'lareira'].includes(o.tipo)); // locomotiva tem chaminé
    if (!temFonte) R.erros.push(`cena ${c.i + 1}: "fumaca${alvo ? ':' + alvo : ''}" sem fonte: fumaça só sai de fogo, lareira, chaminé ou forno. Coisa invisível (gás) não se desenha: mostre o efeito nas pessoas/bichos`);
  }
  for (const c of cenas) for (const f of c.fx) {
    const [fx, alvo] = comAlvo(f);
    if (fx !== 'incendio' || !alvo || alvo in entradas) continue;
    if (fogosDefs.some(d => d.id === alvo)) continue;
    const m = resolveMarca(c.lugar, alvo, `cena ${c.i + 1}`); if (!m) continue;
    fogosDefs.push({ id: alvo, origem: { marca: alvo, pos: noChao(getLugar(c.lugar), m) }, t0: Math.max(0, c.t0 - 20), velocidade: 1.2, vento: [0, 0], escala: 3 });
  }
  if (R.erros.length) return { plano: null as unknown as Plano, relatorio: R };
  if (fogosDefs.length && !opcoes.semFogo) {
    const lg = cenas.find(c => c.fx.some(f => f.startsWith('incendio')))?.lugar ?? cenaEm(fogosDefs[0].t0).lugar;
    plano.fogo = simularFogo(getLugar(lg), fogosDefs, fim);
    for (const d of fogosDefs) if (plano.fogo.defs.find(x => x.id === d.id)?.origem.pos == null) R.avisos.push(`fogo ${d.id}: sem combustível na origem`);
  }
  plano.tomadas = planejarTomadas(plano);
  for (const tm of plano.tomadas) for (const a of tm.avisos) R.avisos.push(`câmera cena ${tm.cena + 1}: ${a}`);
  flashesAutomaticos(plano);
  plano.eventos.sort((a, b) => a.t - b.t);
  return { plano, relatorio: R };
}

/** flashes com moderação: ~1 a cada 8 s no total (os da história contam), nunca dois a menos de 3 s.
 *  Os pedidos pela história (impacto/troca de lugar) ficam; automáticos só em cortes/chicotes e batidas fortes. */
export const FLASH = { porSegundo: 1 / 8, intervaloMin: 3, forcaAuto: 0.22 };
function flashesAutomaticos(plano: Plano) {
  const alvo = Math.max(1, Math.round(plano.duracao * FLASH.porSegundo));
  const perto = (t: number, d: number) => plano.eventos.some(e => e.tipo === 'flash' && Math.abs(e.t - t) < d);
  // pedidos da história muito colados: fica o primeiro
  const pedidos = plano.eventos.filter(e => e.tipo === 'flash').sort((a, b) => a.t - b.t);
  let ult = -Infinity;
  for (const e of pedidos) { if (e.t - ult < FLASH.intervaloMin * 0.66) plano.eventos.splice(plano.eventos.indexOf(e), 1); else ult = e.t; }
  const cand: { t: number; peso: number }[] = [];
  for (const tm of plano.tomadas) if (tm.cena > 0 && (tm.transicao === 'corte' || tm.transicao === 'chicote')) cand.push({ t: plano.cenas[tm.cena].t0, peso: 3 });
  for (const e of plano.eventos) if (e.tipo === 'tremida' || e.tipo === 'fx') cand.push({ t: e.t, peso: 2.5 });
  cand.sort((a, b) => b.peso - a.peso || a.t - b.t);
  let n = plano.eventos.filter(e => e.tipo === 'flash').length;
  for (const c of cand) { if (n >= alvo) break; if (perto(c.t, FLASH.intervaloMin)) continue; plano.eventos.push({ t: c.t, tipo: 'flash', valor: 'auto', forca: FLASH.forcaAuto }); n++; }
}

/** fogo que nasce na ponta da tocha de `quem` no instante t (posição real da ponta naquele quadro) */
function defTocha(plano: Plano, quem: string, t: number, id: string): DefFogo {
  const pp = plano.personagens[quem];
  // estado do personagem no quadro do contato (a ação encosta a ponta no chão/combustível)
  const tc = t + 0.12; // o contato acontece logo depois da palavra (antecipação termina antes)
  const ep = animarPersonagem(plano, pp, tc, null);
  const segurando = ep.segura;
  let ponta: Vec3 = ep.pos;
  if (segurando) {
    const mao = ep.maos[segurando.mao];
    const o = getObjeto(segurando.objeto);
    const comp = (o.ponta?.[1] ?? 0.7) - (o.pega?.[1] ?? 0.2);
    ponta = v3.add(mao.pos, v3.mul(mao.eixo, comp));
  }
  return { id, origem: { pos: ponta }, t0: tc, velocidade: 0.5, vento: [0, 0], escala: 1 };
}
