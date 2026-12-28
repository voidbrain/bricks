import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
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

/** F-043-T06: every word `bx-model-viewer` shows of its own, in the host's language; English by default. */
export interface ModelViewerLabels {
  /** The line under the picture: how to turn, zoom and reset by pointer and keys. */
  readonly hint: string;
  /** The button that brings the first view back ("Reset view"). */
  readonly reset: string;
  /** After the name of a file of another kind ("not an STL, 3MF or GLB file"). */
  readonly wrongKind: string;
  /** After the file's name, before its format and the reason ("cannot read it as"). */
  readonly unreadable: string;
  /** After the name of a file it read in a browser without WebGL. */
  readonly noWebGl: string;
  /** Reason: the file has no geometry. */
  readonly noGeometry: string;
  /** Reason: a 3MF with too many zip entries; their number follows. */
  readonly tooManyEntries: string;
  /** Reason: a 3MF too large once unpacked; its size in MB follows. */
  readonly tooLarge: string;
  /** Reason: a GLB that names a file outside it; that file's address follows. */
  readonly outsideFile: string;
}

const MODEL_VIEWER_LABELS: ModelViewerLabels = {
  hint: 'Drag or use the arrow keys to turn, the wheel or + and − to zoom, 0 to reset.',
  reset: 'Reset view',
  wrongKind: 'not an STL, 3MF or GLB file',
  unreadable: 'cannot read it as',
  noWebGl: 'read, but this browser cannot draw 3D (no WebGL)',
  noGeometry: 'no geometry',
  tooManyEntries: 'too many entries',
  tooLarge: 'too large to unpack',
  outsideFile: 'names an outside file, not read',
};

/** An error the viewer words itself: its message is the English one, `say` gives it in the host's words. */
class ModelError extends Error {
  constructor(
    readonly say: (words: ModelViewerLabels) => string,
    options?: ErrorOptions,
  ) {
    super(say(MODEL_VIEWER_LABELS), options);
  }
}

/** An error in the host's words when the viewer worded it, else (three.js's own) its message as it is. */
const inWords = (e: unknown, words: ModelViewerLabels) =>
  e instanceof ModelError ? e.say(words) : (e as Error).message;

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
  const [
    THREE,
    { OrbitControls },
    { STLLoader },
    { ThreeMFLoader },
    { GLTFLoader },
    { unzipSync },
  ] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/loaders/STLLoader.js'),
    import('three/addons/loaders/3MFLoader.js'),
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/fflate.module.js'),
  ]);
  return { THREE, OrbitControls, STLLoader, ThreeMFLoader, GLTFLoader, unzipSync };
}

/** A 3MF is a zip: at most this many entries and this many unpacked bytes, as its directory declares them. */
const ZIP_MAX_ENTRIES = 1000;
const ZIP_MAX_BYTES = 256 * 1024 * 1024;

/**
 * F-043-T02: a part file as a three.js object, Y up (STL and 3MF are Z up, and shaded flat). The viewer draws an STL or
 * 3MF in the theme's model colour and a GLB in its own materials. Rejects a file that does not parse or has no
 * geometry, a 3MF over the unpack limits, and a GLB that names an outside file (a buffer or texture URL: fetching it
 * would tell another server the file was opened); only data: and blob: URLs inside it are read.
 */
