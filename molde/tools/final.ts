// final: quadros na GPU (JPG) → detector de faixas → re-render só dos quadros quebrados → som → junção → checagem.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { renderFrames } from '@remotion/renderer';
import crypto from 'node:crypto';
import type { Plano } from '../src/motor/nucleo/tipos';
import { estado } from '../src/motor/nucleo/estado';
import { MOLDE, PY, TMP, VIDEO, ms } from './comum';
import { BEXE, CHROMIUM, fecharNavegador, fecharSeguro, obterBundle, publicarPlano } from './render';
import { openBrowser, selectComposition } from '@remotion/renderer';

export const CONFIG = path.join(MOLDE, 'config.json');
export const config = (): { concorrencia: number; crf: number } => ({ concorrencia: 1, crf: 17, ...(fs.existsSync(CONFIG) ? JSON.parse(fs.readFileSync(CONFIG, 'utf8')) : {}) });

function py(args: string[]) {
  const r = spawnSync(PY, args, { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout).split('\n').slice(-6).join('\n'));
  return r.stdout.trim().split('\n').pop()!;
}
function ff(args: string[]) {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr.split('\n').slice(-4).join(' '));
}

/** renderiza quadros (JPG) de uma faixa; devolve a pasta */
export async function renderQuadros(plano: Plano, nome: string, dir: string, o: { concorrencia: number; faixa?: [number, number]; escala?: number; quadros?: number[]; progresso?: (s: string) => void }) {
  const serveUrl = await obterBundle();
  const planoUrl = publicarPlano(serveUrl, nome, plano);
  const inputProps = { planoUrl, quadros: plano.quadros };
  const browser = await openBrowser('chrome', { chromiumOptions: CHROMIUM, browserExecutable: BEXE });
  const abas0 = (await browser.pages()).length;
  try {
    const composition = await selectComposition({ serveUrl, id: 'Video', inputProps, chromiumOptions: CHROMIUM, browserExecutable: BEXE, puppeteerInstance: browser, logLevel: 'error' });
    const lista = o.quadros ?? null;
    const faixas: [number, number][] = lista ? lista.map(q => [q, q]) : [o.faixa ?? [0, plano.quadros - 1]];
    let feitos = 0; const total = faixas.reduce((s, f) => s + f[1] - f[0] + 1, 0); const t0 = Date.now();
    for (const fr of faixas) {
      await renderFrames({
        composition, serveUrl, inputProps, outputDir: dir, imageFormat: 'jpeg', jpegQuality: 94, concurrency: o.concorrencia, frameRange: fr,
        puppeteerInstance: browser, chromiumOptions: CHROMIUM, browserExecutable: BEXE, logLevel: 'error', scale: o.escala ?? 1, timeoutInMilliseconds: 180000,
        onStart: () => {}, onFrameUpdate: (n) => { const f = feitos + n; if (f % 150 === 0) o.progresso?.(`${f}/${total} quadros (${((Date.now() - t0) / 1000 / Math.max(1, f) * 30).toFixed(1)} s por s de vídeo)`); },
      });
      feitos += fr[1] - fr[0] + 1;
    }
  } finally { await fecharSeguro(browser, abas0); }
  return dir;
}

/** quadro n → arquivo (o Remotion nomeia element-<n com zeros>.jpeg) */
export function arquivoQuadro(dir: string, q: number): string | null {
  const fs_ = fs.readdirSync(dir).filter(f => f.startsWith('element-'));
  const pad = fs_.length ? fs_[0].replace('element-', '').split('.')[0].length : 4;
  const f = path.join(dir, `element-${String(q).padStart(pad, '0')}.jpeg`);
  return fs.existsSync(f) ? f : null;
}

