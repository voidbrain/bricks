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
  untracked,
  viewChild,
} from '@angular/core';
import { BxButton } from '@voidbrain/bricks/components';
import {
  Box3,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Spherical,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { modelFormat, orbitStep, parseModel, type ModelFormat } from './model';

const TURN = Math.PI / 12;

/**
 * A 3D preview of an STL, 3MF or GLB part file with three.js (F-043-T02; Blueprints' preview). Its own entry point,
 * `@voidbrain/bricks/model-viewer`: import it in a `@defer` block or a lazy route so pages without a model never load
 * three.js. Give `src` (a URL) or `data` (the file's bytes) and `fileName` or `format`; `label` names the view. Drag to
 * orbit, wheel or pinch to zoom; with focus on the view the arrow keys turn it, + and − zoom, 0 or Home resets, as does
 * the Reset button. A file that does not parse, or a browser with no WebGL, shows `errorText` as an alert, never an
 * empty canvas. The part is drawn in the accent colour on the sunken surface.
 */
@Component({
  selector: 'bx-model-viewer',
  imports: [BxButton],
  template: `
    <div class="bx-mv">
      @if (error()) {
        <p class="bx-mv-error" role="alert">{{ errorText() }} {{ error() }}</p>
      }
      <div
        class="bx-mv-view"
        role="img"
        tabindex="0"
        [hidden]="!!error()"
        [attr.aria-label]="label()"
        [attr.aria-busy]="loading() ? 'true' : null"
        (keydown)="onKey($event)"
      >
        <canvas #canvas aria-hidden="true"></canvas>
      </div>
      <div class="bx-mv-bar" [hidden]="!!error()">
        <span class="bx-mv-hint">{{ keysHint() }}</span>
        <bx-button size="sm" [disabled]="loading()" (pressed)="reset()">{{ resetLabel() }}</bx-button>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      block-size: 20rem;
    }
    .bx-mv {
      display: flex;
      flex-direction: column;
      block-size: 100%;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      overflow: hidden;
    }
    [hidden] {
      display: none !important;
    }
    .bx-mv-view {
      flex: 1;
      min-block-size: 0;
      cursor: grab;
    }
    .bx-mv-view:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    canvas {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      touch-action: none;
    }
    .bx-mv-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2);
      padding: var(--bx-space-1) var(--bx-space-2);
      border-block-start: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-mv-hint {
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text-muted);
    }
    .bx-mv-error {
      margin: 0;
      padding: var(--bx-space-3);
      border-inline-start: var(--bx-focus-width) solid var(--bx-danger);
    }
  `,
})
export class BxModelViewer {
  /** The view's name for screen readers, in the host's words ("Bracket, 3D preview"). */
  readonly label = input.required<string>();
  /** A URL to fetch the file from. */
  readonly src = input('');
  /** The file's bytes; used instead of `src` when set. */
  readonly data = input<ArrayBuffer | undefined>(undefined);
  /** The file's name, for its format when `format` is unset. */
  readonly fileName = input('');
  readonly format = input<ModelFormat | undefined>(undefined);
  readonly errorText = input('The model cannot be shown.');
  readonly resetLabel = input('Reset view');
  readonly keysHint = input('Drag or use the arrow keys to turn, + and − to zoom, 0 to reset');

  protected readonly loading = signal(true);
  protected readonly error = signal('');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly kind = computed(
    () => this.format() ?? modelFormat(this.fileName() || this.src()),
  );
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private renderer?: WebGLRenderer;
  private controls?: OrbitControls;
  private resizer?: ResizeObserver;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(45, 1, 0.01, 1000);
  private model?: Object3D;
  private home = { position: new Vector3(), target: new Vector3() };
  private run = 0;

  constructor() {
    afterNextRender(() => this.start());
    effect(() => {
      const kind = this.kind(),
        data = this.data(),
        src = this.src();
      untracked(() => void this.load(kind, data, src));
    });
    inject(DestroyRef).onDestroy(() => {
      this.resizer?.disconnect();
      this.controls?.dispose();
      this.renderer?.dispose();
    });
  }

  private start(): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) return;
    try {
      this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      this.error.set('This browser cannot draw 3D (no WebGL).');
      return;
    }
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.scene.add(new HemisphereLight(0xffffff, 0x444444, 2), new DirectionalLight(0xffffff, 2));
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.addEventListener('change', () => this.render());
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(canvas);
    this.resize();
  }

  private async load(
    kind: ModelFormat | undefined,
    data: ArrayBuffer | undefined,
    src: string,
  ): Promise<void> {
    const run = ++this.run;
    if (!data && !src) return;
    this.loading.set(true);
    this.error.set('');
    try {
      if (!kind) throw new Error('Not an STL, 3MF or GLB file.');
      const bytes = data ?? (await this.fetch(src));
      const model = await parseModel(kind, bytes);
      if (run !== this.run) return;
      this.show(model);
      this.loading.set(false);
    } catch (e) {
      if (run !== this.run) return;
      this.error.set(e instanceof Error ? e.message : String(e));
      this.loading.set(false);
    }
  }

  private async fetch(src: string): Promise<ArrayBuffer> {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`The file could not be fetched (${response.status}).`);
    return response.arrayBuffer();
  }

  private show(model: Object3D): void {
    if (this.model) this.scene.remove(this.model);
    const style = getComputedStyle(this.host.nativeElement);
    const accent = new Color(style.getPropertyValue('--bx-accent').trim() || '#888888');
    model.traverse((o) => {
      if (o instanceof Mesh && o.material instanceof MeshStandardMaterial && !o.material.map)
        o.material.color.copy(accent);
    });
    const box = new Box3().setFromObject(model);
    const size = box.getSize(new Vector3()).length() || 1;
    const centre = box.getCenter(new Vector3());
    this.camera.near = size / 100;
    this.camera.far = size * 100;
    this.camera.updateProjectionMatrix();
    this.home = {
      position: centre.clone().add(new Vector3(size, size * 0.8, size)),
      target: centre,
    };
    this.model = model;
    this.scene.add(model);
    this.reset();
  }

  /** Back to the first view of the whole part. */
  reset(): void {
    this.camera.position.copy(this.home.position);
    this.controls?.target.copy(this.home.target);
    this.controls?.update();
    this.render();
  }

  protected onKey(event: KeyboardEvent): void {
    const step = orbitStep(event.key);
    if (!step || !this.controls) return;
    event.preventDefault();
    if (step === 'reset') return this.reset();
    const target = this.controls.target;
    const offset = this.camera.position.clone().sub(target);
    const s = new Spherical().setFromVector3(offset);
    s.theta += step.turn * TURN;
    s.phi = Math.min(Math.PI - 0.01, Math.max(0.01, s.phi + step.tilt * TURN));
    s.radius *= step.zoom > 0 ? 0.8 : step.zoom < 0 ? 1.25 : 1;
    this.camera.position.copy(target).add(new Vector3().setFromSpherical(s));
    this.controls.update();
    this.render();
  }

  private resize(): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas || !this.renderer) return;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  private render(): void {
    this.renderer?.render(this.scene, this.camera);
  }
}
