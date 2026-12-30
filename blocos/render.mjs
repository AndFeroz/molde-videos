// node blocos/render.mjs <historia> [--quadros 0,30,60 | --folha N]  → saida/<historia>/ (video.mp4 ou folha.jpg)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright'); const raiz = path.resolve(import.meta.dirname, '..'), nome = process.argv[2], arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(raiz) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/blocos/pagina.html?h=${nome}`, out = path.join(raiz, 'blocos/saida', nome); fs.mkdirSync(out, { recursive: true });
const abre = async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', e => { console.error('ERRO', e.message); process.exit(1); }); p.on('console', m => m.type() === 'error' && console.error(m.text())); await p.goto(url); await p.waitForFunction('window.pronto', null, { timeout: 60000 }); return [b, p]; };
const pega = async (p, i, q) => Buffer.from((await p.evaluate(([i, q]) => window.quadro(i, q), [i, q])).split(',')[1], 'base64');
const t0 = Date.now(), lista = arg('--quadros'), folha = arg('--folha');
if (lista || folha) {
  const [b, p] = await abre(), tot = await p.evaluate('window.total'); const qs = lista ? lista.split(',').map(Number) : Array.from({ length: +folha }, (_, i) => Math.floor((i + 0.5) * tot / folha));
  fs.rmSync(out + '/f', { recursive: true, force: true }); fs.mkdirSync(out + '/f'); let k = 0; for (const i of qs) fs.writeFileSync(`${out}/f/${String(k++).padStart(3, '0')}.jpg`, await pega(p, i, 0.85)); await b.close();
  const col = Math.min(6, qs.length); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${out}/f/%03d.jpg`, '-vf', `scale=320:-1,tile=${col}x${Math.ceil(qs.length / col)}:padding=6`, '-frames:v', '1', '-update', '1', `${out}/folha.jpg`]);
} else {
  const N = 4; let tot; const partes = await Promise.all(Array.from({ length: N }, async (_, k) => {
    const [b, p] = await abre(); tot = await p.evaluate('window.total'); const a = Math.floor(k * tot / N), z = Math.floor((k + 1) * tot / N), f = `${out}/p${k}.mp4`;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-threads', '1', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < z; i++) if (!ff.stdin.write(await pega(p, i, 0.93))) await new Promise(r => ff.stdin.once('drain', r)); ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); return f; }));
  fs.writeFileSync(`${out}/l.txt`, partes.map(f => `file '${f}'`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${out}/l.txt`, '-i', `${raiz}/blocos/historias/${nome}/mix.wav`, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', `${out}/video.mp4`]);
}
console.log('ok', ((Date.now() - t0) / 1000).toFixed(0) + 's'); srv.close(); process.exit(0);