/** impressão do código que desenha: mudou qualquer arquivo de src/, nenhum quadro velho serve */
function hashCodigo(): string {
  const h = crypto.createHash('sha1'); const src = path.join(MOLDE, 'src');
  for (const f of (fs.readdirSync(src, { recursive: true }) as string[]).sort()) { const a = path.join(src, f); if (fs.statSync(a).isFile()) h.update(f).update(fs.readFileSync(a)); }
  return h.digest('hex');
}
/** quadros que mudaram desde o último render inteiro (null = render inteiro). Só reaproveita se código e tudo fora de objetos/câmera/som forem iguais. */
function quadrosMudados(plano: Plano, qdir: string): number[] | null {
  const marca = path.join(qdir, 'base.json'); if (!fs.existsSync(marca)) return null;
  const b = JSON.parse(fs.readFileSync(marca, 'utf8')) as { codigo: string; plano: Plano };
  if (b.codigo !== hashCodigo() || b.plano.quadros !== plano.quadros) return null;
  if (fs.readdirSync(qdir).filter(f => f.startsWith('element-')).length !== plano.quadros) return null;
  const resto = (p: Plano) => JSON.stringify({ ...p, objetosCena: 0, tomadas: 0, eventos: p.eventos.filter(e => e.tipo !== 'som') });
  if (resto(b.plano) !== resto(JSON.parse(JSON.stringify(plano)))) return null;
  const tipos = (p: Plano) => p.objetosCena.map(o => `${o.id}|${o.tipo}|${o.lugar}`).join(); if (tipos(b.plano) !== tipos(plano)) return null;
  const mud: number[] = []; for (let q = 0; q < plano.quadros; q++) if (JSON.stringify(estado(plano, q / plano.fps)) !== JSON.stringify(estado(b.plano, q / plano.fps))) mud.push(q);
  return mud;
}

