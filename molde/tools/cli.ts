// npm run <comando> <nome>  — saída curta; logs longos vão para projects/<nome>/relatorios/
/** tsconfig de cada projeto: acha os tipos do Node no molde (senão o editor mostra "Cannot find type definition file for node" em vermelho) */
export const TSCONFIG_PROJETO = { extends: '../../molde/tsconfig.json', compilerOptions: { typeRoots: ['../../molde/node_modules/@types'] }, include: ['historia.ts'] };
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { MOLDE, PROJETOS, PY, VIDEO, dirProjeto, relDir, carregarHistoria, compilarProjeto, ms } from './comum';
import { tokenizar } from '../src/motor/nucleo/palavras';

const [cmd, nome, ...resto] = process.argv.slice(2);
const flag = (f: string) => { const i = resto.indexOf(f); return i >= 0 ? (resto[i + 1] ?? 'true') : null; };

function py(args: string[], env: Record<string, string> = {}) {
  const r = spawnSync(PY, args, { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8', ...env }, maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || '').split('\n').slice(-8).join('\n'));
  return r.stdout.trim();
}
export const pyRun = py;

async function novo() {
  if (!nome) throw new Error('uso: npm run novo <nome>');
  const d = path.join(PROJETOS, nome);
  if (fs.existsSync(path.join(d, 'historia.ts'))) throw new Error(`já existe: ${d}`);
  fs.mkdirSync(path.join(d, 'relatorios'), { recursive: true });
  const modelo = fs.readFileSync(path.join(MOLDE, 'src', 'historias', '_modelo', 'historia.ts'), 'utf8')
    .replace(/from '\.\.\/\.\.\/motor\/historia'/, "from '../../molde/src/motor/historia'");
  fs.writeFileSync(path.join(d, 'historia.ts'), modelo);
  if (!fs.existsSync(path.join(d, 'roteiro.txt'))) fs.writeFileSync(path.join(d, 'roteiro.txt'), fs.readFileSync(path.join(MOLDE, 'src', 'historias', '_modelo', 'roteiro.txt'), 'utf8'));
  fs.writeFileSync(path.join(d, 'tsconfig.json'), JSON.stringify(TSCONFIG_PROJETO, null, 2));
  console.log(`criado ${path.relative(VIDEO, d)}: escreva roteiro.txt e historia.ts`);
}

/** ritmo esperado (palavras/s) por idioma; o do português é provisório, recalibrar ouvindo */
const RITMO = { en: [3.3, 4.1], pt: [2.4, 3.6] } as const;
/** idioma e voz: historia.ts (idioma, voz) > voz.json > padrão. Sem nada disso, é o inglês de sempre. */
function escolherVoz(h: { idioma?: string; voz?: { nome?: string; velocidade?: number } } | null, cfg: Record<string, any>) {
  const idioma = h?.idioma ?? cfg.idioma ?? 'en';
  if (idioma !== 'en' && idioma !== 'pt') throw new Error(`idioma "${idioma}" não existe (use "en" ou "pt")`);
  const voz: string = h?.voz?.nome ?? cfg.voz ?? (idioma === 'pt' ? 'pm_alex' : 'am_adam');
  if (/^[a-z][fm]_/.test(voz) && (idioma === 'pt') !== voz.startsWith('p')) throw new Error(`a voz "${voz}" não é do idioma "${idioma}" (português: pf_dora, pm_alex, pm_santa)`);
  return { idioma: idioma as 'en' | 'pt', voz, velocidade: h?.voz?.velocidade ?? cfg.velocidade ?? 1.15 };
}

const AUDIOS = ['.wav', '.mp3', '.m4a', '.aac', '.ogg', '.opus', '.flac'];
/** gravação do dono: projects/<nome>/narracao.<ext>. Se existir, é ela que vira a voz (--ia ignora). */
function acharNarracao(d: string): string | undefined {
  if (flag('--ia')) return undefined;
  const fs_ = fs.readdirSync(d).filter(f => /^narracao\./i.test(f) && AUDIOS.includes(path.extname(f).toLowerCase()));
  if (fs_.length > 1) throw new Error(`há mais de uma narração (${fs_.join(', ')}): deixe só uma`);
  return fs_[0] && path.join(d, fs_[0]);
}

async function voz() {
  const d = dirProjeto(nome); const t0 = Date.now();
  const rot = fs.readFileSync(path.join(d, 'roteiro.txt'), 'utf8');
  const { palavras, frases } = tokenizar(rot);
  const cfgP = path.join(d, 'voz.json'); const cfg = fs.existsSync(cfgP) ? JSON.parse(fs.readFileSync(cfgP, 'utf8')) : {};
  let h: Awaited<ReturnType<typeof carregarHistoria>> | null = null;
  try { h = await carregarHistoria(d); } catch (e) { console.log(`AVISO: historia.ts não abriu, usando só voz.json (idioma e voz da história ignorados): ${String((e as Error)?.message ?? e).split('\n')[0]}`); }
  const esc = escolherVoz(h, cfg);
  const entrada = {
    frases: frases.map((f, i) => ({ texto: f, palavras: palavras.filter(p => p.frase === i).map(p => [p.w, p.norm]) })),
    voz: esc.voz, idioma: esc.idioma, velocidade: Number(flag('--velocidade') ?? esc.velocidade), whisper: cfg.whisper ?? 'small',
    modelos: path.join(VIDEO, '.voz', 'modelos'), wav: undefined as string | undefined,
    narracao: acharNarracao(d), pausa: cfg.pausa ?? 0.4, alinhador: undefined as string | undefined,
  };
  entrada.alinhador = flag('--alinhador') ?? cfg.alinhador ?? (entrada.narracao ? 'auto' : 'whisper');
  if (!['whisper', 'comparar', 'auto'].includes(entrada.alinhador!)) throw new Error('--alinhador: use whisper, comparar ou auto');
  const env = lerEnv();
  if (env.ELEVENLABS_API_KEY && !entrada.narracao) entrada.wav = await elevenlabs(rot, env, d);
  const ent = path.join(relDir(d), 'voz-entrada.json'); fs.writeFileSync(ent, JSON.stringify(entrada));
  const out = py([path.join(MOLDE, 'tools', 'voz.py'), ent, d], { HF_HOME: path.join(VIDEO, '.voz', 'hf') });
  const r = JSON.parse(out.split('\n').pop()!);
  fs.writeFileSync(path.join(relDir(d), 'voz.json'), JSON.stringify(r, null, 1));
  console.log(`voz: ${r.duracao}s, ${r.palavras} palavras (${r.pps}/s), alinhamento ${r.metodo === 'comparar' ? 'por comparação (sem Whisper)' : Math.round(r.cobertura * 100) + '%'}, maior pausa ${r.maiorPausa}s, whisper ${r.whisper} — ${ms(t0)}`);
  if (entrada.narracao) console.log(`narração gravada: ${path.basename(entrada.narracao)}, limpa em ${r.limpeza.lufs} LUFS`);
  if (r.metodo === 'comparar' && r.erroWhisper) console.log(`AVISO: Whisper não abriu (${r.erroWhisper}); tempos por comparação, confira a legenda`);
  if (r.metodo === 'whisper' && entrada.narracao && r.cobertura < 0.9) console.log('AVISO: menos de 90% das palavras bateram com o roteiro: confira se a gravação segue o texto');
  for (const f of r.avisosFrase as number[]) console.log(`AVISO: frase ${f + 1} pode estar faltando, repetida ou diferente: "${frases[f]}"`);
  if (r.maiorPausa > 0.8) console.log('AVISO: pausa > 0,8 s');
  const [rmin, rmax] = RITMO[esc.idioma];
  if (r.pps < rmin || r.pps > rmax) console.log(`AVISO: ritmo ${r.pps} palavras/s fora de ${String(rmin).replace('.', ',')}–${String(rmax).replace('.', ',')} ${entrada.narracao ? '(regrave mais rápido ou mais devagar)' : '(use --velocidade)'}`);
}
function lerEnv(): Record<string, string> {
  const f = path.join(MOLDE, '.env'); if (!fs.existsSync(f)) return {};
  return Object.fromEntries(fs.readFileSync(f, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#') && l.includes('=')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
}
async function elevenlabs(texto: string, env: Record<string, string>, d: string): Promise<string> {
  const voice = env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB';
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text: texto.replace(/\s+/g, ' '), model_id: env.ELEVENLABS_MODEL || 'eleven_multilingual_v2' }),
  });
  if (!r.ok) throw new Error(`ElevenLabs: ${r.status} ${await r.text()}`);
  const mp3 = path.join(relDir(d), 'eleven.mp3'); fs.writeFileSync(mp3, Buffer.from(await r.arrayBuffer()));
  const wav = path.join(relDir(d), 'eleven.wav');
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', wav]);
  return wav;
}

