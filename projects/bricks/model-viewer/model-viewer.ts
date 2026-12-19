import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BxButton } from '@voidbrain/bricks/components';
import type * as Three from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/** The part files the viewer reads. */
export type ModelFormat = 'stl' | '3mf' | 'glb';

/** The camera around the model: turn (radians), elevation from the top (radians) and distance. */
export interface OrbitView {
  readonly azimuth: number;
  readonly polar: number;
  readonly distance: number;
}

/** F-043-T02: the format from the file's extension, ignoring case; null for any other file. */
export function modelFormat(fileName: string): ModelFormat | null {
  const ext = fileName.toLowerCase().split('.').pop();
  return ext === 'stl' || ext === '3mf' || ext === 'glb' ? ext : null;
}

const TURN = Math.PI / 12;
const POLE = 0.01;
/**
 * F-043-T02: a key's move of the camera: arrows turn by 15° (never over a pole), + (or =) and − zoom, 0 and Home reset
 * the view; null for any other key.
 */
export function orbitKey(view: OrbitView, key: string): OrbitView | 'reset' | null {
  const polar = (d: number) => Math.min(Math.PI - POLE, Math.max(POLE, view.polar + d));
  switch (key) {
    case 'ArrowLeft':
      return { ...view, azimuth: view.azimuth - TURN };
    case 'ArrowRight':
      return { ...view, azimuth: view.azimuth + TURN };
    case 'ArrowUp':
      return { ...view, polar: polar(-TURN) };
    case 'ArrowDown':
      return { ...view, polar: polar(TURN) };
    case '+':
    case '=':
      return { ...view, distance: view.distance * 0.8 };
    case '-':
      return { ...view, distance: view.distance * 1.25 };
    case '0':
    case 'Home':
      return 'reset';
    default:
      return null;
  }
}

/** three.js and the parts of its add-ons the viewer uses, loaded once on first use (a lazy chunk). */
async function loadThree() {
  const [THREE, { OrbitControls }, { STLLoader }, { ThreeMFLoader }, { GLTFLoader }] =
    await Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js'),
      import('three/addons/loaders/STLLoader.js'),
      import('three/addons/loaders/3MFLoader.js'),
      import('three/addons/loaders/GLTFLoader.js'),
    ]);
  return { THREE, OrbitControls, STLLoader, ThreeMFLoader, GLTFLoader };
}

/**
 * F-043-T02: a part file as a three.js object, Y up (STL and 3MF are Z up, and shaded flat). The viewer draws an STL or
 * 3MF in the theme's model colour and a GLB in its own materials. Rejects a file that does not parse or has no
 * geometry.
 */
export async function parseModel(data: ArrayBuffer, format: ModelFormat): Promise<Three.Object3D> {
  const { THREE, STLLoader, ThreeMFLoader, GLTFLoader } = await loadThree();
  let object: Three.Object3D;
  if (format === 'stl') object = new THREE.Mesh(new STLLoader().parse(data));
  else if (format === '3mf') object = new ThreeMFLoader().parse(data);
  else object = (await new GLTFLoader().parseAsync(data, '')).scene;
  let vertices = 0;
  object.traverse(
    (o) => (vertices += (o as Three.Mesh).geometry?.attributes['position']?.count ?? 0),
  );
  if (!vertices) throw new Error('no geometry');
  if (format !== 'glb') {
    object.rotation.x = -Math.PI / 2;
    // Print files often carry zero normals or none: shade each triangle flat from its own corners.
    object.traverse((o) => {
      const mesh = o as Three.Mesh;
      if (!mesh.geometry) return;
      if (mesh.geometry.index) mesh.geometry = mesh.geometry.toNonIndexed();
      mesh.geometry.computeVertexNormals();
    });
  }
  return object;
}

/** What is drawn: the renderer, scene, camera and controls, made with the first model. */
interface Stage {
  readonly three: Awaited<ReturnType<typeof loadThree>>['THREE'];
  readonly renderer: Three.WebGLRenderer;
  readonly scene: Three.Scene;
  readonly camera: Three.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly material: Three.MeshStandardMaterial;
  model: Three.Object3D | null;
  home: OrbitView;
}

