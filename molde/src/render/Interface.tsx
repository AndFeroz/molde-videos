import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Estado, Plano, Vec3 } from '../motor/nucleo/tipos';
import { projetar } from '../motor/camera/geometria';
import { estado } from '../motor/nucleo/estado';
import { ALTURA_BLOCOS } from './alturas';
import { objeto as getObjeto } from '../motor/nucleo/lugares';
import { usaBlocos } from '../motor/mundo/blocos/cenario';
import { corForca } from '../motor/personagens/blocos/spec';
import { botoesEm, cartaoEm, contadorEm, numeroEm } from '../motor/interface/serie';

// Peças de tela da série. Medidas em px a 1080x1920; tudo dentro da faixa segura (y ≥ 288, longe dos botões do app).
export const FONTE = '"Arial Black", "Segoe UI Black", Poppins, "Archivo Black", Impact, sans-serif';
const TINTA = '#17141c';
const VERDE = '#2fbf4f', AMARELO = '#ffc928';
const entra = (idade: number, d = 0.12) => { const k = Math.min(1, Math.max(0, idade / d)); return 1 - (1 - k) ** 3; };
const texto = (tam: number, cor: string, traco: number, u: number): React.CSSProperties => ({
  fontFamily: FONTE, fontWeight: 900, fontSize: tam * u, lineHeight: 1.1, color: cor, whiteSpace: 'nowrap',
  WebkitTextStroke: traco ? `${traco * u}px ${TINTA}` : undefined, paintOrder: 'stroke fill',
});
/** faixa centrada na horizontal com o centro vertical em y */
const Faixa: React.FC<{ y: number; u: number; x?: number; estilo?: React.CSSProperties; children: React.ReactNode }> = ({ y, u, x = 540, estilo, children }) => (
  <div style={{ position: 'absolute', left: x * u, top: y * u, transform: 'translate(-50%, -50%)' }}><div style={{ textAlign: 'center', ...estilo }}>{children}</div></div>
);