async function validar() {
  const d = dirProjeto(nome); const t0 = Date.now();
  const tsc = spawnSync(process.execPath, [path.join(MOLDE, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path.join(d, 'tsconfig.json'), '--noEmit'], { encoding: 'utf8' });
  const errosTipo = (tsc.stdout || '').split('\n').filter(l => l.includes('historia.ts') && l.includes('error'));
  const { plano, relatorio } = await compilarProjeto(d);
  const linhas = fs.readFileSync(path.join(d, 'historia.ts'), 'utf8').split('\n').length;
  const out: string[] = [];
  for (const e of errosTipo.slice(0, 8)) out.push('TIPO: ' + e.replace(/^.*historia\.ts/, 'historia.ts'));
  for (const e of relatorio.erros.slice(0, 15)) out.push('ERRO: ' + e);
  for (const a of relatorio.avisos.slice(0, 10)) out.push('aviso: ' + a);
  if (plano) out.push(`ok: ${plano.cenas.length} cenas, ${Object.keys(plano.personagens).length} personagens, ${plano.eventos.length} eventos, ${plano.duracao.toFixed(1)} s, história com ${linhas} linhas${plano.fogo ? ', fogo simulado' : ''} — ${ms(t0)}`);
  fs.writeFileSync(path.join(relDir(d), 'validar.txt'), [...errosTipo, ...relatorio.erros, ...relatorio.avisos].join('\n'));
  console.log(out.join('\n'));
  if (!plano || errosTipo.length) process.exitCode = 1;
  return plano;
}

async function stills() {
  const d = dirProjeto(nome); const t0 = Date.now();
  const { plano, relatorio } = await compilarProjeto(d);
  if (!plano) { console.log(relatorio.erros.join('\n')); process.exitCode = 1; return; }
  const { stills: rs, fecharNavegador } = await import('./render');
  let quadros: number[]; let rot: string[] = [];
  const pedidos = flag('--quadros');
  if (pedidos) quadros = pedidos.split(',').map(Number);
  else { quadros = []; for (const c of plano.cenas) { const a = Math.round((c.t0 + 0.25) * 30), b = Math.round(((c.t0 + c.t1) / 2) * 30); quadros.push(a); if (c.t1 - c.t0 > 1.6) quadros.push(b); } }
  rot = quadros.map(q => { const c = plano.cenas.find(x => q / 30 >= x.t0 && q / 30 < x.t1); return `q${q} c${(c?.i ?? 0) + 1} ${c?.plano ?? ''}`; });
  const parte = flag('--parte');   // --parte 1/3: divide os quadros entre processos em paralelo
  if (parte) { const [i, n] = String(parte).split('/').map(Number); const ok = quadros.map((_, k) => k % n === i - 1); rot = rot.filter((_, k) => ok[k]); quadros = quadros.filter((_, k) => ok[k]); }
  const dir = path.join(d, 'relatorios', 'stills' + (parte ? '-' + String(parte).split('/')[0] : ''));
  fs.rmSync(dir, { recursive: true, force: true });
  const fs_ = await rs(plano, nome, quadros, dir, Number(flag('--escala') ?? 0.5));
  await fecharNavegador();
  const lista = path.join(dir, 'lista.txt'); fs.writeFileSync(lista, fs_.map((f, i) => `${f}::${rot[i]}`).join('\n'));
  const folha = path.join(d, 'relatorios', 'stills.jpg');
  py([path.join(MOLDE, 'tools', 'folha.py'), folha, String(Math.min(6, fs_.length)), '300', '@' + lista]);
  console.log(`stills: ${fs_.length} quadros → ${path.relative(VIDEO, folha)} — ${ms(t0)}`);
}

/** clipe de teste sem som: npm run clipe <nome> -- --de 0 --ate 90 [--escala 0.5] → relatorios/clipe.mp4 */
async function clipe() {
  const d = dirProjeto(nome); const t0 = Date.now();
  const { plano, relatorio } = await compilarProjeto(d);
  if (!plano) { console.log(relatorio.erros.join('\n')); process.exitCode = 1; return; }
  const { renderVideo, fecharNavegador } = await import('./render');
  const de = Number(flag('--de') ?? 0), ate = Math.min(plano.quadros - 1, Number(flag('--ate') ?? plano.quadros - 1));
  const saida = path.join(relDir(d), 'clipe.mp4');
  await renderVideo(plano, nome, saida, { faixa: [de, ate], escala: Number(flag('--escala') ?? 0.5), concorrencia: Number(flag('--concorrencia') ?? 1) });
  await fecharNavegador();
  console.log(`clipe: quadros ${de}–${ate} → ${path.relative(VIDEO, saida)} — ${ms(t0)}`);
}

/** conserta um trecho do final.mp4 sem renderizar tudo: npm run remendo <nome> -- --de 846 --ate 989 */
async function remendo() {
  const d = dirProjeto(nome); const t0 = Date.now();
  const { plano, relatorio } = await compilarProjeto(d);
  if (!plano) { console.log(relatorio.erros.join('\n')); process.exitCode = 1; return; }
  const { remendar } = await import('./final');
  const de = Number(flag('--de')), ate = Math.min(plano.quadros - 1, Number(flag('--ate')));
  if (!(de >= 0 && ate >= de)) { console.log('uso: npm run remendo <nome> -- --de <quadro> --ate <quadro>'); process.exitCode = 1; return; }
  await remendar(nome, d, plano, de, ate, s => console.log('  ' + s));
  console.log(`remendo: quadros ${de}–${ate} trocados em final.mp4 — ${ms(t0)}`);
}

const comandos: Record<string, () => Promise<unknown>> = { novo, voz, validar, stills, clipe, remendo };
(async () => {
  const f = comandos[cmd];
  if (!f) {
    const ext = await import('./cli-mais').catch(() => null);
    if (ext?.comandos[cmd]) { await ext.comandos[cmd](nome, resto); return; }
    console.log(`comandos: ${[...Object.keys(comandos), ...(ext ? Object.keys(ext.comandos) : [])].join(', ')}`); process.exitCode = 1; return;
  }
  await f();
})().catch(e => { console.error('ERRO: ' + (e?.message ?? e)); process.exitCode = 1; });
