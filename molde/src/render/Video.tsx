import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Estado, Plano } from '../motor/nucleo/tipos';
import { estado } from '../motor/nucleo/estado';
import { Mundo3D } from './mundo3d';
import { Legenda } from './Legenda';
import { FONTE, InterfaceSerie } from './Interface';
import { ladoDividido } from './dividida';
import { LEGENDA_NOS_BOTOES, botoesEm, divididaEm } from '../motor/interface/serie';

export interface PropsVideo { planoUrl?: string; plano?: Plano; quadros?: number; [k: string]: unknown }

const cache: Record<string, Plano> = {};
function usePlano(props: PropsVideo): Plano | null {
  const url = props.planoUrl;
  const [p, setP] = useState<Plano | null>(props.plano ?? (url ? cache[url] ?? null : null));
  const [h] = useState(() => (p ? null : delayRender('plano')));
  useEffect(() => {
    if (p || !url) return;
    fetch(staticFile(url)).then(r => r.json()).then((j: Plano) => { cache[url] = j; setP(j); if (h !== null) continueRender(h); })
      .catch(err => { console.error('plano', err); });
  }, []);
  return p;
}

export const Video: React.FC<PropsVideo> = (props) => {
  const plano = usePlano(props);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const refAnt = useRef<HTMLCanvasElement>(null);
  const mundo = useRef<Mundo3D | null>(null);
  const t = frame / fps;
  const e = plano ? estado(plano, t) : null;
  const div = e && plano?.interface ? divididaEm(plano.interface, t) : null;
  const lados = div ? ([0, 1] as const).map(k => ladoDividido(e!, div.quem[k], k, t - div.t0)) : null;
  const partida = lados?.[0] && lados[1] ? (lados as [Estado, Estado]) : null;
  useLayoutEffect(() => {
    if (!plano || !ref.current || !e) return;
    if (!mundo.current) mundo.current = new Mundo3D(ref.current, plano, width, height);
    if (partida && refAnt.current) { // tela dividida: lado direito na tela de baixo, esquerdo copiado por cima
      mundo.current.desenhar(partida[0]);
      const c2 = refAnt.current.getContext('2d')!; c2.clearRect(0, 0, width, height); c2.drawImage(ref.current, 0, 0, width / 2, height, 0, 0, width / 2, height);
      mundo.current.desenhar(partida[1]); return;
    }
    if (e.dissolve > 0 && refAnt.current) {
      // dissolve na troca de lugar: último quadro da cena anterior por cima, sumindo
      const ant = plano.cenas[e.cena.i - 1];
      mundo.current.desenhar(estado(plano, ant.t1 - 1 / fps));
      const c2 = refAnt.current.getContext('2d')!; c2.clearRect(0, 0, width, height); c2.drawImage(ref.current, 0, 0);
    }
    mundo.current.desenhar(e);
  });
  useEffect(() => () => mundo.current?.dispose(), []);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={ref} width={width} height={height} style={{ width: '100%', height: '100%' }} />
      <canvas ref={refAnt} width={width} height={height} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: partida ? 1 : e?.dissolve ?? 0 }} />
      {e && e.flash > 0 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: e.flash }} />}
      {e && plano?.interface && <InterfaceSerie plano={plano} e={e} partida={partida && div ? { estados: partida, quem: div.quem } : undefined} escala={height / 1920} />}
      {e?.legenda && <Legenda palavra={e.legenda.palavra} idade={e.legenda.idade} y={plano?.interface && botoesEm(plano.interface, t) ? LEGENDA_NOS_BOTOES : e.legenda.y} fonte={plano?.interface ? FONTE : undefined} escala={height / 1920} />}
    </AbsoluteFill>
  );
};
