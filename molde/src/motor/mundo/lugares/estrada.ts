// ESTRADA: estrada de terra serpenteando entre pastos e plantações, cercas, postes de telégrafo, placa e árvores.
import type { Vec2 } from '../../nucleo/tipos';
import { distLinha, montar, ondas, ret, sstep } from './base';
import type { Peca } from './base';

const EIXO: Vec2[] = [[0, 60], [1, 30], [0, 10], [-3, -10], [-1, -30], [5, -55], [12, -80], [14, -120], [8, -200]];
/** x do eixo da estrada na altura z (interpolado) */
const xEixo = (z: number) => {
  for (let i = 0; i < EIXO.length - 1; i++) { const [ax, az] = EIXO[i], [bx, bz] = EIXO[i + 1]; if (z <= az && z >= bz) return ax + (bx - ax) * (az - z) / (az - bz); }
  return 0;
};
const altura = (x: number, z: number) => {
  const d = distLinha([x, z], EIXO);
  const base = 0.6 * ondas(x * 0.2, z * 0.3, 9) + 6 * sstep(-60, -160, z);
  return base + (1.6 * ondas(x, z, 9) + 2.5 * ondas(x * 0.5, z * 0.5, 2) + 14 * sstep(35, 120, Math.abs(x))) * sstep(4, 20, d);
};

const pecas: Peca[] = [
  ['placa', 3.6, 4, -25, 'placa'], ['arvore', -7.5, 2], ['arvore', 8.5, -14], ['arvore', -9, -32], ['arvore', 12, 20], ['arvore', -14, 26],
  ['arvore', 16, -46], ['pinheiro', -18, -58], ['pinheiro', 22, -70], ['arvore', -6, -70], ['pinheiro', 26, 8], ['pinheiro', -26, -8],
  ['carroca', -5.2, -18, 12, 'carroca'], ['fardo-feno', -8, -21, 30], ['fardo-feno', -9, -19.8, 80], ['pedra', 5.4, -4, 30], ['pedra', -4.8, 12, 0, undefined, 0.8],
  ['arbusto', 4.6, 9], ['arbusto', -5.5, -4], ['arbusto', 6.5, -24], ['arbusto', -3.5, 20], ['celeiro', 30, -30, -70], ['casa', -32, 18, 75],
];
// cercas acompanhando a estrada e postes de telégrafo do lado direito
for (let z = 28; z >= -46; z -= 3) {
  const cx = xEixo(z);
  if (z % 9 !== 1) pecas.push(['cerca', cx - 4.6, z, 90]);
  if (z % 12 === 4) pecas.push(['poste-madeira', cx + 5.2, z, 90]);
}

export const estrada = montar({
  nome: 'estrada', descricao: 'estrada de terra no interior, entre pastos, cercas e plantações',
  limites: [-14, -55, 14, 40], horaPadrao: 'tarde', altura,
  marcas: {
    centro: [0, 6], esquerda: [-1.8, 6], direita: [2, 6], frente: [0.5, 15], fundo: [-2, -8], meio: [-0.8, -2.5],
    placa: [2.3, 5.2], curva: [-2.8, -12], carroca: [-3, -16], arvore: [-5.5, 0], longe: [4, -50],
  },
  caminhos: { estrada: EIXO },
  pecas,
  extras: {
    pisoBase: 'grama', terreno: 460,
    pisos: [
      { tipo: 'campo', pontos: [[-60, -36], [-9, -36], [-10, -60], [-60, -60]] },
      { tipo: 'campo', pontos: [[9, 34], [60, 34], [60, 60], [9, 60]] },
      { tipo: 'grama-seca', pontos: ret(10, -10, 60, 20) },
      { tipo: 'terra', pontos: EIXO, largura: 4.5 },
    ],
  },
});