export async function parseModel(data: ArrayBuffer, format: ModelFormat): Promise<Three.Object3D> {
  const { THREE, STLLoader, ThreeMFLoader, GLTFLoader, unzipSync } = await loadThree();
  let object: Three.Object3D;
  if (format === 'stl') object = new THREE.Mesh(new STLLoader().parse(data));
  else if (format === '3mf') {
    let entries = 0;
    let bytes = 0;
    // A first pass reads only the zip's directory: the filter refuses every entry, so nothing is unpacked.
    unzipSync(new Uint8Array(data), {
      filter: (file) => {
        entries++;
        bytes += file.originalSize;
        return false;
      },
    });
    if (entries > ZIP_MAX_ENTRIES) throw new ModelError((w) => `${w.tooManyEntries} (${entries})`);
    if (bytes > ZIP_MAX_BYTES)
      throw new ModelError((w) => `${w.tooLarge} (${Math.ceil(bytes / 1024 / 1024)} MB)`);
    object = new ThreeMFLoader().parse(data);
  } else {
    const outside: string[] = [];
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      if (/^(data|blob):/.test(url)) return url;
      outside.push(url);
      return 'data:,';
    });
    let scene: Three.Object3D | undefined;
    let failure: unknown;
    try {
      scene = (await new GLTFLoader(manager).parseAsync(data, '')).scene;
    } catch (e) {
      failure = e;
    }
    if (outside.length) throw new ModelError((w) => `${w.outsideFile}: ${outside[0]}`);
    if (!scene) throw failure;
    object = scene;
  }
  let vertices = 0;
  object.traverse(
    (o) => (vertices += (o as Three.Mesh).geometry?.attributes['position']?.count ?? 0),
  );
  if (!vertices) throw new ModelError((w) => w.noGeometry);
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
 * Colours from the `--bx-model-*` tokens; named by `label`; `aria-busy` while a file is read and drawn. Its own words
 * come from `labels` (English by default); the reason three.js gives for a file it cannot parse stays in English.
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
    @if (errorText()) {
      <p class="bx-model-viewer-error" role="alert">{{ errorText() }}</p>
    }
    <div class="bx-model-viewer-bar">
      <span class="bx-model-viewer-hint" [id]="hintId">{{ words().hint }}</span>
      <bx-button size="sm" (pressed)="reset()">{{ words().reset }}</bx-button>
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
  /** The viewer's own words, in the host's language; English by default. */
  readonly labels = input<Partial<ModelViewerLabels>>({});

  protected readonly hintId = `bx-model-viewer-hint-${++viewerId}`;
  protected readonly words = computed(() => ({ ...MODEL_VIEWER_LABELS, ...this.labels() }));
  private readonly error = signal<unknown>(null);
  /** What went wrong, in the words of now: a change of language changes a line already shown. */
  protected readonly errorText = computed(() => {
    const e = this.error();
    return e ? inWords(e, this.words()) : '';
  });
  /** True while a file is read and drawn. */
  protected readonly busy = signal(false);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly rendered = signal(false);
  private stage: Stage | null = null;
  private destroyed = false;

  constructor() {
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
        .catch((e: unknown) => {
          if (turn === shown && !this.destroyed) this.error.set(e);
        })
        .finally(() => {
          if (turn === shown) this.busy.set(false);
        });
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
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
    this.error.set(null);
    this.clearModel();
    if (!data) return;
    const format = modelFormat(fileName);
    if (!format) throw new ModelError((w) => `${fileName}: ${w.wrongKind}`);
    let model: Three.Object3D;
    try {
      model = await parseModel(data, format);
    } catch (e) {
      throw new ModelError(
        (w) => `${fileName}: ${w.unreadable} ${format.toUpperCase()} (${inWords(e, w)})`,
        { cause: e },
      );
    }
    // A viewer destroyed, or given another file, while this one was read draws nothing (and makes no renderer).
    if (this.destroyed || data !== this.data()) return;
    const stage = await this.stageOrNull();
    if (this.destroyed) return;
    if (!stage) throw new ModelError((w) => `${fileName}: ${w.noWebGl}`);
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
    if (this.destroyed) return null;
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
    // Geometry, and a GLB's own materials with their textures; the theme's material stays for the next model.
    stage.model.traverse((o) => {
      const mesh = o as Three.Mesh;
      mesh.geometry?.dispose();
      const materials = [mesh.material ?? []].flat() as Three.Material[];
      for (const material of materials) {
        if (material === stage.material) continue;
        for (const value of Object.values(material))
          if (value instanceof stage.three.Texture) value.dispose();
        material.dispose();
      }
    });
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
