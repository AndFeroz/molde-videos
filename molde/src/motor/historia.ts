// API DA HISTÓRIA: a única coisa escrita em cada vídeo (projects/<nome>/historia.ts).
// Tudo é ancorado em PALAVRAS do roteiro. Palavra repetida exige a ocorrência: ["big", 2] (1 = primeira).
import type { Ancora } from './nucleo/palavras';
import type { Vec2 } from './nucleo/util';
import type { NomeAcao, NomeCabelo, NomeChapeu, NomeCorpo, NomeExpressao, NomeExtra, NomeGesto, NomePose, NomeRoupa } from './personagens/catalogo';
import type { AjustesBlocos } from './personagens/blocos/spec';
import type { NomeHora, NomeLugar, NomeObjeto } from './mundo/catalogo';
import type { NomeFx, NomePontual } from './efeitos/catalogo';
import type { NomePlano } from './camera/catalogo';
import type { NomeClima, NomeSom } from './som/catalogo';
import type { InterfaceEntrada } from './interface/serie';

export type { Ancora };
export type ComAlvo<N extends string> = N | `${N}:${string}`;

/** movimento de objeto; uma lista encadeia movimentos (espera = segundos depois da palavra) */
export interface MovObj { /** marca de destino; sem ela, fica na marca onde nasceu */ para?: string; desloca?: [number, number]; sobe?: number; /** altura absoluta (m) no lugar de `sobe` */ nivel?: number; dur?: number; arco?: number; espera?: number }
export interface VisualEntrada {
  corpo: NomeCorpo; roupa?: NomeRoupa; chapeu?: NomeChapeu; cabelo?: NomeCabelo;
  bigode?: boolean; barba?: boolean; oculos?: boolean; pele?: string;
  /** 'blocos' = boneco 3D de blocos; omitido = cartão 2D de sempre */
  estilo?: 'blocos';
  /** só blocos: número de força sobre a cabeça, ex. "0,1" (fixo no vídeo inteiro) */
  forca?: string;
  /** só blocos: ajustes de cores, manga, sardas e proporções */
  blocos?: AjustesBlocos;
}
type PorPersonagem<E extends string, V> = Partial<Record<NoInfer<E>, V>>;

/** posição livre: x/z em metros no lugar. nivel = altura absoluta (m) em vez do chão (nadando, no barco, pendurado). ate = para onde vai durante a cena */
export interface PosLivre { x: number; z: number; nivel?: number; ate?: [number, number]; modo?: 'anda' | 'corre' | /** anda sem mexer as pernas: esqui, arrastado, nado */ 'desliza' }

export interface CenaEntrada<E extends string> {
  /** palavra em que a cena começa (vai até a próxima cena) */
  de: Ancora;
  lugar?: NomeLugar;                    // herda da cena anterior
  hora?: NomeHora;                      // padrão: arco automático claro → escuro → claro
  plano?: NomePlano;                    // padrão: escolhido pelo ritmo
  /** quem a câmera mostra: personagem(ns), "marca:<nome>", "objeto:<id>" ou "fogo" */
  foco?: NoInfer<E> | (NoInfer<E> | `marca:${string}` | `objeto:${string}`)[] | `marca:${string}` | `objeto:${string}` | 'fogo';
  /** onde cada um está: marca, ou [de, para] para andar durante a cena. Omitido: herda. */
  quem?: PorPersonagem<E, string | [string, string] | [string, string, 'corre'] | PosLivre>;
  /** a cena não herda nada da anterior: pessoas, objetos, poses, ações e olhares recomeçam (cada cena descreve tudo) */
  isolada?: boolean;
  /** já está no meio desta ação quando a cena abre (deitado: 'cai', sentado: 'senta', 'agacha') */
  ja?: PorPersonagem<E, NomeAcao>;
  /** tira personagens da cena */
  sai?: NoInfer<E>[];
  segura?: PorPersonagem<E, NomeObjeto | null>;
  rosto?: PorPersonagem<E, NomeExpressao>;
  pose?: PorPersonagem<E, NomePose>;
  olha?: PorPersonagem<E, NoInfer<E> | 'camera' | 'frente' | `marca:${string}` | `objeto:${string}`>;
  fx?: ComAlvo<NomeFx>[];
  /** objetos extras nesta cena (ficam enquanto o lugar não mudar) */
  objetos?: Record<string, { tipo: NomeObjeto; /** marca, ou 'origem' (x/z = desloca) */ em: string; giro?: number; /** altura absoluta (m) no lugar de `sobe` */ nivel?: number; /** só linha e corda-viva: os dois pontos ligados (personagem, "objeto:<id>" ou [x, y, z]) */ liga?: [string | [number, number, number], string | [number, number, number]]; /** barriga da linha (m) */ folga?: number; /** desloca da marca (m, x/z) para ficar mais perto de alguém */ desloca?: [number, number]; /** altura acima do chão (m): em cima/dentro de outro objeto (caixa-grande, mesa) */ sobe?: number; escala?: number; /** só em blocos: número de força sobre o objeto, ex. "0,3" */ forca?: string; /** altura (m) de peça presa na parede, pendurada ou no parapeito (não conta como flutuando) */ alto?: number; /** acompanha este personagem quando ele anda (caminhonete que ele dirige, nuvem que o persegue) */ com?: NoInfer<E>; /** atraso (s) ao acompanhar */ atraso?: number }>;
  /** ninguém troca de expressão sozinho nesta cena (vale só o `rosto` pedido): multidão encarando, momento triste */
  rostoFixo?: boolean;
  /** tira objetos desta cena em diante */
  tira?: string[];
  transicao?: 'corte' | 'chicote' | 'dissolve' | 'glide';
  dof?: boolean;
  /** direção manual da câmera: lado = graus (0 = câmera ao sul olhando para o norte, 90 = a leste, 180 = ao norte), dist = multiplica a distância, alt = sobe/desce (m) */
  camera?: { /** câmera parada num ponto (m), com aproximação lenta; vale sobre todo o resto */ fixa?: { pos: [number, number, number]; alvo: [number, number, number]; fov?: number; rolagem?: number }; lado?: number; dist?: number; alt?: number; /** sobe o ponto mirado (m): gente mais embaixo no quadro, mais fundo em cima */ mira?: number };
}

