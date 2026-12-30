// CATÁLOGO DE SONS (dono: tools/som). Cada nome tem um sintetizador em tools/som/sfx.py.
export const SONS = {
  boom: 'explosão grave', acende: 'fogo acendendo (whoosh + estalo)', crepita: 'fogo crepitando (1,5 s)',
  vidro: 'vidro rachando', batida: 'batida na porta (2 toques)', passos: 'passos (4 passos)',
  whoosh: 'passagem rápida', pop: 'pop curto', ding: 'sino/medalha', papel: 'papel/caneta riscando',
  wahwah: 'trombone triste', mastiga: 'mordidas', grito: 'grito cartoon (sem voz)', pulo: 'boing',
  queda: 'baque no chão', agua: 'splash', sino: 'sino de igreja', porta: 'porta rangendo', moeda: 'moedas',
  trovao: 'trovão', vento: 'rajada de vento', risada: 'risadinha cartoon (sintetizada)', apito: 'apito', tic: 'tique de relógio', canto: 'canário cantando (1,2 s)', torcida: 'multidão vibrando (2,6 s)',
} satisfies Record<string, string>;
export const CLIMAS = {
  aventura: 'marcha pizzicato alegre', tensao: 'pulso grave tenso', misterio: 'notas soltas, menor',
  calmo: 'acordes suaves', triunfo: 'maior, metais sintéticos', comico: 'staccato bobo',
} satisfies Record<string, string>;
export type NomeSom = keyof typeof SONS;
export type NomeClima = keyof typeof CLIMAS;
