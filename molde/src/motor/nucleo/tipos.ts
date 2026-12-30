// CONTRATOS entre as áreas do motor. Só o líder (núcleo) altera este arquivo.
// Tudo aqui é serializável (JSON) — o Plano vai para o Remotion por inputProps.
import type { Vec2, Vec3 } from './util';
import type { PlanoInterface } from '../interface/serie';
export type { Vec2, Vec3 };

export const FPS = 30;
export const LARGURA = 1080;
export const ALTURA = 1920;
/** camada three.js dos cartões de personagem e efeitos 2D: o ink do mundo não os contorna */
export const CAMADA_SEM_TINTA = 1;

// ───────────────────────── Tempo / palavras ─────────────────────────
export interface Palavra { w: string; norm: string; s: number; e: number; i: number; frase: number }
export interface Frase { texto: string; s: number; e: number; i: number; palavras: [number, number] }
export interface Tempos {
  palavras: Palavra[];
  frases: Frase[];
  duracao: number;          // s (áudio da voz)
  amp: number[];            // envelope da voz por quadro (30 fps), 0..1
  /** só em vídeo dublado: as palavras faladas (outra língua) para a legenda */
  legenda?: Palavra[];
}

// ───────────────────────── Mundo (dono: motor/mundo) ─────────────────────────
export interface Colisor { tipo: 'caixa'; centro: Vec3; meio: Vec3; giro?: number; nome?: string }
export interface ColisorCil { tipo: 'cilindro'; centro: Vec3; raio: number; altura: number; nome?: string }
export type ColisorQualquer = Colisor | ColisorCil;
export interface Combustivel { nome: string; tipo: 'trigo' | 'mato' | 'madeira' | 'feno' | 'floresta'; poligono: Vec2[]; altura: number }
export interface ObjetoNoLugar { tipo: string; pos: Vec3; giro?: number; escala?: number; id?: string }
/** Dados puros de um lugar (sem three). O desenho fica em construirLugar(). */
export interface DadosLugar {
  nome: string;
  descricao: string;
  interior: boolean;
  /** limites úteis para câmera [xmin, zmin, xmax, zmax] */
  limites: [number, number, number, number];
  marcas: Record<string, Vec2>;           // pontos nomeados no chão (x, z); y = altura()
  caminhos: Record<string, Vec2[]>;       // listas de pontos
  colisores: ColisorQualquer[];           // tudo o que é sólido (casas, paredes, árvores...)
  objetos: ObjetoNoLugar[];               // cenário
  combustiveis: Combustivel[];
  /** marca usada como centro do "plano aberto" */
  centro: string;
  horaPadrao: string;
}
export interface Lugar extends DadosLugar { altura(x: number, z: number): number }

export interface DadosObjeto {
  descricao: string;
  /** largura, altura, profundidade aproximadas (m) — coerente com gente de 1,75 m */
  tamanho: Vec3;
  /** ponto onde a mão segura, no espaço local do objeto (base no chão = [0,0,0], eixo "de pé" = +Y) */
  pega?: Vec3;
  /** ponta útil (chama da tocha, lâmina...) em espaço local */
  ponta?: Vec3;
  /** pode ser segurado na mão */
  portatil: boolean;
  /** emite luz/fogo próprio (tocha, lampião) */
  luz?: { cor: string; intensidade: number; alcance: number };
}

export interface PresetHora {
  ceuTopo: string; ceuHorizonte: string;
  sol: { cor: string; intensidade: number; azimute: number; elevacao: number };
  ambiente: { cor: string; intensidade: number };
  sombra: string;                       // tom das sombras (azul/roxo)
  neblina: { cor: string; perto: number; longe: number };
  exposicao: number;                    // multiplicador antes do tone map
  saturacao: number;
  escuridao: number;                    // 0 dia .. 1 noite (arco de luz)
}
export interface EstadoLuz extends PresetHora { hora: string; dirSol: Vec3 }