export interface BatidaEntrada<E extends string> {
  em: Ancora;
  acao?: PorPersonagem<E, ComAlvo<NomeAcao>>;
  rosto?: PorPersonagem<E, NomeExpressao>;
  gesto?: PorPersonagem<E, ComAlvo<NomeGesto>>;
  pose?: PorPersonagem<E, NomePose>;
  extra?: PorPersonagem<E, NomeExtra>;
  olha?: PorPersonagem<E, NoInfer<E> | 'camera' | 'frente' | `marca:${string}` | `objeto:${string}`>;
  segura?: PorPersonagem<E, NomeObjeto | null>;
  /** efeito pontual: "explosao" (no foco) ou "explosao:<personagem|marca>" */
  fx?: ComAlvo<NomePontual> | ComAlvo<NomePontual>[];
  /** objeto da cena que se move: voa/é carregado até a marca (arco = altura do pulo em m) */
  move?: Record<string, MovObj | MovObj[]>;
  /** balança um objeto pendurado (sino) a partir desta palavra */
  balanca?: string;
  /** troca a forma de um objeto da cena: tipo novo, ou sequência [tipo, atraso em s] para animar em passos (martelo descendo) */
  vira?: Record<string, string | [string, number][]>;
  flash?: boolean;
  /** força da tremida 0..1 */
  tremida?: number;
  /** tamanho dos efeitos pontuais desta batida (1 = normal; 3 = explosão grande) */
  fxEscala?: number;
  som?: NomeSom | NomeSom[];
  /** só para leitura (relatórios): o que acontece aqui */
  evento?: string;
}

export interface FalaEntrada<E extends string> { de: Ancora; ate: Ancora; quem: NoInfer<E> }

export interface FogoEntrada<E extends string> {
  /** nasce na ponta da tocha de alguém (na ação "encosta-tocha") ou numa marca */
  nasce: { tocha: NoInfer<E> } | { marca: string; em?: Ancora; /** já queimava há tantos segundos */ antes?: number };
  vento?: Vec2;
  velocidade?: number;
  escala?: number;
  /** quem acende vai riscando uma linha para os dois lados: ate = metros para cada lado, em = segundos para chegar lá */
  faixa?: { ate: number; em: number };
  /** calibra a velocidade: a frente chega nesta marca nesta palavra */
  chega?: { marca: string; em: Ancora; /** arrancada: segundos finais em que a frente dispara (percorre em `corre` s o que levaria 3× mais): choque visível na tela */ corre?: number };
  /** as chamas morrem até esta palavra (acabou o combustível); fica só fumaça e chão preto */
  apaga?: Ancora;
}

export interface HistoriaEntrada<E extends string> {
  titulo: string;
  elenco: Record<E, VisualEntrada>;
  falas?: FalaEntrada<E>[];
  cenas: CenaEntrada<E>[];
  batidas?: BatidaEntrada<E>[];
  fogos?: Record<string, FogoEntrada<E>>;
  legenda?: boolean;
  /** idioma da voz e da transcrição; omitido = inglês */
  idioma?: 'en' | 'pt';
  /** voz da história (Kokoro). Português: pf_dora, pm_alex (padrão), pm_santa */
  voz?: { nome?: string; velocidade?: number };
  /** peças de tela da série: números, contador, etiqueta "parte N", cartões de nome e botões finais. Omitido = tela de sempre */
  interface?: InterfaceEntrada<NoInfer<E>>;
  /** clima da música nos 3 trechos (início, meio, fim) */
  musica?: [NomeClima, NomeClima, NomeClima];
  ritmo?: { composicaoS?: number; creepMin?: number; creepMax?: number; rostoMax?: number; rostoClose?: number; crashIntervaloS?: number };
}

/** marca a história; os tipos dão autocompletar e erro para nome inexistente */
export function historia<const E extends string>(h: HistoriaEntrada<E>): HistoriaEntrada<E> { return h; }
export type HistoriaQualquer = HistoriaEntrada<string>;
