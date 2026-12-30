// Caminhos e carregamento de projeto (Node).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Plano, Tempos } from '../src/motor/nucleo/tipos';
import type { HistoriaQualquer } from '../src/motor/historia';
import { normalizar } from '../src/motor/nucleo/palavras';
import { compilar, type Relatorio } from '../src/motor/nucleo/compilar';

export const MOLDE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VIDEO = path.resolve(MOLDE, '..');
export const PROJETOS = path.join(VIDEO, 'projects');
export const PY = process.env.MOLDE_PY || (process.platform === 'win32' ? path.join(VIDEO, '.voz', 'venv', 'Scripts', 'python.exe') : 'python3');
export const TMP = process.env.MOLDE_TMP || (process.platform === 'win32' ? 'D:/remotion-tmp' : '/tmp/remotion-tmp');
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = TMP; process.env.TMP = TMP;

export const dirProjeto = (nome: string) => {
  const d = path.isAbsolute(nome) ? nome : path.join(PROJETOS, nome);
  if (!fs.existsSync(d)) throw new Error(`projeto não existe: ${d} (use: npm run novo ${nome})`);
  return d;
};
export const relDir = (d: string) => { const r = path.join(d, 'relatorios'); fs.mkdirSync(r, { recursive: true }); return r; };

export async function carregarHistoria(dir: string): Promise<HistoriaQualquer> {
  const f = path.join(dir, 'historia.ts');
  const m = await import(pathToFileURL(f).href + `?v=${fs.statSync(f).mtimeMs}`);
  return m.default as HistoriaQualquer;
}
export function carregarTempos(dir: string): Tempos {
  const f = path.join(dir, 'tempos.json');
  if (!fs.existsSync(f)) throw new Error(`falta tempos.json: rode "npm run voz ${path.basename(dir)}" antes`);
  const real = JSON.parse(fs.readFileSync(f, 'utf8')) as Tempos;
  const base = path.join(dir, 'tempos-base.json');
  if (!fs.existsSync(base)) return real;
  return temposDublados(JSON.parse(fs.readFileSync(base, 'utf8')), real, fs.readFileSync(path.join(dir, 'roteiro-base.txt'), 'utf8'), fs.readFileSync(path.join(dir, 'roteiro.txt'), 'utf8'));
}

/** pedaços de um roteiro: linha → trechos separados por pontuação, com o nº de palavras de cada um */
const pedacos = (rot: string) => rot.split('\n').map(l => l.trim()).filter(Boolean).map(l =>
  l.split(/(?<=[,.!?;:]["”']?)\s+/).map(t => t.split(/\s+/).filter(w => normalizar(w)).length).filter(n => n > 0));
/** Dublagem: as âncoras continuam sendo as palavras da história original, nos tempos da voz nova.
 *  Linha i do original ↔ linha i da tradução; se a linha tem o mesmo nº de vírgulas/pontos nos dois, casa trecho a trecho. */
export function temposDublados(base: Tempos, real: Tempos, rotBase: string, rotReal: string): Tempos {
  const A = pedacos(rotBase), B = pedacos(rotReal);
  if (A.length !== B.length) throw new Error(`dublagem: o original tem ${A.length} linhas e a tradução ${B.length} (precisa ser linha por linha)`);
  const soma = (x: number[][]) => x.flat().reduce((s, n) => s + n, 0);
  if (soma(A) !== base.palavras.length || soma(B) !== real.palavras.length) throw new Error('dublagem: roteiro e tempos não batem; rode a voz de novo');
  const nos: [number, number][] = []; let ia = 0, ib = 0;
  A.forEach((la, k) => {
    const lb = B[k]; const igual = la.length === lb.length;
    const pa = igual ? la : [la.reduce((s, n) => s + n, 0)], pb = igual ? lb : [lb.reduce((s, n) => s + n, 0)];
    pa.forEach((n, j) => {
      nos.push([base.palavras[ia].s, real.palavras[ib].s], [base.palavras[ia + n - 1].e, real.palavras[ib + pb[j] - 1].e]);
      ia += n; ib += pb[j];
    });
  });
  const f = (t: number) => {
    let i = 0; while (i < nos.length - 2 && nos[i + 1][0] <= t) i++;
    const [a0, b0] = nos[i], [a1, b1] = nos[i + 1]; const k = a1 > a0 ? (t - a0) / (a1 - a0) : 0;
    return b0 + (b1 - b0) * Math.min(1, Math.max(0, k));
  };
  const palavras = base.palavras.map(p => ({ ...p, s: f(p.s), e: f(p.e) }));
  for (let i = 0; i < palavras.length; i++) { // ordem estrita, senão a âncora perde a vez
    if (i && palavras[i].s <= palavras[i - 1].s) palavras[i].s = palavras[i - 1].s + 0.01;
    if (palavras[i].e <= palavras[i].s) palavras[i].e = palavras[i].s + 0.04;
  }
  return { palavras, frases: base.frases.map(q => ({ ...q, s: palavras[q.palavras[0]].s, e: palavras[q.palavras[1]].e })), duracao: real.duracao, amp: real.amp, legenda: real.palavras };
}
export async function compilarProjeto(dir: string): Promise<{ plano: Plano | null; relatorio: Relatorio }> {
  const h = await carregarHistoria(dir); const tempos = carregarTempos(dir);
  const { plano, relatorio } = compilar(h, tempos);
  if (plano) fs.writeFileSync(path.join(relDir(dir), 'plano.json'), JSON.stringify(plano));
  return { plano: relatorio.erros.length ? null : plano, relatorio };
}
export const ms = (t0: number) => `${((Date.now() - t0) / 1000).toFixed(1)} s`;
export function log(dir: string, nome: string, texto: string) { fs.appendFileSync(path.join(relDir(dir), nome), texto + '\n'); }