/** rostos na tela (centro e meia medida em px): número nenhum pode passar por cima do rosto de outra pessoa */
function rostos(e: Estado) {
  return e.personagens.filter(p => p.visivel).flatMap(p => {
    const HH = (p.desenho as { HH?: number }).HH ?? p.altura / 3.5, c = projetar(e.camera, p.cabeca), b = projetar(e.camera, [p.cabeca[0], p.cabeca[1] - HH / 2, p.cabeca[2]]);
    return c && b ? [{ id: p.id, x: c[0] * 1080, y: c[1] * 1920, m: Math.abs(b[1] - c[1]) * 1920 }] : [];
  }).concat(e.objetos.flatMap(o => { // bichos com rosto (Bolota, peixe): nem o próprio número passa por cima
    if (o.tipo !== 'bolota' && o.tipo !== 'peixe-dourado') return []; const y = o.pos[1] + 0.5 * o.escala, c = projetar(e.camera, [o.pos[0], y, o.pos[2]]), b = projetar(e.camera, [o.pos[0], y - 0.4 * o.escala, o.pos[2]]);
    return c && b ? [{ id: 'rosto:' + o.id, x: c[0] * 1080, y: c[1] * 1920, m: Math.abs(b[1] - c[1]) * 1920 }] : [];
  }));
}
/** desvio do número de cada um na cena (fixo do começo ao fim, para não pular): tenta em cima, para os lados e mais alto */
const desvios = new WeakMap<Plano, Map<number, Record<string, [number, number]>>>();
export function desviosDaCena(plano: Plano, i: number): Record<string, [number, number]> {
  let m = desvios.get(plano); if (!m) desvios.set(plano, m = new Map()); const pronto = m.get(i); if (pronto) return pronto;
  const c = plano.cenas[i], min = c.t0 < (plano.interface!.serie?.t1 ?? 0) ? 485 : 330, e = { ...estado(plano, c.t0 + (c.t1 - c.t0) * 0.8), tremida: [0, 0] as [number, number] }, R = rostos(e), postos: { x: number; y: number; w: number; h: number }[] = [], out: Record<string, [number, number]> = {};
  // primeiro as pessoas, depois os bichos: quem cede o lugar é o número do bicho
  for (const n of [...plano.interface!.numeros].sort((a, b) => +a.id.startsWith('objeto:') - +b.id.startsWith('objeto:'))) {
    const v = numeroEm(n, e.t), pos = topoNaTela(plano, e, n.id); if (!v || !pos) continue;
    const tam = tamanhoNumero(pos.ref), w = meiaLargura(tam, v.valor), h = tam * 0.6; if (pos.x < 0 || pos.x > 1080) continue;
    const [x0, y0] = posto(pos, tam, v.valor, min);
    const livre = (dx: number, dy: number) => R.every(r => r.id === n.id || Math.abs(x0 + dx - r.x) > w + r.m * 1.15 || Math.abs(y0 + dy - r.y) > h + r.m) && postos.every(q => Math.abs(x0 + dx - q.x) > w + q.w || Math.abs(y0 + dy - q.y) > h + q.h) && x0 + dx >= w && x0 + dx <= 1080 - w && y0 + dy >= min;
    const op: [number, number][] = []; for (let i = -40; i <= 40; i++) for (let j = -3; j <= 8; j++) op.push([i * 0.1 * tam, j * 0.5 * tam]);
    op.sort((p, q) => Math.hypot(...p) + (p[1] > 0 ? tam : 0) - Math.hypot(...q) - (q[1] > 0 ? tam : 0));   // o mais perto possível; descer é o último recurso
    const vaga = op.find(o => livre(...o)); if (!vaga && n.id.startsWith('objeto:')) continue;   // sem lugar limpo: o número do bicho não aparece nesta cena
    const [dx, dy] = vaga ?? [0, 0]; out[n.id] = [dx / tam, dy / tam]; postos.push({ x: x0 + dx, y: y0 + dy, w, h });
  }
  m.set(i, out); return out;
}
const meiaLargura = (tam: number, v: string) => tam * (0.08 + [...v].reduce((n, c) => n + (/[.,]/.test(c) ? 0.14 : 0.3), 0));
/** centro do número na tela: nem cortado na beirada, nem fora da área segura */
const posto = (pos: { x: number; y: number }, tam: number, valor: string, min: number): [number, number] => { const meia = meiaLargura(tam, valor); return [Math.min(1050 - meia, Math.max(30 + meia, pos.x)), Math.max(min, pos.y - tam * 0.62)]; };
const tamanhoNumero = (ref: number) => Math.min(150, Math.max(54, ref * 0.42));

/** ponto logo acima da cabeça/objeto na tela, e a altura (px) de referência para o tamanho do número */
function topoNaTela(plano: Plano, e: Estado, id: string): { x: number; y: number; ref: number } | null {
  let base: Vec3, topo: Vec3;
  if (id.startsWith('objeto:')) {
    const o = e.objetos.find(x => x.id === id.slice(7)); if (!o) return null;
    const alt = (usaBlocos(plano) && ALTURA_BLOCOS[o.tipo]) || getObjeto(o.tipo).tamanho[1];
    base = o.pos; topo = [o.pos[0], o.pos[1] + alt * o.escala, o.pos[2]];
  } else {
    const p = e.personagens.find(x => x.id === id); if (!p || !p.visivel) return null;
    const HH = (p.desenho as { HH?: number }).HH ?? p.altura / 3.5;
    base = [p.cabeca[0], p.cabeca[1] - HH / 2, p.cabeca[2]]; topo = [p.cabeca[0], p.cabeca[1] + HH * (plano.personagens[id].visual.chapeu ? 1 : plano.personagens[id].visual.cabelo?.startsWith('coque') ? 1.12 : 0.72), p.cabeca[2]];
  }
  const a = projetar(e.camera, base), b = projetar(e.camera, topo); if (!a || !b) return null;
  // acompanha a tremida da câmera (mundo3d desloca a vista, a imagem anda ao contrário)
  return { x: (b[0] - e.tremida[0]) * 1080, y: (b[1] - e.tremida[1]) * 1920, ref: Math.abs(a[1] - b[1]) * 1920 };
}