let viewerId = 0;

/**
 * A 3D preview of a part file (F-043-T02, for 🏗️ Blueprints:F-004-T02) on three.js, loaded lazily on first render:
 * `data` (the file's bytes, which the host reads) and `fileName` (its extension picks STL, 3MF or GLB). Orbit, zoom
 * and reset by pointer (drag, wheel or pinch, the Reset view button) and by keys on the focused picture (arrows, + and
 * −, 0 or Home). A file that does not parse, or a browser without WebGL, shows an error, never a blank picture.
 * Colours from the `--bx-model-*` tokens; named by `label`; `aria-busy` while a file is read and drawn.
 */
@Component({
  selector: 'bx-model-viewer',
  host: { '[attr.aria-busy]': 'busy()' },
  imports: [BxButton],
  template: `
    <canvas
      #canvas
      tabindex="0"
      role="img"
      [attr.aria-label]="label()"
      [attr.aria-describedby]="hintId"
      (keydown)="onKey($event)"
    ></canvas>
    @if (error()) {
      <p class="bx-model-viewer-error" role="alert">{{ error() }}</p>
    }
    <div class="bx-model-viewer-bar">
      <span class="bx-model-viewer-hint" [id]="hintId">
        Drag or use the arrow keys to turn, the wheel or + and − to zoom, 0 to reset.
      </span>
      <bx-button size="sm" (pressed)="reset()">Reset view</bx-button>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-rows: minmax(0, 1fr) auto;
      position: relative;
      min-inline-size: 0;
      block-size: 16rem;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-model-bg);
      overflow: hidden;
    }
    canvas {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      touch-action: none;
    }
    canvas:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-model-viewer-error {
      position: absolute;
      inset: 0 0 auto;
      margin: 0;
      padding: var(--bx-space-3);
      color: var(--bx-danger);
      background: var(--bx-model-bg);
    }
    .bx-model-viewer-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2);
      padding: var(--bx-space-1) var(--bx-space-2);
      border-block-start: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-model-viewer-hint {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
    }
  `,
})
export class BxModelViewer {
  readonly label = input.required<string>();
  /** The file's name: its extension picks the format. */
  readonly fileName = input('');
  /** The file's bytes; null shows nothing. */
  readonly data = input<ArrayBuffer | null>(null);

  protected readonly hintId = `bx-model-viewer-hint-${++viewerId}`;
  protected readonly error = signal('');
  /** True while a file is read and drawn. */
  protected readonly busy = signal(false);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly rendered = signal(false);
  private stage: Stage | null = null;