export async function final(nome: string, dirP: string, plano: Plano, o: { concorrencia?: number; log: (s: string) => void; /** remendo: só estas faixas são renderizadas; o resto vem do final.mp4 anterior (mesma voz e mesma duração) */ remenda?: [number, number][] }) {
  const cfg = config(); const conc = o.concorrencia ?? cfg.concorrencia;
  const tempos: Record<string, string> = {};
  const qdir = path.join(TMP, 'molde-quadros', nome); fs.mkdirSync(qdir, { recursive: true });
  const mud = o.remenda ? null : quadrosMudados(plano, qdir); // só refaz o que mudou
  if (!mud) { fs.rmSync(qdir, { recursive: true, force: true }); fs.mkdirSync(qdir, { recursive: true }); }
  else { fs.rmSync(path.join(qdir, 'base.json')); o.log(`reaproveitando: só ${mud.length} de ${plano.quadros} quadros mudaram`); }
  let t = Date.now();
  // Linux sem GPU: o SwiftShader usa 1 núcleo por navegador → vários navegadores, cada um com uma faixa
  const paralelos = process.platform === 'win32' ? 1 : Math.max(1, (cfg as any).paralelosNuvem ?? 4);
  if (o.remenda) {
    const novo = qdir + '-novo'; fs.rmSync(novo, { recursive: true, force: true }); fs.mkdirSync(novo, { recursive: true });
    ff(['-i', path.join(dirP, 'final.mp4'), '-start_number', '0', '-q:v', '1', '-qmin', '1', path.join(qdir, 'element-%04d.jpeg')]);
    await obterBundle();
    const qs = o.remenda.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)); const passo = Math.ceil(qs.length / paralelos);
    const partes: [number, number][][] = [];
    for (let i = 0; i < qs.length; i += passo) {
      const fs_: [number, number][] = [];
      for (const q of qs.slice(i, i + passo)) { const u = fs_.at(-1); if (u && u[1] === q - 1) u[1] = q; else fs_.push([q, q]); }
      partes.push(fs_);
    }
    await Promise.all(partes.map(async p => { for (const f of p) await renderQuadros(plano, nome, novo, { concorrencia: 1, faixa: f }); }));
    for (const f of fs.readdirSync(novo)) { const m = /^element-(\d+)\.jpeg$/.exec(f); if (m) fs.copyFileSync(path.join(novo, f), path.join(qdir, `element-${String(Number(m[1])).padStart(4, '0')}.jpeg`)); }
    fs.rmSync(novo, { recursive: true, force: true });
    o.log(`remendo: ${qs.length} quadros novos`);
  } else if (mud) {
    for (const q of mud) { const a = arquivoQuadro(qdir, q); if (a) fs.rmSync(a); }
    const faixas: [number, number][] = []; for (const q of mud) { const u = faixas[faixas.length - 1]; if (u && u[1] === q - 1 && u[1] - u[0] < 119) u[1] = q; else faixas.push([q, q]); }
    await obterBundle(); const fila = [...faixas];
    await Promise.all(Array.from({ length: Math.min(paralelos, fila.length) }, async () => { for (let f = fila.shift(); f; f = fila.shift()) await renderQuadros(plano, nome, qdir, { concorrencia: 1, faixa: f }); }));
    o.log(`refeitos: ${mud.length} quadros`);
  } else if (paralelos > 1) {
    await obterBundle(); // um bundle só, antes dos navegadores (senão o webpack corre consigo mesmo)
    const n = plano.quadros, passo = Math.ceil(n / paralelos);
    const faixas: [number, number][] = [];
    for (let i = 0; i < n; i += passo) faixas.push([i, Math.min(n - 1, i + passo - 1)]);
    await Promise.all(faixas.map((f, i) => renderQuadros(plano, nome, qdir, { concorrencia: 1, faixa: f, progresso: s => o.log(`  render ${i + 1}/${faixas.length}: ` + s) })));
  } else {
    await renderQuadros(plano, nome, qdir, { concorrencia: conc, progresso: s => o.log('  render: ' + s) });
  }
  // faixas paralelas saem com preenchimento diferente (element-158 vs element-0868): padroniza para 4 dígitos
  for (const f of fs.readdirSync(qdir)) {
    const m = /^element-(\d+)\.jpeg$/.exec(f); if (!m) continue;
    const novo = `element-${m[1].padStart(4, '0').replace(/^0+(?=\d{4,})/, '')}.jpeg`;
    if (novo !== f) fs.renameSync(path.join(qdir, f), path.join(qdir, novo));
  }
  { const n = fs.readdirSync(qdir).filter(f => f.startsWith('element-')).length;
    if (n !== plano.quadros) throw new Error(`faltam quadros: ${n} de ${plano.quadros}`); }
  tempos.render = ms(t); const segRender = (Date.now() - t) / 1000;
  o.log(`render: ${plano.quadros} quadros em ${tempos.render} (${(segRender / plano.duracao * 60 / 60).toFixed(1)} min por minuto de vídeo, concorrência ${conc})`);
  // detector de faixas nos JPGs; re-renderiza só os quebrados (até 2 vezes, depois com concorrência 1)
  t = Date.now();
  for (let volta = 0; volta < 3; volta++) {
    const rel = path.join(dirP, 'relatorios', 'faixas.json');
    py([path.join(MOLDE, 'tools', 'checar', 'video.py'), '-', rel, '--quadros-dir', qdir]);
    const ruins: { arquivo: string }[] = JSON.parse(fs.readFileSync(rel, 'utf8')).quebrados;
    if (!ruins.length) { if (volta) o.log(`faixas: corrigido na volta ${volta}`); break; }
    const qs = ruins.map(r => Number(r.arquivo.replace(/\D/g, '')));
    o.log(`faixas: ${qs.length} quadro(s) quebrado(s) → renderizando de novo`);
    await renderQuadros(plano, nome, qdir, { concorrencia: 1, quadros: qs });
  }
  if (!o.remenda) fs.writeFileSync(path.join(qdir, 'base.json'), JSON.stringify({ codigo: hashCodigo(), plano }));
  tempos.faixas = ms(t);
  // som
  t = Date.now();
  const sdir = path.join(dirP, 'som'); fs.mkdirSync(sdir, { recursive: true });
  const planoJ = path.join(dirP, 'relatorios', 'plano.json'); fs.writeFileSync(planoJ, JSON.stringify(plano));
  py([path.join(MOLDE, 'tools', 'som', 'som.py'), planoJ, path.join(dirP, 'voz.wav'), sdir]);
  const mix = path.join(dirP, 'som', 'mix.wav');
  normalizar(path.join(sdir, 'mix_bruto.wav'), mix);
  tempos.som = ms(t);
  // junção
  t = Date.now();
  const pad = fs.readdirSync(qdir).find(f => f.startsWith('element-'))!.replace('element-', '').split('.')[0].length;
  const saida = path.join(dirP, 'final.mp4');
  ff(['-framerate', String(plano.fps), '-i', path.join(qdir, `element-%0${pad}d.jpeg`), '-i', mix, '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(cfg.crf), '-pix_fmt', 'yuv420p', '-r', String(plano.fps), '-movflags', '+faststart',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', plano.duracao.toFixed(3), saida]);
  tempos.juncao = ms(t);
  // quadros soltos para a folha (mantém só o necessário)
  return { saida, tempos, segRender, qdir };
}