/** botão mais votado da parte anterior: aparece, pulsa e estoura em pedaços */
const Vencedor: React.FC<{ v: NonNullable<Plano['interface']>['vencedor'] & {}; t: number; u: number }> = ({ v, t, u }) => {
  const d = t - v.estoura, i = v.cor === 'verde' ? 0 : 1, cor = i ? AMARELO : VERDE, y = 700;
  if (d < 0) return (
    <Faixa y={y} u={u} estilo={{ width: 860 * u, boxSizing: 'border-box', padding: `${42 * u}px ${20 * u}px`, borderRadius: 44 * u, background: cor, border: `${10 * u}px solid #fff`, boxShadow: `0 ${14 * u}px 0 rgba(0,0,0,0.45)`, transform: `scale(${1 + 0.05 * Math.sin((t - v.t0) * 14) + 0.12 * Math.max(0, 1 + d / 0.15)})` }}>
      <div style={texto(Math.min(68, 1080 / v.opcao.length), i ? TINTA : '#fff', i ? 0 : 10, u)}>{v.opcao}</div>
    </Faixa>
  );
  return <>{Array.from({ length: 24 }, (_, k) => {
    const c = k % 8, l = Math.floor(k / 8), vx = (c - 3.5) * 210 + ((k * 37) % 90 - 45), vy = -620 + l * 330 - ((k * 53) % 200), g = 2600, x = 540 + (c - 3.5) * 105 + vx * d * 1.6, yy = y + (l - 1) * 50 + vy * d * 1.3 + g * d * d / 2;
    return <Faixa key={k} x={x} y={yy} u={u} estilo={{ width: 86 * u, height: 48 * u, borderRadius: 12 * u, background: k % 5 === 0 ? '#fff' : cor, border: `${5 * u}px solid #fff`, opacity: Math.min(1, (0.5 - d) / 0.15), transform: `rotate(${(k * 71 % 360) + d * 500 * (k % 2 ? 1 : -1)}deg)` }}>{null}</Faixa>;
  })}</>;
};

