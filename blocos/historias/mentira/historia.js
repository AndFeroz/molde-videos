import { T, Boneco, caixa, grupo, placa, cachorro, casa, arvore, nuvem, carro, cena, quarto, rua, solEm, lim, suave, mola, mix } from '/blocos/motor.js';
/** L = textos desenhados na cena (a versão em inglês troca) */
export default ({ em, fala, dur }, L = { faixa: ['CADA MENTIRA =', '+1 BLOCO'], licao: 'LIÇÃO', escola: 'ESCOLA', prefeito: 'PREFEITO', segue: '+ SEGUIR' }) => {
  const MENINO = { camisa: ['#ff7a2f', '#2fb8c9', '#ffd23f', '#e6528a'], calca: '#33507a', cabelo: '#3a2418', corte: 'tigela' };
  const IRMAO = { camisa: ['#7c5cd6', '#f4f1ea'], calca: '#4a4038', cabelo: '#c9752b', corte: 'espeto', seed: 2 };
  const MAE = { camisa: ['#2fa36b', '#f7e3b5'], calca: '#8a3f5c', cabelo: '#3a2418', corte: 'coque', sapato: '#c23b3b', seed: 3 };
  const PREF = { pele: '#f0b98d', camisa: ['#3b55c4', '#8ea6ff'], calca: '#2b3350', cabelo: '#9a9a9a', corte: 'careca', sapato: '#1c1c22', seed: 4, max: 64 };
  const viz = (i) => new Boneco({ camisa: [['#e84b4b', '#ffb3a1'], ['#3d7bf0', '#a9c8ff'], ['#f2b632', '#fff0bd'], ['#38a86a', '#b9efc9']][i % 4], pele: ['#8d5a3c', '#f0c39b', '#c98a5e', '#e8a877'][i % 4], cabelo: ['#1b1411', '#d9a441', '#5a2d1a', '#222'][i % 4], corte: ['espeto', 'coque', 'tigela', 'careca'][i % 4], calca: '#444b5c', seed: 5 + i });
  const cresce = (t, base, ...ts) => base + ts.reduce((s, a) => s + mola(t, a, 0.3), 0);
  const pulo = (t, ...ts) => ts.reduce((s, a) => s + (t > a && t < a + 0.3 ? Math.sin((t - a) / 0.3 * Math.PI) * 0.16 : 0), 0);
  const treme = (t, ...ts) => ts.reduce((s, a) => s + (t > a ? Math.exp(-(t - a) * 9) * 0.07 : 0), 0);
  const cortes = [], telas = [{ de: 0, ate: Math.min(2, em('crescer') - 0.05), faixa: L.faixa }, { de: em('segue') - 0.05, ate: 99, txt: L.segue, x: 0.5, y: 0.13, tam: 130, cor: '#ff4b5c', fixo: true }];
  const mais = (t, txt = '+1', x = 0.76, y = 0.24) => telas.push({ de: t, ate: t + 0.65, txt, x, y });

  // 1. gancho: rua cheia de gente de alturas diferentes, o menino estica na frente da câmera
  { const s = cena({ raio: 11 }); rua(s, -5); s.add(casa(-6, -13, '#ffcf6b', '#d2553f'), casa(0, -13.5, '#9ed8c4', '#5b6fb0', { h: 3.8 }), casa(6, -13, '#f6a8b8', '#8a4fa0'), arvore(-3, -10.6), arvore(3.4, -10.4, 1.15), nuvem(-6, 13, -26, 1.6), nuvem(7, 16, -30, 2));
    const m = new Boneco(MENINO); s.add(m.g); const vs = [[-1.35, -2.3, 3], [1.35, -2.8, 6], [-2.4, -5.4, 8], [2.9, -5.6, 2]].map(([x, z, n], i) => { const b = viz(i); b.g.position.set(x, 0, z); s.add(b.g); b.n = n; return b; });
    const a = em('crescer'), b = a + 0.32, c = b + 0.3; mais(a); mais(b, '+1', 0.24, 0.3); mais(c);
    cortes.push({ de: 0, cena: s, quadro: (t) => { const n = cresce(t, 1, a, b, c), y = 0.46 + n * 0.5; m.g.position.y = pulo(t, a, b, c);
      m.pose({ t, n, humor: t > a ? 'susto' : 'culpado', fala: fala(t), olha: [t < a ? Math.sin(t * 3) * 0.6 : 0, t > a ? 0.7 : 0], bE: 0.2 + 1.2 * suave(t, a, a + 0.2), bD: 0.2 + 1.2 * suave(t, a, a + 0.2) });
      vs.forEach((v, i) => v.pose({ t, n: i < 2 ? cresce(t, v.n - 2, 0.35 + i * 0.5, 0.6 + i * 0.5) : v.n, humor: ['cinico', 'orgulho', 'feliz', 'cinico'][i], olha: [i % 2 ? -0.7 : 0.7, 0.4], bE: 0.12, bD: 0.12 }));
      const k = suave(t, a - 0.1, c + 0.4); return { pos: [mix(0.4, 0.9, k), mix(1.6, 2.0, k), mix(4.9 - 0.35 * Math.min(t, 2), 7.4, k)], alvo: [0, mix(1.05, 1.8, k), 0], treme: treme(t, a, b, c) }; } }); }

  // 2. banheiro: escova seca
  { const s = quarto({ parede: '#a9e2ea', piso: '#e9eef0', w: 5, d: 4.5 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) s.add(caixa(0.76, 0.56, 0.06, (i + j) % 2 ? '#c4eef3' : '#8fd3dd', -2 + i * 0.8, 0.5 + j * 0.6, -2.08, 0.02));
    s.add(caixa(1.3, 0.24, 0.8, '#fff', 1.45, 1.0, -1.5, 0.1), caixa(0.3, 0.95, 0.3, '#fff', 1.45, 0.48, -1.5), caixa(0.1, 0.36, 0.1, '#b9c1c9', 1.45, 1.28, -1.8), caixa(1.25, 1.5, 0.08, '#fff', 1.45, 2.35, -2.0), caixa(1.08, 1.32, 0.08, '#d9f6ff', 1.45, 2.35, -1.96, 0.02), caixa(1.6, 0.05, 1.1, '#ff9db0', -0.1, 0.03, 0.2, 0.02));
    const m = new Boneco(MENINO); s.add(m.g); const esc = grupo(caixa(0.07, 0.62, 0.07, '#e6528a', 0, 0.12, 0, 0.02), caixa(0.09, 0.2, 0.15, '#fff', 0, 0.36, 0.08, 0.02)); esc.rotation.x = 1.5; m.bracos[1].mao.add(esc);
    const a = em('cresci'); mais(a + 0.12); cortes.push({ de: em('eu') - 0.06, cena: s, quadro: (t, d) => { const n = cresce(t, 1, a + 0.12); m.g.position.y = pulo(t, a + 0.12);
      m.pose({ t, n, humor: t > a + 0.12 ? 'susto' : 'cinico', fala: fala(t), olha: [t > a ? 0 : 0.7, 0], frD: 1.5, bD: 0.25, bE: t > a ? 0.8 : 0.1 });
      const k = suave(t, a, a + 0.4); return { pos: [mix(-0.7, -0.4, k) + d * 0.12, 1.75, mix(4.3, 5.6, k)], alvo: [0.15, mix(1.05, 1.35, k), 0], treme: treme(t, a + 0.12) }; } }); }

  // 3. sala: o cachorro inocente
  { const s = quarto({ parede: '#ffd08a', piso: '#b97a4c' }); s.add(caixa(2.3, 0.9, 0.9, '#d2553f', -1.9, 0.5, -2.1, 0.14), caixa(2.3, 0.9, 0.35, '#d2553f', -1.9, 1.15, -2.45, 0.14), caixa(1.5, 1.1, 0.08, '#7a4a2b', 1.7, 2.3, -2.8), caixa(1.3, 0.9, 0.08, '#8fd6f5', 1.7, 2.3, -2.76, 0.02), caixa(0.5, 0.5, 0.05, '#ffd23f', 1.9, 2.45, -2.72, 0.02), caixa(4.4, 0.05, 2.8, '#5aa9a0', 0, 0.03, 0.2, 0.02));
    const m = new Boneco(MENINO), c = cachorro(); m.g.position.set(-0.55, 0, 0); c.position.set(0.95, 0, 0.25); c.rotation.y = -0.35; s.add(m.g, c);
    const lam = grupo(caixa(0.03, 1.2, 0.03, '#333', 0, 0.75, 0, 0), caixa(0.6, 0.3, 0.6, '#e6528a', 0, 0, 0, 0.08)); lam.position.set(-0.55, 3.35, 0); s.add(lam); const folhaP = placa(L.licao, 0.62, 0.8, '#fff', '#3d7bf0', 0.2); folhaP.position.set(0.1, -0.05, 0.05); m.bracos[0].mao.add(folhaP); folhaP.position.set(0, -0.1, 0.16);
    const a = em('mais') , b = em('dois') + 0.12; mais(a, '+1', 0.3, 0.2); mais(b, '+1', 0.66, 0.16);
    cortes.push({ de: em('falei', 2) - 0.06, cena: s, quadro: (t, d) => { const n = cresce(t, 2, a, b), v = em('cachorro'); m.g.position.y = pulo(t, a, b);
      m.pose({ t, n, humor: t > a ? 'susto' : 'cinico', fala: fala(t), frD: 0.2, bD: t > v && t < a ? 1.35 : 0.2, bE: 0.25, frE: 0.5, vira: t > v && t < a ? 0.25 : 0, olha: [t > v && t < a ? 0.8 : 0, t > a ? 0.6 : 0] });
      c.cab.rotation.set(t > a ? -0.6 : 0, t > v ? -0.55 : 0.2, t > em('comeu') ? 0.32 : 0); c.rabo.rotation.z = t < v ? Math.sin(t * 20) * 0.6 : 0; lam.rotation.z = t > b ? Math.sin((t - b) * 11) * 0.45 * Math.exp(-(t - b) * 1.6) : 0;
      const k = suave(t, a - 0.1, a + 0.4); return { pos: [0.5 + d * 0.1, mix(1.6, 2.1, k), mix(6.7, 7.6, k)], alvo: [0.05, mix(1.2, 1.6, k), 0], treme: treme(t, a, b) }; } }); }

  // 4. escola: a cabeça fura o telhado
  { const s = cena({ raio: 12 }); rua(s, 8); const f = 4; s.add(caixa(6.2, 4.1, 5, '#f3b04d', 0, 2.05, 0, 0.05), caixa(6.7, 0.4, 5.5, '#c2482f', 0, 4.2, 0, 0.06), caixa(1.7, 2.1, 0.14, '#7a4a2b', 0, 1.05, 2.53)); const p = placa(L.escola, 3.4, 0.75, '#fff', '#c2482f'); p.position.set(0, 3.2, 2.56); s.add(caixa(3.6, 0.95, 0.1, '#c2482f', 0, 3.2, 2.48), p, arvore(-4.4, 1.5, 1.2), arvore(4.6, 0.5, 1.3), nuvem(-6, 10, -14, 1.3), nuvem(6, 13, -18, 1.6));
    const vs = [-2.0, 2.0].map((x, i) => { s.add(caixa(1.6, 1.75, 0.1, '#fff', x, 1.6, 2.5), caixa(1.4, 1.55, 0.1, '#3f5a78', x, 1.6, 2.54, 0.02)); const b = viz(i); b.g.position.set(x, 0.1, 2.75); s.add(caixa(1.8, 1.0, 0.7, '#d98f2c', x, 0.5, 2.9), caixa(1.9, 0.12, 0.8, '#fff', x, 1.02, 2.9)); b.g.scale.set(1.0, 1.05, 0.8); s.add(b.g); return b; });
    const m = new Boneco({ ...MENINO, max: 11 }); m.g.position.set(0.1, 0, 0.6); s.add(m.g); const pedra = Array.from({ length: 9 }, (_, i) => { const q = caixa(0.6, 0.35, 0.5, i % 2 ? '#c2482f' : '#a83a25', 0, 0, 0, 0.05); s.add(q); return q; });
    const passaro = grupo(caixa(0.3, 0.24, 0.4, '#3d7bf0', 0, 0, 0, 0.08), caixa(0.1, 0.08, 0.14, '#ffd23f', 0, 0, 0.24, 0.02), caixa(0.5, 0.06, 0.24, '#7fa8ff', 0, 0.06, -0.02, 0.02)); s.add(passaro);
    const a = em('cabeça'); cortes.push({ de: em('na') - 0.06, cena: s, quadro: (t, d) => { const n = mix(6.0, 9.2, mola(t, a, 0.4)); m.pose({ t, n, humor: t > a ? 'susto' : 'culpado', fala: fala(t), olha: [Math.sin(t * 5) * 0.8, 0.2], bE: 1.1, bD: 1.1 }); vs.forEach((v, i) => v.pose({ t, n: 1, humor: 'susto', olha: [i ? -0.8 : 0.8, -0.8], queixo: 0.3 }));
      const u = Math.max(0, t - a); pedra.forEach((q, i) => { const an = i * 0.7; if (u <= 0) q.position.set(0, 3.5, 0); else { q.position.set(0.1 + Math.cos(an) * (0.9 + Math.min(u, 0.55) * 3.2), Math.max(4.55, 4.4 + u * 6 - u * u * 11), 0.6 + Math.sin(an) * (0.9 + Math.min(u, 0.55) * 2.2)); q.rotation.set(Math.min(u, 0.6) * 5 + i, i, Math.min(u, 0.6) * 4); } });
      const y = 0.46 + n * 0.5 + 0.98; passaro.position.set(0.1 + Math.cos(t * 6) * 1.1, y + 0.1, 0.6 + Math.sin(t * 6) * 1.1); passaro.rotation.y = -t * 6;
      const k = suave(t, a - 0.15, a + 0.5); return { pos: [1.5 + d * 0.25, mix(2.4, 4.2, k), mix(14.5, 17.5, k)], alvo: [0, mix(1.9, 3.3, k), 0], treme: treme(t, a) * 2.2 }; } }); }

  // 5a. prefeito jurando
  { const s = cena({ raio: 7 }); s.add(casa(-5, -9, '#9ed8c4', '#5b6fb0'), casa(5, -10, '#f6a8b8', '#8a4fa0'), arvore(-2.6, -7.5, 1.2), nuvem(-4, 9, -20, 1.4)); const p = new Boneco(PREF); const fx = caixa(0.86, 0.17, 0.54, '#ffd23f', 0, 0.72, 0, 0.03); fx.rotation.z = 0.45; p.corpo.add(fx); const pl = placa(L.prefeito, 1.6, 0.36, '#2b3350', '#ffd23f'); pl.position.set(0, 0.8, 1.31); s.add(caixa(1.9, 1.15, 0.6, '#a5683c', 0, 0.55, 1.0, 0.06), pl, p.g, caixa(0.08, 0.5, 0.08, '#333', 0.42, 1.25, 1.0, 0.02), caixa(0.16, 0.2, 0.16, '#222', 0.42, 1.52, 1.0, 0.05)); p.g.position.y = 0.42;
    cortes.push({ de: em('o', 2) - 0.06, cena: s, quadro: (t, d) => { const nn = em('nunca', 2); p.pose({ t, n: 1, humor: 'orgulho', fala: fala(t, 'prefeito'), frD: 0.3 + 2.3 * suave(t, em('jura'), em('jura') + 0.25), bD: 0.25, bE: 0.15, vira: Math.sin(d * 2.2) * 0.15, queixo: 0.1 });
      const k = suave(t, nn - 0.1, nn + 0.12); return { pos: [-0.5 + d * 0.12, 1.9, mix(5.1, 3.4, k)], alvo: [0, mix(1.7, 1.9, k), 0], treme: treme(t, nn) }; } }); }
  // 5b. e ele deitado na avenida
  { const s = cena({ raio: 16 }); rua(s, 0); for (let i = -3; i < 6; i++) s.add(casa(i * 6 - 1, -8.6, ['#ffcf6b', '#9ed8c4', '#f6a8b8', '#a9c8ff'][(i + 8) % 4], ['#d2553f', '#5b6fb0', '#8a4fa0', '#3f7f78'][(i + 8) % 4], { h: 3 + (i & 1) }));
    const p = new Boneco(PREF); const eixo = new T.Group(); eixo.add(p.g); p.g.rotation.x = -Math.PI / 2; eixo.rotation.y = Math.PI / 2; eixo.position.set(4, 0.38, 0); eixo.scale.setScalar(1.5); s.add(eixo); const HH = 1.5 * (0.46 + 13 + 0.43);
    const cs = ['#e84b4b', '#ffd23f', '#3d7bf0'].map((c, i) => { const k = carro(c); k.rotation.y = -Math.PI / 2; s.add(k); return k; }); const cone = grupo(caixa(0.7, 0.1, 0.7, '#ff7a2f', 0, 0.05, 0), caixa(0.4, 0.4, 0.4, '#ff7a2f', 0, 0.3, 0), caixa(0.28, 0.3, 0.28, '#fff', 0, 0.62, 0)); 
    for (let i = 0; i < 6; i++) { const c = cone.clone(); c.position.set(3 - i * 4.5, 0.08, 1.5); s.add(c); }
    const v = viz(2); v.g.position.set(-12.5, 0.16, 4.2); v.g.rotation.y = 2.6; s.add(v.g);
    cortes.push({ de: em('ele') - 0.05, cena: s, quadro: (t, d) => { p.pose({ t, n: 26, humor: d > 1.35 ? 'culpado' : 'orgulho', bE: 0.1, bD: 0.1, olha: [d > 1.2 ? 0.8 : 0, 0] }); v.pose({ t, n: 1, humor: 'cinico', bE: 0.9, bD: 0.1 }); const HX = 4 - HH; cs.forEach((c, i) => c.position.set(6 - i * 7 - d * 3.2, 0.07, 2.6)); const k = suave(d, 0.05, 1.5); 
      return { pos: [mix(HX + 0.6, HX - 9, k), mix(6.2, 9.5, k), mix(3.2, 7.5, k)], alvo: [mix(HX, HX + 9, k), 0.6, mix(0.3, -0.5, k)], fov: mix(42, 50, k) }; } }); }

  // 6-8. cozinha: mãe pequenininha, a pergunta, a mentira
  { const s = quarto({ parede: '#ffc9b8', piso: '#d8b48a', w: 7, h: 4.6, d: 6 }); s.add(caixa(6.6, 1.05, 0.8, '#f4f1ea', 0, 0.52, -2.4), caixa(6.7, 0.12, 0.95, '#8a5a33', 0, 1.1, -2.4), caixa(1.0, 0.7, 0.06, '#3a3f48', -1.6, 0.55, -1.98), caixa(1.3, 2.7, 0.9, '#8fd6f5', 2.6, 1.35, -2.2, 0.1), caixa(0.08, 0.8, 0.1, '#fff', 2.1, 1.6, -1.7), caixa(1.5, 1.2, 0.08, '#fff', 0, 2.5, -2.82), caixa(1.3, 1.0, 0.08, '#a8e6ff', 0, 2.5, -2.78, 0.02), caixa(0.6, 0.3, 0.6, '#c23b3b', -1.6, 1.32, -2.4, 0.08));
    const vaso = grupo(caixa(0.3, 0.3, 0.3, '#e07a3f', 0, 0.15, 0), caixa(0.4, 0.4, 0.4, '#4fb54a', 0, 0.48, 0, 0.1)); vaso.position.set(1.2, 1.16, -2.4); s.add(vaso);
    const m = new Boneco(MENINO), i2 = new Boneco(IRMAO), mae = new Boneco({ ...MAE, max: 14 }); m.g.position.set(-1.05, 0, -0.35); i2.g.position.set(1.0, 0, -0.35); mae.g.position.set(0, 0, 0.35); s.add(m.g, i2.g, mae.g);
    const eu = em('eu', 3), eu4 = em('eu', 4), fim = em('igualzinho') + 0.75, g1 = fim + 0.55, g2 = g1 + 0.28, g3 = g2 + 0.24, corta = g3 + 0.3;
    const todos = (t, nm) => { const perg = t >= em('perguntei'); mae.pose({ t, n: nm, humor: t > g1 ? 'susto' : t > fim - 0.1 ? 'culpado' : t > em('eu', 3) - 0.4 && t < eu4 ? 'culpado' : 'feliz', fala: fala(t, 'mae'), olha: t > fim - 0.1 && t < g1 ? [Math.sin((t - fim) * 9) > 0 ? 0.9 : -0.9, 0] : t > eu && t < eu4 - 0.1 ? [t < em('meu') ? -0.9 : 0.9, -0.6] : [0, 0], bE: t > eu4 && t < fim ? 0.9 : 0.1, bD: t > eu4 && t < fim ? 0.9 : 0.1 });
      const olhar = lim((nm - 1) / 4); m.pose({ t, n: 4, humor: t > g1 ? 'susto' : perg ? 'cinico' : 'feliz', fala: fala(t, 'menino'), vira: 0.5, queixo: mix(-0.35, 0.35, olhar), olha: [0.6, mix(0.8, -0.7, olhar)], bE: 0.1, bD: 0.12, inclina: 0 }); i2.pose({ t, n: 3, humor: t > g1 ? 'susto' : perg ? 'orgulho' : 'feliz', vira: -0.5, queixo: mix(-0.3, 0.4, olhar), olha: [-0.6, mix(0.8, -0.7, olhar)], bE: 0.12, bD: 0.1 }); };
    cortes.push({ de: em('só') - 0.1, cena: s, quadro: (t, d) => { todos(t, 1); const k = suave(t, em('pequenininha') - 0.1, em('pequenininha') + 0.5); return { pos: [0.4 - d * 0.1, mix(3.0, 1.75, k), mix(9.4, 5.0, k)], alvo: [0, mix(1.7, 1.15, k), 0] }; } });
    cortes.push({ de: em('aí') - 0.08, cena: s, quadro: (t, d) => { todos(t, 1); return { pos: [1.5, 1.7, 4.4 - d * 0.1], alvo: [-0.75, 2.55, 0], fov: 38 }; } });
    cortes.push({ de: eu - 0.1, cena: s, quadro: (t, d) => { todos(t, 1); return { pos: [0, 2.6 - d * 0.1, 9.0 - d * 0.5], alvo: [0, 1.85, 0] }; } });
    cortes.push({ de: eu4 - 0.3, cena: s, quadro: (t, d) => { todos(t, 1); return { pos: [0.15, 1.6, 4.6 - Math.min(d, 2.4) * 0.35], alvo: [0, 1.05, 0.3] }; } });
    [g1, g2, g3].forEach((g, i) => mais(g, '+1', [0.26, 0.74, 0.3][i], 0.2)); cortes.push({ de: g1 - 0.06, cena: s, quadro: (t, d) => { todos(t, cresce(t, 1, g1, g2, g3) + mola(t, g3 + 0.02, 0.3)); const k = suave(d, 0, 0.7); return { pos: [0.3, mix(2.0, 1.6, k), mix(6.4, 7.8, k)], alvo: [0, mix(1.7, 2.4, k), 0], treme: treme(t, g1, g2, g3) * 1.6 }; } });

    // 9. o telhado vai embora
    const e = cena({ raio: 14 }); rua(e, 8.5); const c = casa(0, 0, '#ffc9b8', '#d2553f', { w: 6, h: 4, d: 5 }); e.add(c, casa(-9, -2, '#9ed8c4', '#5b6fb0'), casa(9, -2, '#ffcf6b', '#8a4fa0'), arvore(-5, 2), arvore(5.2, 1.6, 1.2)); for (let i = 0; i < 9; i++) e.add(nuvem([-5, 5, -3.6, 4.4, -6, 6, -4, 4.2, 0][i], 9 + i * 1.9, i % 2 ? -4 : -6, 1));
    const gi = new Boneco({ ...MAE, max: 44 }); gi.g.scale.setScalar(1.25); e.add(gi.g); const k0 = corta + 0.12; const cacos = Array.from({ length: 14 }, (_, i) => { const q = caixa(0.7, 0.4, 0.6, i % 3 ? '#d2553f' : '#ffc9b8', 0, 0, 0, 0.05); e.add(q); return q; });
    cortes.push({ de: corta, cena: e, quadro: (t) => { const u = Math.max(0, t - k0), n = mix(5, 30, suave(t, k0, k0 + 1.25)); gi.g.visible = true; gi.pose({ t, n, humor: 'susto', bE: 1.4, bD: 1.4, olha: [0, 0.6] }); c.telhado.position.set(u * 2.6, 4 + u * 13 - u * u * 3.2, -u * 4); c.telhado.rotation.set(u * 1.2, u * 1.5, -u * 2);
      cacos.forEach((q, i) => { const an = i * 0.45 * Math.PI; q.visible = u > 0; q.position.set(Math.cos(an) * (1.5 + u * 5), Math.max(0.2, 4 + u * (6 + i % 4 * 1.6) - u * u * 9), Math.sin(an) * (1.2 + u * 5)); q.rotation.set(u * 6 + i, i, u * 5); });
      const y = 1.25 * (0.46 + n * 0.5 + 0.43), k = suave(t, k0 + 0.15, k0 + 1.0); return { pos: [2.2, mix(3.4, y - 1.2, k), mix(17, 9.5, k)], alvo: [0, mix(4.4, y - 0.4, k), 0], treme: 0.05 * Math.exp(-u * 1.5) + (u > 0 ? treme(t, k0) * 2 : 0) }; } });
    // 10. sem telhado, na chuva
    const e2 = cena({ ceu: '#8fa9bd', raio: 9 }); const cv = [caixa(6, 1.8, 0.3, '#ffc9b8', 0, 0.9, 2.5), caixa(6, 3.6, 0.3, '#f0b6a4', 0, 1.8, -2.5), caixa(0.3, 3.3, 5, '#ffc9b8', -3, 1.65, 0), caixa(0.3, 3.3, 5, '#ffc9b8', 3, 1.65, 0)]; e2.add(...cv, casa(-9, -4, '#9ed8c4', '#5b6fb0'), casa(9, -5, '#ffcf6b', '#8a4fa0'), nuvem(-3, 9.5, -7, 1.4), nuvem(4, 10.5, -8, 1.6)); for (const x of [-2.4, -1.2, 0.5, 1.9]) e2.add(caixa(0.7, 0.35, 0.42, '#ffc9b8', x, 1.9, 2.5));
    const a2 = new Boneco(MENINO), b2 = new Boneco(IRMAO), g2m = new Boneco({ ...MAE, max: 44 }); a2.g.position.set(-0.95, 0, 0.9); b2.g.position.set(1.0, 0, 0.9); g2m.g.position.set(0.1, 0, -1.2); g2m.g.scale.setScalar(1.5); e2.add(a2.g, b2.g, g2m.g); const gc = grupo(caixa(0.07, 1.5, 0.07, '#7a4a2b', 0, 0.55, 0, 0.02), caixa(1.7, 0.16, 1.4, '#e6528a', 0, 1.32, 0, 0.06), caixa(1.1, 0.16, 0.95, '#e6528a', 0, 1.46, 0, 0.06)); e2.add(gc);
    const mc = new T.MeshBasicMaterial({ color: '#d5ecff', transparent: true, opacity: 0.75 }); const ch = Array.from({ length: 130 }, () => { const q = new T.Mesh(new T.BoxGeometry(0.03, 0.42, 0.03), mc); e2.add(q); return q; });
    const chuva = t => ch.forEach((q, i) => q.position.set(((i * 37.7) % 100) / 100 * 10 - 5, 11 - ((t * 13 + i * 1.93) % 11), ((i * 61.3) % 100) / 100 * 3.2 - 2.4));
    const cena10 = (t) => { chuva(t); a2.pose({ t, n: 4, humor: t > em('comenta') ? 'feliz' : 'cinico', fala: fala(t), frD: t > em('comenta') && t < em('se') ? 1.7 : 0.1, bE: 0.12, bD: 0.12, olha: t > em('comenta') ? [0, 0] : [Math.sin(t * 2) * 0.4, 0] }); b2.pose({ t, n: 3, humor: 'cinico', olha: [-0.4, 0.2], vira: -0.2, frE: 2.6, bE: 0.05 }); gc.position.set(0.42, 3.05, 1.1); };
    cortes.push({ de: em('gente') - 0.15, cena: e2, quadro: (t, d) => { cena10(t); g2m.pose({ t, n: 30, humor: 'culpado' }); return { pos: [-0.6 + d * 0.3, 4.6, 10.5 - d * 0.6], alvo: [0, 2.6, 0] }; } });
    const cr = em('crescer', 2); mais(cr + 0.1, '+1', 0.75, 0.22); cortes.push({ de: em('comenta') - 0.08, cena: e2, quadro: (t, d) => { cena10(t); a2.pose({ t, n: cresce(t, 4, cr + 0.1), humor: t > cr + 0.1 ? 'susto' : 'feliz', fala: fala(t), frD: 1.2, bD: 0.5, bE: 0.12 }); g2m.pose({ t, n: 30 }); const k = suave(t, cr, cr + 0.35); return { pos: [-0.35, mix(3.2, 3.6, k), mix(6.2, 7.2, k)], alvo: [-0.45, mix(2.35, 2.7, k), 0.6], treme: treme(t, cr + 0.1) }; } });
    var marcas = { g1, g2, g3, k0 };
  }
  for (const b of telas) if (b.de >= marcas.g1 && b.de < marcas.k0) b.ate = Math.min(b.ate, marcas.k0 - 0.14);
  return { cortes, telas };
};