/** remendo: re-renderiza só os quadros de..ate e troca no final.mp4 que já existe (o som não muda) */
export async function remendar(nome: string, dirP: string, plano: Plano, de: number, ate: number, log: (s: string) => void) {
  const cfg = config(); const final_ = path.join(dirP, 'final.mp4');
  if (!fs.existsSync(final_)) throw new Error('não há final.mp4 para remendar: rode "final"');
  const qdir = path.join(TMP, 'molde-quadros', nome + '-remendo'); fs.rmSync(qdir, { recursive: true, force: true }); fs.mkdirSync(qdir, { recursive: true });
  await obterBundle();
  const n = process.platform === 'win32' ? 1 : 4, passo = Math.ceil((ate - de + 1) / n); const faixas: [number, number][] = [];
  for (let i = de; i <= ate; i += passo) faixas.push([i, Math.min(ate, i + passo - 1)]);
  await Promise.all(faixas.map(f => renderQuadros(plano, nome, qdir, { concorrencia: 1, faixa: f, progresso: log })));
  for (const f of fs.readdirSync(qdir)) { const q = Number(f.replace(/\D/g, '')); fs.renameSync(path.join(qdir, f), path.join(qdir, `r-${String(q - de).padStart(5, '0')}.jpeg`)); }
  if (fs.readdirSync(qdir).length !== ate - de + 1) throw new Error('faltam quadros no remendo');
  const novo = path.join(dirP, 'final-remendo.mp4'), fps = plano.fps;
  ff(['-i', final_, '-framerate', String(fps), '-i', path.join(qdir, 'r-%05d.jpeg'),
    '-filter_complex', `[1:v]setpts=PTS+${de}/${fps}/TB[r];[0:v][r]overlay=enable='between(t,${(de - 0.5) / fps},${(ate + 0.5) / fps})':eof_action=pass,format=yuv420p[v]`, '-map', '[v]', '-map', '0:a:0',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(cfg.crf), '-r', String(fps), '-c:a', 'copy', '-movflags', '+faststart', novo]);
  fs.renameSync(novo, final_); fs.rmSync(qdir, { recursive: true, force: true });
}

/** loudnorm em 2 passos: -14 LUFS integrado, pico verdadeiro ≤ -1 dBTP */
export function normalizar(entrada: string, saida: string) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', entrada, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const j = JSON.parse(r.stderr.slice(r.stderr.lastIndexOf('{'), r.stderr.lastIndexOf('}') + 1));
  ff(['-i', entrada, '-af', `loudnorm=I=-14:TP=-1.5:LRA=7:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000`, '-ar', '48000', '-c:a', 'pcm_s16le', saida]);
}
export const _ = { VIDEO };
