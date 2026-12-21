// Render com Remotion: bundle em cache (só refaz quando o código muda), stills e vídeo.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import type { Plano } from '../src/motor/nucleo/tipos';
import { MOLDE } from './comum';

const CACHE = path.join(MOLDE, '.cache');
export const CHROMIUM = { gl: (process.platform === 'win32' ? 'angle' : (process.env.MOLDE_GL || 'swangle')) as any, enableMultiProcessOnLinux: process.platform !== 'win32' };
export const BEXE = process.env.MOLDE_CHROME || null;

function hashFontes(): string {
  const h = crypto.createHash('sha1');
  const andar = (d: string) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) andar(p); else { const s = fs.statSync(p); h.update(p + s.size + s.mtimeMs); }
    }
  };
  andar(path.join(MOLDE, 'src'));
  return h.digest('hex').slice(0, 10);
}

export async function obterBundle(): Promise<string> {
  const hash = hashFontes(); const out = path.join(CACHE, `bundle-${hash}`);
  if (fs.existsSync(path.join(out, 'index.html'))) return out;
  fs.mkdirSync(CACHE, { recursive: true });
  // limpa só bundles velhos (>2 h): vários agentes podem estar renderizando ao mesmo tempo
  for (const d of fs.readdirSync(CACHE)) {
    const p = path.join(CACHE, d);
    if (d.startsWith('bundle-') && Date.now() - fs.statSync(p).mtimeMs > 2 * 3600e3) fs.rmSync(p, { recursive: true, force: true });
  }
  fs.mkdirSync(path.join(MOLDE, 'public'), { recursive: true });
  const tmp = `${out}-tmp${process.pid}`;
  await bundle({ entryPoint: path.join(MOLDE, 'src', 'index.ts'), outDir: tmp, publicDir: path.join(MOLDE, 'public'), enableCaching: true });
  try { fs.renameSync(tmp, out); } catch { fs.rmSync(tmp, { recursive: true, force: true }); }
  return out;
}

export function publicarPlano(serve: string, nome: string, plano: Plano): string {
  const txt = JSON.stringify(plano);
  const h = crypto.createHash('sha1').update(txt).digest('hex').slice(0, 8);
  const rel = `planos/${nome}-${h}.json`;
  const f = path.join(serve, 'public', rel); fs.mkdirSync(path.dirname(f), { recursive: true });
  if (!fs.existsSync(f)) fs.writeFileSync(f, txt);
  return rel;
}

let browser: Awaited<ReturnType<typeof openBrowser>> | null = null;
async function navegador() { browser ??= await openBrowser('chrome', { chromiumOptions: CHROMIUM, browserExecutable: BEXE }); return browser; }
export async function fecharNavegador() { if (browser) { await fecharSeguro(browser); browser = null; } }

/** fecha o navegador SÓ depois que o Remotion terminar de fechar as abas que abriu.
 *  O renderFrames/renderMedia resolve antes de fechar as abas (em segundo plano); fechar o navegador nesse meio
 *  dava "Unable to close browser tab ... No target with given id found" em vermelho (inofensivo, mas assusta). */
export async function fecharSeguro(b: Awaited<ReturnType<typeof openBrowser>>, abasAntes = 1) {
  const t0 = Date.now();
  while (Date.now() - t0 < 5000) {
    let n = 0; try { n = (await b.pages()).length; } catch { break; }
    if (n <= abasAntes) break;
    await new Promise(r => setTimeout(r, 100));
  }
  await new Promise(r => setTimeout(r, 200));
  await b.close({ silent: true });
}

async function preparar(plano: Plano, nome: string) {
  const serveUrl = await obterBundle();
  const planoUrl = publicarPlano(serveUrl, nome, plano);
  const inputProps = { planoUrl, quadros: plano.quadros };
  const puppeteerInstance = await navegador();
  const composition = await selectComposition({ serveUrl, id: 'Video', inputProps, chromiumOptions: CHROMIUM, browserExecutable: BEXE, puppeteerInstance, logLevel: 'error' });
  return { serveUrl, inputProps, composition, puppeteerInstance };
}

/** um PNG por quadro pedido; escala 0.5 = 540x960 */
export async function stills(plano: Plano, nome: string, quadros: number[], dirSaida: string, escala = 0.5, prefixo = 'q'): Promise<string[]> {
  const p = await preparar(plano, nome); fs.mkdirSync(dirSaida, { recursive: true });
  const out: string[] = [];
  for (const q of quadros) {
    const f = path.join(dirSaida, `${prefixo}${String(q).padStart(5, '0')}.png`);
    await renderStill({ ...p, frame: Math.min(q, plano.quadros - 1), output: f, scale: escala, imageFormat: 'png', chromiumOptions: CHROMIUM, browserExecutable: BEXE, logLevel: 'error', timeoutInMilliseconds: 120000 });
    out.push(f);
  }
  return out;
}

export async function renderVideo(plano: Plano, nome: string, saida: string, o: { concorrencia?: number; escala?: number; faixa?: [number, number]; aoProgresso?: (p: number) => void } = {}) {
  const p = await preparar(plano, nome);
  await renderMedia({
    ...p, codec: 'h264', crf: 16, outputLocation: saida, scale: o.escala ?? 1, concurrency: o.concorrencia ?? 1,
    frameRange: o.faixa ?? null, muted: true, chromiumOptions: CHROMIUM, browserExecutable: BEXE, logLevel: 'error', imageFormat: 'jpeg', jpegQuality: 95,
    timeoutInMilliseconds: 120000, onProgress: ({ progress }) => o.aoProgresso?.(progress),
  });
}
