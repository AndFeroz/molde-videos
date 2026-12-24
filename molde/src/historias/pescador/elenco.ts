// ELENCO DA SÉRIE "O pescador de força 0,1" em blocos. Na historia.ts: import { TICO, NINA, BENTO, BRASA } from '../../molde/src/historias/pescador/elenco'.
// Pipoca, peixe dourado e Bocarra são OBJETOS da cena (gato, peixe-dourado, bocarra) e aceitam `forca`.
import type { VisualEntrada } from '../../motor/historia';

/** aprovado pelo dono em 24/12/2026: não mudar */
export const TICO: VisualEntrada = { corpo: 'magro-alto', roupa: 'camisa-amarela', chapeu: 'touca-vermelha', cabelo: 'cacheado', pele: 'media', estilo: 'blocos', forca: '0,1', blocos: { manga: 'curta', sardas: true, cores: { calca: '#2f68b8', camisa: '#ffc928' } } };
export const NINA: VisualEntrada = { corpo: 'adulto', roupa: 'avental-padeiro', cabelo: 'coque', pele: 'morena', estilo: 'blocos', forca: '5', blocos: { manga: 'curta', cores: { camisa: '#2fb5a8', peca: '#fff4e4', calca: '#7a4a8c', sapato: '#5a2f3a', cabelo: '#5a2a1c', detalhe: '#ff6f91' } } };
export const BENTO: VisualEntrada = { corpo: 'forte', roupa: 'macacao-azul', cabelo: 'careca', barba: true, pele: 'escura', estilo: 'blocos', forca: '50', blocos: { manga: 'curta', cores: { camisa: '#e8e2f0', peca: '#2c56b0', calca: '#2c56b0', sapato: '#3a2620', cabelo: '#5e2f1c', detalhe: '#ffcf3f' } } };
export const BRASA: VisualEntrada = { corpo: 'gordo', roupa: 'casaco-marrom', chapeu: 'quepe', cabelo: 'curto-ruivo', bigode: true, pele: 'clara', estilo: 'blocos', forca: '200', blocos: { enfeites: ['dragonas', 'medalha'], cores: { camisa: '#8a4a30', calca: '#3a3350', sapato: '#241d2c', detalhe: '#ffcf3f', cabelo: '#d8622a', chapeu: '#8a4a30', chapeu2: '#3a2233' } } };
/** entra na parte 3 */
export const MARE: VisualEntrada = { corpo: 'idoso', roupa: 'vestido-azul', cabelo: 'coque', oculos: true, pele: 'clara', estilo: 'blocos', forca: '9', blocos: { cores: { camisa: '#3a7fd8', peca: '#3a7fd8', calca: '#2c5fae', sapato: '#5a2f3a', detalhe: '#fff3e2', cabelo: '#eceaf4' } } };
/** parte 5 em diante: o capitão sem o quepe (o 200 era da plaquinha) */
export const BRASA_CARECA: VisualEntrada = { ...BRASA, chapeu: undefined, cabelo: 'careca', forca: '0,05', blocos: { ...BRASA.blocos, cores: { ...BRASA.blocos!.cores } } };
/** gente da vila (multidão) */
export const LIA: VisualEntrada = { corpo: 'adulto', roupa: 'vestido-florido', cabelo: 'comprido-preto', pele: 'clara', estilo: 'blocos', forca: '3', blocos: { cores: { camisa: '#e0508a', peca: '#e0508a', calca: '#a83a70', sapato: '#3a2233', detalhe: '#fff3e2' } } };
export const TONHO: VisualEntrada = { corpo: 'adulto', roupa: 'xadrez-verde', chapeu: 'palha', cabelo: 'curto', pele: 'morena', estilo: 'blocos', forca: '12', blocos: { cores: { camisa: '#3a9a55', calca: '#5a4632', sapato: '#2b2326' } } };
export const ZECA: VisualEntrada = { corpo: 'magro-alto', roupa: 'camisa-branca', chapeu: 'boina', cabelo: 'curto-loiro', pele: 'clara', estilo: 'blocos', forca: '7', blocos: { cores: { camisa: '#8a5fd0', calca: '#33405f', sapato: '#2b2326' } } };
/** parte 6: o menino que tem 0,1 e é ouvido */
export const MENINO: VisualEntrada = { corpo: 'crianca', roupa: 'camiseta-laranja', cabelo: 'espetado', pele: 'escura', estilo: 'blocos', forca: '0,1', blocos: { manga: 'curta', cores: { camisa: '#ff8a3c', calca: '#2f68b8', sapato: '#ffffff', cabelo: '#2a1c1a' } } };
