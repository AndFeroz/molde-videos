// HORAS do dia (dados puros). Luz quente, sombras azuis/roxas, neblina = cor do horizonte, nada de preto esmagado.
// azimute: graus a partir de +Z (atrás da câmera padrão, que olha para -Z) indo para +X (direita da tela).
//   ~130° = sol de lado-trás vindo da direita (dia do workflow); ~175° = contraluz baixo (pôr do sol atrás do morro).
import type { PresetHora } from '../nucleo/tipos';

export const HORAS = {
  manha: {
    ceuTopo: '#3f86e0', ceuHorizonte: '#fcd6a8',
    sol: { cor: '#ffe9c8', intensidade: 1.25, azimute: 105, elevacao: 24 },
    ambiente: { cor: '#a9b8dc', intensidade: 0.62 }, sombra: '#6170b4',
    neblina: { cor: '#fcd6a8', perto: 55, longe: 650 }, exposicao: 1, saturacao: 1.06, escuridao: 0,
  },
  tarde: {
    ceuTopo: '#3477d4', ceuHorizonte: '#a6c9f2',
    sol: { cor: '#fff3e0', intensidade: 1.35, azimute: 130, elevacao: 48 },
    ambiente: { cor: '#9fb2d8', intensidade: 0.6 }, sombra: '#5262a8',
    neblina: { cor: '#a6c9f2', perto: 60, longe: 720 }, exposicao: 1, saturacao: 1.08, escuridao: 0,
  },
  'por-do-sol': {
    ceuTopo: '#6a4f8c', ceuHorizonte: '#ffc47c',
    sol: { cor: '#ffab5e', intensidade: 1.45, azimute: 172, elevacao: 9 },
    ambiente: { cor: '#8a6fae', intensidade: 0.55 }, sombra: '#4a4688',
    neblina: { cor: '#f6a874', perto: 60, longe: 560 }, exposicao: 1, saturacao: 1.1, escuridao: 0.35,
  },
  noite: {
    ceuTopo: '#0d1a44', ceuHorizonte: '#2f4f96',
    sol: { cor: '#a9bcff', intensidade: 0.6, azimute: 210, elevacao: 38 },
    ambiente: { cor: '#3a4f96', intensidade: 0.7 }, sombra: '#22336e',
    neblina: { cor: '#25417f', perto: 40, longe: 380 }, exposicao: 1.1, saturacao: 1.0, escuridao: 1,
  },
  tempestade: {
    ceuTopo: '#2f3a52', ceuHorizonte: '#77839a',
    sol: { cor: '#c9d3e6', intensidade: 0.75, azimute: 120, elevacao: 50 },
    ambiente: { cor: '#65728e', intensidade: 0.72 }, sombra: '#36405e',
    neblina: { cor: '#6e7a90', perto: 25, longe: 260 }, exposicao: 1.05, saturacao: 0.9, escuridao: 0.7,
  },
} satisfies Record<string, PresetHora>;