// ───────────────────────── Personagens (dono: motor/personagens) ─────────────────────────
export interface Visual {
  corpo: string;            // adulto | crianca | idoso | gordo | magro-alto
  roupa?: string;           // ex.: macacao-azul
  chapeu?: string;          // ex.: palha
  cabelo?: string;
  bigode?: boolean; barba?: boolean; oculos?: boolean;
  pele?: string;            // cor de pele (padrão: branco do estilo)
  estilo?: 'blocos';        // omitido = cartão 2D; 'blocos' = boneco 3D (personagens/blocos)
  forca?: string; liga?: [string | Vec3, string | Vec3]; folga?: number;           // só blocos: número fixo sobre a cabeça ("0,1")
  blocos?: Record<string, unknown>;   // só blocos: ajustes de cores/proporções (AjustesBlocos)
}
export type Mao = 'dir' | 'esq';
/** Linha do tempo de UM personagem, já resolvida em segundos (feita pelo compilar). */
export interface PlanoPersonagem {
  id: string;
  visual: Visual;
  /** onde está: trechos contínuos no tempo. modo 'anda'/'corre' vai de 'de' até 'para' entre t0 e t1. */
  trilha: { t0: number; t1: number; lugar: string; de: Vec2; para: Vec2; modo: 'parado' | 'anda' | 'corre' | 'salta' | 'desliza'; /** altura absoluta (m) em vez do chão */ nivel?: number; rumo?: number;
    /** caminhada em vários trechos (contornando obstáculos): [acelera no início, freia no fim]; padrão [true, true] */
    suave?: [boolean, boolean] }[];
  /** t = instante da PALAVRA (o motor antecipa: a troca acontece 2–4 quadros antes, dentro de uma piscada) */
  rostos: { t: number; expressao: string; auto?: boolean; fixo?: boolean }[];
  extras: { t: number; t1: number; extra: string }[];
  poses: { t: number; pose: string }[];
  /** gesto: 5–6 quadros, termina 0–3 quadros ANTES de t */
  gestos: { t: number; gesto: string; alvo?: string }[];
  olhares: { t: number; alvo: string }[];          // id de personagem, marca, 'camera' ou 'frente'
  segura: { t: number; objeto: string | null; mao: Mao; aceso?: boolean }[];
  acoes: { t: number; acao: string; alvo?: string; alvoPos?: Vec3; /** a ação some neste instante (corte para cena isolada) */ fim?: number; /** só vale a partir daqui (já estava assim quando a cena abriu) */ ini?: number }[];
  falas: { t0: number; t1: number }[];
  presente: { t0: number; t1: number }[];          // cenas em que aparece
}
export interface PontoMao { pos: Vec3; lado?: Vec3; /** direção (unitária) do eixo "de pé" do objeto segurado */ eixo: Vec3 }
export interface EstadoPersonagem {
  id: string;
  visivel: boolean;
  lugar: string;
  pos: Vec3;                 // ponto entre os pés, no chão
  rumo: number;              // para onde está virado (rad, 0 = +Z, PI/2 = +X)
  altura: number;            // m
  cabeca: Vec3;              // centro da cabeça (mundo) — foco da câmera e do DOF
  olhos: Vec3;
  pes: [Vec3, Vec3];         // mundo
  apoio: [boolean, boolean]; // pé plantado?
  maos: { dir: PontoMao; esq: PontoMao };
  segura: { objeto: string; mao: Mao; aceso: boolean } | null;
  expressao: string;
  extras: string[];
  falando: boolean;
  modo: 'parado' | 'anda' | 'corre' | 'salta' | 'desliza';
  gesto: string | null;
  /** dados do desenho, privados do módulo personagens (esqueleto 2D, boca, piscada...) */
  desenho: Record<string, unknown>;
}

// ───────────────────────── Objetos em cena ─────────────────────────
export interface EstadoObjeto {
  id: string; tipo: string; lugar: string;
  pos: Vec3;                 // ponto de base do objeto (origem local) no mundo
  quat: [number, number, number, number];
  escala: number;
  preso?: string;            // id do personagem que segura
  aceso?: boolean;
  forca?: string; liga?: [string | Vec3, string | Vec3]; folga?: number;            // só cenário em blocos: número sobre o objeto (gato, monstro)
  ponta?: Vec3;              // ponta no mundo (se o objeto tiver)
}

// ───────────────────────── Efeitos (dono: motor/efeitos) ─────────────────────────
export interface DefFogo {
  id: string;
  /** de onde nasce */
  origem: { marca?: string; pos?: Vec3 };
  t0: number;
  velocidade: number;         // m/s base
  vento: Vec2;                // direção+força (0..1) para onde o fogo corre mais
  escala: number;             // altura da chama (1 = normal; 3 = incêndio)
  faixa?: { ate: number; em: number }; // acende uma linha em x: até ± metros, em tantos segundos
  apaga?: number;                   // instante em que as chamas deste fogo terminam de morrer (sem combustível)
  chega?: { pos: Vec2; t: number; corre?: number }; // calibra a velocidade para chegar nesse ponto nesse instante
  combustivel?: string;       // nome do combustível em que nasce (ou qualquer)
}
export interface FogoPlano {
  grade: { x0: number; z0: number; passo: number; nx: number; nz: number };
  /** instante em que o fogo chega em cada célula (1e9 = nunca); índice = iz*nx+ix */
  chegada: number[];
  /** qual fogo (índice em defs) queimou a célula; -1 = nenhum */
  fonte: number[];
  /** altura do combustível por célula (0 = sem combustível) */
  altura: number[];
  queima: number;             // s que uma célula fica em chamas
  defs: DefFogo[];
}
export interface Chama { pos: Vec3; tam: number; fase: number; fonte: number }
export interface EstadoEfeitos {
  chamas: Chama[];            // base da chama em pos (sempre acima do combustível)
  luzesFogo: { pos: Vec3; cor: string; intensidade: number; alcance: number }[];
  clima: { chuva: number; neve: number };
  /** efeitos pontuais ativos (explosão, estrelas, poeira, brilho...) */
  pontuais: { tipo: string; pos: Vec3; t0: number; idade: number; escala: number }[];
}