export const InterfaceSerie: React.FC<{ plano: Plano; e: Estado; escala: number; partida?: { estados: [Estado, Estado]; quem: [string, string] } }> = ({ plano, e, escala: u, partida }) => {
  const p = plano.interface!; const t = e.t;
  const cont = contadorEm(p, t), cartao = cartaoEm(p, t), bot = botoesEm(p, t);
  const etiqueta = p.serie && t < p.serie.t1 ? p.serie : null;
  const des = partida ? {} : desviosDaCena(plano, e.cena.i);
  const legY = (e.legenda?.y ?? 1130 / 1920) * 1920;
  return (
    <AbsoluteFill>
      {p.escuro?.some(x => t >= x.t0 && t < x.t1) && <AbsoluteFill style={{ backgroundColor: '#05060c' }} />}
      {p.numeros.map(n => {
        const lado = partida ? partida.quem.indexOf(n.id) : -1; if (partida && lado < 0) return null;
        const v = numeroEm(n, t), pos = topoNaTela(plano, partida ? partida.estados[lado] : e, n.id); if (!v || !pos) return null;
        const tam = tamanhoNumero(pos.ref), achou = des[n.id]; if (!achou && !partida && n.id.startsWith('objeto:')) return null;
        const [dx, dy] = achou ?? [0, 0];
        if (pos.x < 0 || pos.x > 1080 || pos.y > 1920) return null;   // fora do quadro
        const min = etiqueta ? 485 : 330;                          // close: o número desce para não sair da área segura
        const [px, py] = posto(pos, tam, v.valor, min);
        const j = p.juntar, alvo = j && !partida && j.quem.includes(n.id) && t >= j.t0 && t < j.fim ? topoNaTela(plano, e, j.para) : null;
        if (j && alvo) { // o número corre em arco até o do herói e some dentro dele
          const k = Math.min(1, (t - j.t0) / (j.t1 - j.t0)) ** 2; if (k >= 1) return null;
          return <Faixa key={n.id} x={px + dx * tam + (alvo.x - px) * k} y={py + dy * tam + (alvo.y - tam * 0.6 - py) * k - 160 * Math.sin(Math.PI * k)} u={u} estilo={texto(tam * (1 - 0.4 * k), corForca(v.valor), tam * 0.2, u)}>{v.valor}</Faixa>;
        }
        const s = v.idade < 0.25 ? 1 + 0.45 * (1 - v.idade / 0.25) : 1;
        return <Faixa key={n.id} x={px + dx * tam} y={py + dy * tam} u={u} estilo={{ ...texto(tam, corForca(v.valor), tam * 0.2, u), textShadow: `0 0 ${tam * 0.35 * u}px rgba(14,22,60,.55)`, transform: `scale(${s})` }}>{v.valor}</Faixa>;
      })}
      {partida && <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 14 * u, marginLeft: -7 * u, background: '#fff', boxShadow: `0 0 ${24 * u}px rgba(0,0,0,.45)` }} />}
      {etiqueta && (
        <Faixa y={330} u={u} estilo={{ opacity: Math.min(1, (etiqueta.t1 - t) / 0.2), background: 'rgba(23,20,28,0.82)', borderRadius: 26 * u, padding: `${14 * u}px ${34 * u}px` }}>
          <div style={texto(Math.min(46, 1150 / etiqueta.nome.length), '#fff', 0, u)}>{etiqueta.nome}</div>
          <div style={texto(46, AMARELO, 0, u)}>{etiqueta.rotulo ?? `PARTE ${etiqueta.parte}`}</div>
        </Faixa>
      )}
      {cont && (
        // na faixa livre junto da legenda, longe do rosto e do número da cabeça
        <Faixa y={legY > 1200 ? legY - 235 : legY + 220} u={u} estilo={{ opacity: Math.min(1, cont.resta / 0.2), transform: `scale(${0.7 + 0.3 * entra(cont.idade)})` }}>
          <div style={texto(Math.min(70, 1250 / cont.titulo.length), '#fff', 14, u)}>{cont.titulo}</div>
          <div style={{ ...texto(190, corForca(cont.valor), 30, u), transform: `scale(${cont.idade < 0.5 ? 1.12 : 1})` }}>{cont.valor}</div>
        </Faixa>
      )}
      {cartao && !cont && !bot && (
        // logo abaixo da legenda; se ela já está embaixo, vai para cima dela
        <Faixa y={legY > 1300 ? legY - 170 : legY + 170} u={u} estilo={{ opacity: Math.min(1, cartao.resta / 0.15), transform: `translateX(${(1 - entra(cartao.idade, 0.18)) * -500 * u}px)`, background: '#fff', borderRadius: 24 * u, borderLeft: `${20 * u}px solid ${AMARELO}`, padding: `${12 * u}px ${36 * u}px`, boxShadow: `0 ${8 * u}px 0 rgba(0,0,0,0.35)` }}>
          <div style={texto(Math.min(68, 1000 / cartao.nome.length), TINTA, 0, u)}>{cartao.nome}</div>
          {cartao.cargo && <div style={{ ...texto(Math.min(40, 1100 / cartao.cargo.length), '#5b5666', 0, u) }}>{cartao.cargo}</div>}
        </Faixa>
      )}
      {p.vencedor && t >= p.vencedor.t0 && t < p.vencedor.estoura + 0.5 && <Vencedor v={p.vencedor} t={t} u={u} />}
      {bot && <AbsoluteFill style={{ backgroundColor: '#000', opacity: 0.58 * entra(bot.idade, 0.3) }} />}
      {bot && bot.opcoes.map((o, i) => {
        const idade = bot.idade - i * 0.15; if (idade < 0) return null;
        const pulso = 1 + 0.025 * Math.sin((bot.idade * 2 + i) * Math.PI);
        return (
          <Faixa key={i} y={730 + i * 220} u={u} estilo={{ width: 860 * u, boxSizing: 'border-box', padding: `${42 * u}px ${20 * u}px`, borderRadius: 44 * u, background: i ? AMARELO : VERDE, border: `${10 * u}px solid #fff`, boxShadow: `0 ${14 * u}px 0 rgba(0,0,0,0.45)`, transform: `scale(${entra(idade, 0.2) * pulso})` }}>
            <div style={texto(Math.min(68, 1080 / o.length), i ? TINTA : '#fff', i ? 0 : 10, u)}>{o}</div>
          </Faixa>
        );
      })}
    </AbsoluteFill>
  );
};
