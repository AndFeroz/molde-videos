// Caminhos e carregamento de projeto (Node).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Plano, Tempos } from '../src/motor/nucleo/tipos';
import type { HistoriaQualquer } from '../src/motor/historia';
import { compilar, type Relatorio } from '../src/motor/nucleo/compilar';

export const MOLDE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VIDEO = path.resolve(MOLDE, '..');
export const PROJETOS = path.join(VIDEO, 'projects');
export const PY = process.platform === 'win32' ? path.join(VIDEO, '.voz', 'venv', 'Scripts', 'python.exe') : (process.env.MOLDE_PY || 'python3');
export const TMP = process.platform === 'win32' ? 'D:/remotion-tmp' : (process.env.MOLDE_TMP || '/tmp/remotion-tmp');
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
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
export async function compilarProjeto(dir: string): Promise<{ plano: Plano | null; relatorio: Relatorio }> {
  const h = await carregarHistoria(dir); const tempos = carregarTempos(dir);
  const { plano, relatorio } = compilar(h, tempos);
  if (plano) fs.writeFileSync(path.join(relDir(dir), 'plano.json'), JSON.stringify(plano));
  return { plano: relatorio.erros.length ? null : plano, relatorio };
}
export const ms = (t0: number) => `${((Date.now() - t0) / 1000).toFixed(1)} s`;
export function log(dir: string, nome: string, texto: string) { fs.appendFileSync(path.join(relDir(dir), nome), texto + '\n'); }