// ───────────────────────── Câmera (dono: motor/camera) ─────────────────────────
export interface EstadoCamera {
  pos: Vec3; alvo: Vec3; fov: number; rolagem: number;
  /** desfoque de lente: distância de foco (m) e força (px a 1080) */
  dof: { foco: number; forca: number } | null;
  plano: string;
}

// ───────────────────────── Plano compilado ─────────────────────────
export interface CenaPlano {
  i: number; t0: number; t1: number;
  lugar: string; hora: string;
  plano: string;                         // tipo de plano
  foco: string[];                        // ids de personagens ou 'marca:<nome>' / 'objeto:<id>'
  transicao: 'auto' | 'corte' | 'chicote' | 'dissolve' | 'glide';
  fx: string[];
  dof: boolean | null;                   // null = automático
  ancora: string;                        // texto da âncora (para relatórios)
  camera?: { fixa?: { pos: Vec3; alvo: Vec3; fov?: number; rolagem?: number }; lado?: number; dist?: number; alt?: number; mira?: number }; // direção manual (lado em graus)
}
export interface EventoPlano {
  t: number;
  tipo: 'flash' | 'tremida' | 'som' | 'fx' | 'evento';
  valor: string;
  forca?: number;
  pos?: Vec3;
  ancora?: string;
}
/** chave = um 'rig' de câmera que vale a partir de t; a troca da chave anterior para esta leva dur s (corte = sem transição).
 *  rel: pos/alvo são relativos ao chão do personagem (acompanha quem anda). ease: sss = glide suave, out = arrancada que freia. */
export interface ChaveCamera { t: number; pos: Vec3; alvo: Vec3; fov: number; rolagem: number; corte: boolean; dur: number; rel?: string; ease?: 'sss' | 'out'; creep?: number; /** fração máxima que o creep aproxima (limite do rosto) */ creepAte?: number }
export interface TomadaPlano { cena: number; t0: number; t1: number; chaves: ChaveCamera[]; creep: number; dof: { alvo: string; forca: number } | null; avisos: string[]; transicao: 'corte' | 'chicote' | 'dissolve' | 'glide'; plano: string; foco: string[] }

export interface Plano {
  versao: 1;
  titulo: string;
  fps: number; largura: number; altura: number;
  duracao: number; quadros: number;
  tempos: Tempos;
  personagens: Record<string, PlanoPersonagem>;
  cenas: CenaPlano[];
  eventos: EventoPlano[];
  objetosCena: { id: string; tipo: string; lugar: string; pos: Vec3; giro: number; alto?: number; balanca?: number[]; t0: number; t1: number; escala: number; forca?: string; liga?: [string | Vec3, string | Vec3]; folga?: number; marca: Vec2; mov?: { t0: number; t1: number; de: Vec3; para: Vec3; arco: number }[]; vira?: { t: number; tipo: string }[] }[];
  fogo: FogoPlano | null;
  tomadas: TomadaPlano[];
  luz: { t: number; hora: string }[];    // arco de luz (troca com transição curta)
  legenda: boolean;
  interface?: PlanoInterface;             // só nas histórias em série
  musica: string[];                       // clima por trecho (3)
  /** rostoMax: maior fração da altura do quadro que um rosto pode ocupar; rostoClose: tamanho do rosto no close (abaixo do máximo, sobra para o creep); crashIntervaloS: distância mínima entre crash-zooms */
  ritmo: { composicaoS: number; creepMin: number; creepMax: number; rostoMax: number; rostoClose: number; crashIntervaloS: number };
}

export interface Estado {
  t: number; quadro: number;
  cena: CenaPlano;
  lugar: string;
  luz: EstadoLuz;
  camera: EstadoCamera;
  personagens: EstadoPersonagem[];
  objetos: EstadoObjeto[];
  efeitos: EstadoEfeitos;
  flash: number;                          // 0..1 (branco por cima)
  tremida: Vec2;                          // deslocamento em fração da tela
  dissolve: number;                       // 0..1 mistura com a cena anterior (render)
  legenda: { palavra: string; idade: number; /** centro da palavra (0..1 da altura do quadro), escolhido por cena para não tapar rosto */ y?: number } | null;
}

// ───────────────────────── Interfaces de render (browser) ─────────────────────────
// Cada área exporta uma fábrica; o núcleo (src/render/Cena.tsx) só chama estas.
export interface ContextoRender {
  /** fator de escala de pixel: altura do quadro / 1920 */
  escalaPx: number;
  largura: number; altura: number;
}