  constructor() {
    let destroyed = false;
    let shown = 0;
    let observer: ResizeObserver | undefined;
    let themeWatch: MutationObserver | undefined;
    afterNextRender(() => {
      // The stage follows its box's size and the theme's model colour.
      if (typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(() => this.resize());
        observer.observe(this.canvas().nativeElement);
      }
      themeWatch = new MutationObserver(() => this.recolour());
      themeWatch.observe(document.documentElement, {
        subtree: true,
        attributeFilter: ['data-bx-theme', 'data-bx-mode', 'data-bx-accent'],
      });
      this.rendered.set(true);
    });
    effect(() => {
      const data = this.data();
      const fileName = this.fileName();
      if (!this.rendered()) return;
      const turn = ++shown;
      this.busy.set(true);
      void this.show(data, fileName)
        .catch((e: Error) => {
          if (turn === shown && !destroyed) this.error.set(e.message);
        })
        .finally(() => {
          if (turn === shown) this.busy.set(false);
        });
    });
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      observer?.disconnect();
      themeWatch?.disconnect();
      this.clearModel();
      this.stage?.controls.dispose();
      this.stage?.material.dispose();
      this.stage?.renderer.dispose();
    });
  }

  /** Back to the view the model opened with. */
  reset(): void {
    if (this.stage) this.place(this.stage.home);
  }

  protected onKey(event: KeyboardEvent): void {
    const stage = this.stage;
    if (!stage) return;
    const s = new stage.three.Spherical().setFromVector3(
      stage.camera.position.clone().sub(stage.controls.target),
    );
    const next = orbitKey({ azimuth: s.theta, polar: s.phi, distance: s.radius }, event.key);
    if (!next) return;
    event.preventDefault();
    this.place(next === 'reset' ? stage.home : next);
  }

  private async show(data: ArrayBuffer | null, fileName: string): Promise<void> {
    this.error.set('');
    this.clearModel();
    if (!data) return;
    const format = modelFormat(fileName);
    if (!format) throw new Error(`${fileName}: not an STL, 3MF or GLB file`);
    let model: Three.Object3D;
    try {
      model = await parseModel(data, format);
    } catch (e) {
      throw new Error(
        `${fileName}: cannot read it as ${format.toUpperCase()} (${(e as Error).message})`,
        { cause: e },
      );
    }
    if (data !== this.data()) return;
    const stage = await this.stageOrNull();
    if (!stage) throw new Error(`${fileName}: read, but this browser cannot draw 3D (no WebGL)`);
    model.traverse((o) => {
      if (format !== 'glb' && o instanceof stage.three.Mesh) o.material = stage.material;
    });
    const box = new stage.three.Box3().setFromObject(model);
    const centre = box.getCenter(new stage.three.Vector3());
    model.position.sub(centre);
    const radius = box.getBoundingSphere(new stage.three.Sphere()).radius || 1;
    stage.scene.add(model);
    stage.model = model;
    const distance = (radius / Math.sin((stage.camera.fov * Math.PI) / 360)) * 1.1;
    stage.camera.near = distance / 100;
    stage.camera.far = distance * 100;
    stage.home = { azimuth: Math.PI / 6, polar: Math.PI / 3, distance };
    this.place(stage.home);
  }

  private async stageOrNull(): Promise<Stage | null> {
    if (this.stage) return this.stage;
    const { THREE, OrbitControls } = await loadThree();
    let renderer: Three.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: this.canvas().nativeElement,
        antialias: true,
        alpha: true,
      });
    } catch {
      return null;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 1000);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2), camera);
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(1, 2, 3);
    camera.add(light);
    const controls = new OrbitControls(camera, this.canvas().nativeElement);
    const material = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.1 });
    this.stage = {
      three: THREE,
      renderer,
      scene,
      camera,
      controls,
      material,
      model: null,
      home: { azimuth: 0, polar: Math.PI / 3, distance: 1 },
    };
    controls.addEventListener('change', () => this.draw());
    this.recolour();
    this.resize();
    return this.stage;
  }

  private place(view: OrbitView): void {
    const stage = this.stage!;
    const offset = new stage.three.Vector3().setFromSphericalCoords(
      view.distance,
      view.polar,
      view.azimuth,
    );
    stage.camera.position.copy(stage.controls.target).add(offset);
    stage.camera.updateProjectionMatrix();
    stage.controls.update();
    this.draw();
  }

  private clearModel(): void {
    const stage = this.stage;
    if (!stage?.model) return;
    stage.scene.remove(stage.model);
    stage.model.traverse((o) => (o as Three.Mesh).geometry?.dispose());
    stage.model = null;
    this.draw();
  }

  private resize(): void {
    const stage = this.stage;
    if (!stage) return;
    const { clientWidth: w, clientHeight: h } = this.canvas().nativeElement;
    if (!w || !h) return;
    stage.renderer.setPixelRatio(window.devicePixelRatio);
    stage.renderer.setSize(w, h, false);
    stage.camera.aspect = w / h;
    stage.camera.updateProjectionMatrix();
    this.draw();
  }

  /** The STL colour from `--bx-model-color`, resolved where the viewer sits. */
  private recolour(): void {
    const stage = this.stage;
    if (!stage) return;
    const probe = document.createElement('span');
    probe.style.color = 'var(--bx-model-color)';
    this.host.append(probe);
    stage.material.color.setStyle(getComputedStyle(probe).color);
    probe.remove();
    this.draw();
  }

  private draw(): void {
    this.stage?.renderer.render(this.stage.scene, this.stage.camera);
  }
}
