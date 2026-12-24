import React from 'react';
// Uma palavra por vez, branca com contorno preto, no meio-baixo (dentro da faixa segura 288–1248 px).
export const LEGENDA_Y = 1130; // px a 1920 (centro da palavra)
export const Legenda: React.FC<{ palavra: string; idade: number; escala: number; y?: number; /** só a série troca a fonte */ fonte?: string }> = ({ palavra, idade, escala, y, fonte }) => {
  const k = Math.min(1, Math.max(0, idade / 0.08));
  const s = 0.86 + 0.14 * k;
  const tam = palavra.length > 9 ? 92 : 108;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: ((y != null ? y * 1920 : LEGENDA_Y) - tam * 0.6) * escala, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        fontFamily: fonte ?? '"Arial Black", "Segoe UI Black", Impact, sans-serif', fontWeight: 900, fontSize: tam * escala, color: '#fff',
        WebkitTextStroke: `${15 * escala}px #0b0a0c`, paintOrder: 'stroke fill', transform: `scale(${s})`, letterSpacing: 1 * escala,
        textShadow: `0 ${6 * escala}px 0 rgba(0,0,0,0.35)`, whiteSpace: 'nowrap',
      }}>{palavra}</div>
    </div>
  );
};
