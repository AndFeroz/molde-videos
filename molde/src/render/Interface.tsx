import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Estado, Plano, Vec3 } from '../motor/nucleo/tipos';
import { projetar } from '../motor/camera/geometria';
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

/** altura real (m) dos bichos em blocos, maiores que o `tamanho` do catálogo (mesmas peças de ALTO_NUM em mundo/blocos/cenario.ts) */
const ALTURA_BLOCOS: Record<string, number> = { gato: 1.2, 'peixe-dourado': 1, bocarra: 8.4, 'bocarra-olhos': 5.3 };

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
    base = [p.cabeca[0], p.cabeca[1] - HH / 2, p.cabeca[2]]; topo = [p.cabeca[0], p.cabeca[1] + HH * (plano.personagens[id].visual.chapeu ? 1 : 0.72), p.cabeca[2]];
  }
  const a = projetar(e.camera, base), b = projetar(e.camera, topo); if (!a || !b) return null;
  // acompanha a tremida da câmera (mundo3d desloca a vista, a imagem anda ao contrário)
  return { x: (b[0] - e.tremida[0]) * 1080, y: (b[1] - e.tremida[1]) * 1920, ref: Math.abs(a[1] - b[1]) * 1920 };
}

export const InterfaceSerie: React.FC<{ plano: Plano; e: Estado; escala: number }> = ({ plano, e, escala: u }) => {
  const p = plano.interface!; const t = e.t;
  const cont = contadorEm(p, t), cartao = cartaoEm(p, t), bot = botoesEm(p, t);
  const etiqueta = p.serie && t < p.serie.t1 ? p.serie : null;
  const legY = (e.legenda?.y ?? 1130 / 1920) * 1920;
  return (
    <AbsoluteFill>
      {p.numeros.map(n => {
        const v = numeroEm(n, t), pos = topoNaTela(plano, e, n.id); if (!v || !pos) return null;
        const tam = Math.min(150, Math.max(54, pos.ref * 0.42)), y = pos.y - tam * 0.62;
        if (pos.x < 0 || pos.x > 1080 || y > 1920) return null;   // fora do quadro
        const meia = tam * (0.1 + 0.32 * v.valor.length);          // meia largura: na beirada o número não é cortado
        const min = etiqueta ? 485 : 330;                          // close: o número desce para não sair da área segura
        const s = v.idade < 0.25 ? 1 + 0.45 * (1 - v.idade / 0.25) : 1;
        return <Faixa key={n.id} x={Math.min(1050 - meia, Math.max(30 + meia, pos.x))} y={Math.max(min, y)} u={u} estilo={{ ...texto(tam, corForca(v.valor), tam * 0.2, u), transform: `scale(${s})` }}>{v.valor}</Faixa>;
      })}
      {etiqueta && (
        <Faixa y={330} u={u} estilo={{ opacity: Math.min(1, (etiqueta.t1 - t) / 0.2), background: 'rgba(23,20,28,0.82)', borderRadius: 26 * u, padding: `${14 * u}px ${34 * u}px` }}>
          <div style={texto(Math.min(46, 1150 / etiqueta.nome.length), '#fff', 0, u)}>{etiqueta.nome}</div>
          <div style={texto(46, AMARELO, 0, u)}>PARTE {etiqueta.parte}</div>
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
