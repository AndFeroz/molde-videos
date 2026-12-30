// Comandos: testar, catalogo, checar, folha, som, final.
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MOLDE, PY, VIDEO, dirProjeto, relDir, compilarProjeto, ms } from './comum';
import type { Plano } from '../src/motor/nucleo/tipos';

const flag = (resto: string[], f: string) => { const i = resto.indexOf(f); return i >= 0 ? (resto[i + 1] ?? 'true') : null; };
function py(args: string[]) {
  const r = spawnSync(PY, args, { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout).split('\n').slice(-6).join('\n'));
  return r.stdout.trim().split('\n').pop()!;
}

async function testar(nome?: string, resto: string[] = []) {
  const arquivos = fs.readdirSync(path.join(MOLDE, 'testes')).filter(f => f.endsWith('.test.ts')).map(f => path.join('testes', f));
  const filtro = nome ? arquivos.filter(f => f.includes(nome)) : arquivos;
  const r = spawnSync(process.execPath, ['--import', 'tsx', '--test', '--test-reporter=dot', ...filtro, ...resto], { cwd: MOLDE, encoding: 'utf8' });
  const saida = (r.stdout + r.stderr);
  fs.mkdirSync(path.join(MOLDE, 'out'), { recursive: true });
  fs.writeFileSync(path.join(MOLDE, 'out', 'testar.log'), saida);
  const linhas = saida.split('\n').filter(l => /^(ℹ|✖|not ok|# (tests|pass|fail))|Error|assert|expected|actual|test at/.test(l.trim()));
  console.log(linhas.slice(0, 30).join('\n') || `ok: ${filtro.length} arquivos de teste passaram`);
  if (r.status !== 0) process.exitCode = 1;
}

/** relatório curto (≤30 linhas) + JSON */
async function checar(nome: string, resto: string[] = [], plano?: Plano | null): Promise<{ marcas: unknown[] }> {
  const d = dirProjeto(nome); const t0 = Date.now();
  if (!plano) { const c = await compilarProjeto(d); plano = c.plano; if (!plano) { console.log(c.relatorio.erros.slice(0, 20).join('\n')); process.exitCode = 1; return { marcas: [] }; } }
  const { checarEstado } = await import('./checar/estado');
  const re = checarEstado(plano);
  const linhas: string[] = [];
  const r = re.resumo;
  linhas.push(`ESTADO (${r.quadros} q, ${ms(t0)}): ${r.cenas} cenas · ${r.composicoesPorS} composições/s · ${r.cortesEChicotes} cortes/chicotes · ${r.flashes} flashes · ${r.crashZooms} crash-zooms · câmera movendo ${Math.round(Number(r.cameraMovendo) * 100)}% · desfoque ${Math.round(Number(r.comDesfoque) * 100)}% · ${r.trocasDeExpressao} trocas de expressão`);
  const tipos = Object.entries(re.porTipo);
  linhas.push(tipos.length ? 'marcas: ' + tipos.map(([k, v]) => `${k} ${v}`).join(' · ') : 'marcas: nenhuma');
  for (const m of re.marcas.slice(0, 12)) linhas.push(`  [${m.tipo}] q${m.de}${m.ate > m.de ? '–' + m.ate : ''}: ${m.detalhe}`);
  let marcasVideo: { tipo: string; de: number; ate: number; detalhe: string }[] = [];
  const video = path.join(d, 'final.mp4');
  if (fs.existsSync(video) && !resto.includes('--so-estado')) {
    const rj = path.join(relDir(d), 'checar-video.json');
    const s = JSON.parse(py([path.join(MOLDE, 'tools', 'checar', 'video.py'), video, rj]));
    const v = JSON.parse(fs.readFileSync(rj, 'utf8'));
    marcasVideo = v.marcas;
    const a = v.arquivo;
    linhas.push(`VÍDEO: ${a.largura}x${a.altura} ${a.fps} fps ${a.duracao.toFixed(2)} s · áudio ${a.audio ? 'sim' : 'NÃO'} · ${s.lufs} LUFS · pico ${s.picoDBFS} dBFS`);
    linhas.push(`  luma ${s.luma} (alvo ~0,45) · p2 ${s.p2} · p98 ${s.p98} (≤240) · saturação ${s.saturacao} (~0,46) · >250: ${s.acima250}% · mudando ${Math.round(s.mudando * 100)}% (~77%)`);
    linhas.push(`  luma por trecho: ${v.lumaPorTrecho.join(' → ')}`);
    const pt: Record<string, number> = {}; for (const m of marcasVideo) pt[m.tipo] = (pt[m.tipo] ?? 0) + 1;
    linhas.push('  marcas: ' + (Object.keys(pt).length ? Object.entries(pt).map(([k, n]) => `${k} ${n}`).join(' · ') : 'nenhuma'));
    for (const m of marcasVideo.slice(0, 6)) linhas.push(`  [${m.tipo}] q${m.de}${m.ate > m.de ? '–' + m.ate : ''}: ${m.detalhe}`);
    const prob: string[] = [];
    if (a.largura !== 1080 || a.altura !== 1920) prob.push('resolução'); if (Math.abs(a.fps - 30) > 0.01) prob.push('fps');
    if (Math.abs(a.duracao - plano.duracao) > 0.1) prob.push('duração'); if (!a.audio) prob.push('sem áudio');
    if (s.lufs != null && Math.abs(s.lufs + 14) > 1) prob.push('LUFS'); if (s.picoDBFS != null && s.picoDBFS > -1) prob.push('pico');
    linhas.push(prob.length ? 'PROBLEMAS DO ARQUIVO: ' + prob.join(', ') : 'arquivo ok (1080x1920, 30 fps, duração, áudio, loudness)');
  }
  const todas = [...re.marcas.map(m => ({ ...m, fonte: 'estado' })), ...marcasVideo.map(m => ({ ...m, fonte: 'video' }))];
  fs.writeFileSync(path.join(relDir(d), 'checar.json'), JSON.stringify({ resumo: re.resumo, marcas: todas }, null, 1));
  fs.writeFileSync(path.join(relDir(d), 'checar.txt'), linhas.join('\n'));
  console.log(linhas.slice(0, 30).join('\n'));
  return { marcas: todas };
}

/** folha das faixas marcadas + folha geral de 12 quadros */
async function folha(nome: string) {
  const d = dirProjeto(nome); const video = path.join(d, 'final.mp4');
  const cj = path.join(d, 'relatorios', 'checar.json');
  const marcas: { tipo: string; de: number; ate: number; detalhe: string }[] = fs.existsSync(cj) ? JSON.parse(fs.readFileSync(cj, 'utf8')).marcas : [];
  const plano: Plano = JSON.parse(fs.readFileSync(path.join(d, 'relatorios', 'plano.json'), 'utf8'));
  const tmp = path.join(relDir(d), 'folha'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const pegar = async (qs: number[], rot: string[], arq: string, cols: number) => {
    if (!qs.length) return null;
    let imgs: string[];
    if (fs.existsSync(video)) {
      imgs = qs.map((q, i) => { const f = path.join(tmp, `${arq}-${i}.jpg`); spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', (q / plano.fps + 0.001).toFixed(3), '-i', video, '-frames:v', '1', '-vf', 'scale=360:-1', f]); return f; });
    } else {
      const { stills, fecharNavegador } = await import('./render'); imgs = await stills(plano, nome, qs, tmp, 0.34, arq); await fecharNavegador();
    }
    const lista = path.join(tmp, arq + '.txt'); fs.writeFileSync(lista, imgs.map((f, i) => `${f}::${rot[i]}`).join('\n'));
    const out = path.join(d, 'relatorios', `${arq}.jpg`); py([path.join(MOLDE, 'tools', 'folha.py'), out, String(cols), '300', '@' + lista]); return out;
  };
  const sel = marcas.slice(0, 24);
  const a = await pegar(sel.map(m => Math.round((m.de + m.ate) / 2)), sel.map(m => `q${m.de} ${m.tipo}`), 'folha-marcas', 6);
  const geral = Array.from({ length: 12 }, (_, i) => Math.round((i + 0.5) * plano.quadros / 12));
  const b = await pegar(geral, geral.map(q => `q${q} ${(q / plano.fps).toFixed(1)}s`), 'folha-geral', 6);
  console.log([a ? `marcas: ${path.relative(VIDEO, a)} (${sel.length})` : 'marcas: nenhuma', `geral: ${path.relative(VIDEO, b!)}`].join('\n'));
}

async function som(nome: string) {
  const d = dirProjeto(nome); const t0 = Date.now();
  const { plano } = await compilarProjeto(d); if (!plano) throw new Error('história com erros: rode validar');
  const { normalizar } = await import('./final');
  const sdir = path.join(d, 'som'); fs.mkdirSync(sdir, { recursive: true });
  const pj = path.join(d, 'relatorios', 'plano.json');
  const r = py([path.join(MOLDE, 'tools', 'som', 'som.py'), pj, path.join(d, 'voz.wav'), sdir]);
  normalizar(path.join(sdir, 'mix_bruto.wav'), path.join(sdir, 'mix.wav'));
  console.log(`som: ${r} → som/mix.wav — ${ms(t0)}`);
}

async function final(nome: string, resto: string[]) {
  const d = dirProjeto(nome); const T0 = Date.now();
  const log = (s: string) => { console.log(s); fs.appendFileSync(path.join(relDir(d), 'final.log'), s + '\n'); };
  fs.writeFileSync(path.join(relDir(d), 'final.log'), `final ${new Date().toISOString()}\n`);
  const { plano, relatorio } = await compilarProjeto(d);
  if (!plano) { console.log(relatorio.erros.slice(0, 20).join('\n')); process.exitCode = 1; return; }
  const est = await checar(nome, ['--so-estado'], plano);
  log(`estado: ${est.marcas.length} marca(s) (detalhe em relatorios/checar.txt)`);
  const { final: fz } = await import('./final');
  const conc = flag(resto, '--concorrencia');
  const r = await fz(nome, d, plano, { concorrencia: conc ? Number(conc) : undefined, log, remenda: flag(resto, '--remenda')?.split(',').map(f => f.split('-').map(Number) as [number, number]) });
  log(`tempos: render ${r.tempos.render} · faixas ${r.tempos.faixas} · som ${r.tempos.som} · junção ${r.tempos.juncao}`);
  await checar(nome, [], plano);
  try { await folha(nome); } catch (e) { log('aviso: folha de imagens falhou (o vídeo está ok): ' + String(e).split('\n')[0]); }
  if (process.platform === 'win32' ? !resto.includes('--manter-quadros') : resto.includes('--limpar-quadros')) fs.rmSync(r.qdir, { recursive: true, force: true });
  log(`final: ${path.relative(VIDEO, r.saida)} — total ${ms(T0)}`);
}

/** npm run dublar <nome>: usa projects/<nome>/roteiro-pt.txt (linha por linha) e cria projects/<nome>-pt com voz e legenda em português */
async function dublar(nome: string) {
  const d = dirProjeto(nome), n = nome + '-pt', dd = path.join(d, '..', n);
  const pt = path.join(d, 'roteiro-pt.txt'); if (!fs.existsSync(pt)) throw new Error('falta roteiro-pt.txt (mesma quantidade de linhas do roteiro.txt)');
  if (!fs.existsSync(path.join(d, 'tempos.json'))) throw new Error(`rode antes: npm run voz ${nome}`);
  const conta = (f: string) => fs.readFileSync(f, 'utf8').split('\n').filter(l => l.trim()).length;
  if (conta(pt) !== conta(path.join(d, 'roteiro.txt'))) throw new Error(`roteiro-pt.txt tem ${conta(pt)} linhas e roteiro.txt tem ${conta(path.join(d, 'roteiro.txt'))}`);
  fs.mkdirSync(dd, { recursive: true });
  fs.copyFileSync(pt, path.join(dd, 'roteiro.txt'));
  fs.copyFileSync(path.join(d, 'roteiro.txt'), path.join(dd, 'roteiro-base.txt'));
  fs.copyFileSync(path.join(d, 'tempos.json'), path.join(dd, 'tempos-base.json'));
  for (const f of ['fontes.md', 'processo.md']) if (fs.existsSync(path.join(d, f))) fs.copyFileSync(path.join(d, f), path.join(dd, f));
  fs.copyFileSync(path.join(d, 'tsconfig.json'), path.join(dd, 'tsconfig.json'));
  fs.writeFileSync(path.join(dd, 'historia.ts'), `// dublagem em português de ${nome}: não edite aqui, conserte ../${nome}/historia.ts\nimport h from '../${nome}/historia';\nexport default { ...h, idioma: 'pt' as const, voz: { nome: 'pm_alex', velocidade: 1.27 } };\n`);
  console.log(`dublagem criada: projects/${n}. Agora: npm run voz ${n} && npm run final ${n}`);
}

async function catalogo() {
  const { gerarCatalogo } = await import('./catalogo');
  const f = path.join(MOLDE, 'CATALOGO.md'); fs.writeFileSync(f, gerarCatalogo());
  console.log(`CATALOGO.md: ${fs.readFileSync(f, 'utf8').split('\n').length} linhas`);
}

export const comandos: Record<string, (nome: string, resto: string[]) => Promise<unknown>> = { testar, checar, folha, som, final, catalogo, dublar, cobertura: async (nome: string) => (await import('./cobertura')).comandoCobertura(nome) };
