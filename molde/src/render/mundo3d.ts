// Junta as áreas no browser: só DESENHA o Estado (nenhuma decisão de história aqui).
import * as THREE from 'three';
import type { ContextoRender, Estado, Plano } from '../motor/nucleo/tipos';
import { CAMADA_SEM_TINTA } from '../motor/nucleo/tipos';
import type { Compositor, ModuloAmbiente, ModuloEfeitos, ModuloLugar, ModuloObjeto, ModuloPersonagem } from '../motor/nucleo/render-tipos';
import { construirLugar, criarAmbiente, criarObjeto } from '../motor/mundo/render';
import { criarPersonagem } from '../motor/personagens/render';
import { criarPersonagemBlocos } from '../motor/personagens/blocos/render';
import { construirLugarBlocos, criarObjetoBlocos, usaBlocos } from '../motor/mundo/blocos/cenario';
import { criarEfeitos } from '../motor/efeitos/render';
import { criarCompositor } from '../motor/efeitos/pos';

export class Mundo3D {
  renderer: THREE.WebGLRenderer;
  cena = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 1500);
  ctx: ContextoRender;
  ambiente: ModuloAmbiente;
  efeitos: ModuloEfeitos;
  compositor: Compositor;
  lugares = new Map<string, ModuloLugar>();
  personagens = new Map<string, ModuloPersonagem>();
  objetos = new Map<string, ModuloObjeto>();

  /** história com boneco de blocos: cenário e objetos também saem em blocos (quando existe a versão) */
  blocos: boolean;
  private ceuPintado?: THREE.Object3D;

  constructor(canvas: HTMLCanvasElement, public plano: Plano, largura: number, altura: number) {
    this.ctx = { escalaPx: altura / 1920, largura, altura };
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(largura, altura, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.camera.layers.enable(CAMADA_SEM_TINTA);
    this.ambiente = criarAmbiente(this.cena, this.ctx); this.cena.add(this.ambiente.grupo);
    this.blocos = usaBlocos(plano); this.cena.userData.blocos = this.blocos; this.ceuPintado = this.ambiente.grupo.getObjectByName('nuvens');
    this.efeitos = criarEfeitos(plano, this.ctx); this.cena.add(this.efeitos.grupo);
    this.compositor = criarCompositor(this.renderer, this.ctx);
  }

  private lugar(nome: string) {
    let l = this.lugares.get(nome);
    if (!l) { l = (this.blocos && construirLugarBlocos(nome, this.plano, this.ctx)) || construirLugar(nome, this.plano, this.ctx); this.lugares.set(nome, l); this.cena.add(l.grupo); }
    return l;
  }

  desenhar(e: Estado) {
    for (const [n, l] of this.lugares) l.grupo.visible = n === e.lugar;
    const L = this.lugar(e.lugar); L.grupo.visible = true; L.atualizar(e, this.plano);
    this.ambiente.atualizar(e);
    const nb = L.grupo.userData.neblina as { cor: string; perto: number; longe: number } | undefined, fog = this.cena.fog as THREE.Fog | null; if (nb && fog) { fog.color.set(nb.cor); fog.near = nb.perto; fog.far = nb.longe; }   // debaixo d'água, dentro da boca
    if (this.blocos) this.ceuPintado!.visible = !L.grupo.name.startsWith('lugar-blocos');   // nuvens próprias no cenário em blocos
    const vivos = new Set<string>();
    for (const ep of e.personagens) {
      let m = this.personagens.get(ep.id);
      if (!m) { const pp = this.plano.personagens[ep.id]; m = (pp.visual.estilo === 'blocos' ? criarPersonagemBlocos : criarPersonagem)(pp, this.ctx); this.personagens.set(ep.id, m); this.cena.add(m.grupo); }
      m.grupo.visible = ep.visivel; m.atualizar(ep, e); vivos.add(ep.id);
    }
    for (const [id, m] of this.personagens) if (!vivos.has(id)) m.grupo.visible = false;
    const objs = new Set<string>();
    for (const eo of e.objetos) {
      const chave = `${eo.id}|${eo.tipo}`; let m = this.objetos.get(chave);
      if (!m) { m = (this.blocos && criarObjetoBlocos(eo.tipo)) || criarObjeto(eo.tipo, this.ctx); this.objetos.set(chave, m); this.cena.add(m.grupo); }
      const g = m.grupo; g.visible = true;
      g.position.set(...eo.pos); g.quaternion.set(...eo.quat); g.scale.setScalar(eo.escala);
      const dono = eo.preso ? this.personagens.get(eo.preso) : undefined;
      if (dono?.ajusteMao) { const a = dono.ajusteMao(e.personagens.find(p => p.id === eo.preso)!); g.position.add(new THREE.Vector3(...a)); }
      else if (eo.preso) { // objeto na mão fica 4 cm à frente do cartão (a mão do cartão é desenhada por cima)
        const d = new THREE.Vector3(...e.camera.pos).sub(g.position).setY(0).normalize().multiplyScalar(0.04); g.position.add(d);
      }
      m.atualizar(eo, e); objs.add(chave);
    }
    for (const [id, m] of this.objetos) if (!objs.has(id)) m.grupo.visible = false;
    this.efeitos.atualizar(e, this.plano, this.camera);

    const c = e.camera, cam = this.camera;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo);
    cam.rotateZ(c.rolagem * Math.PI / 180);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500;
    const { largura: W, altura: H } = this.ctx;
    if (e.tremida[0] || e.tremida[1]) cam.setViewOffset(W, H, e.tremida[0] * W, e.tremida[1] * H, W, H); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    this.compositor.renderizar(this.cena, cam, e);
  }

  dispose() { this.renderer.dispose(); }
}
