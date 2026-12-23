import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  afterNextRender,
  computed,
  contentChildren,
  inject,
  input,
  linkedSignal,
  model,
  signal,
} from '@angular/core';
import { BxTabPanel, BxTabs, type TabItem } from './tabs';

/** A window's place as fractions (0–1) of the layout's area; the layout comes in and goes out as these. */
export interface WindowRect {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A rectangle in pixels of the area. */
export interface PxRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface AreaSize {
  readonly width: number;
  readonly height: number;
}

export type WindowEdge = 'left' | 'right' | 'top' | 'bottom';

/** F-037-T02: the tiling presets: `one` column, `side` by side in one row, `grid` two by two (more rows past four). */
export type WindowPreset = 'one' | 'side' | 'grid';
export const WINDOW_PRESETS: readonly WindowPreset[] = ['one', 'side', 'grid'];

const EPSILON = 0.5;

const overlapsPx = (a: PxRect, b: PxRect) =>
  a.x < b.x + b.width - EPSILON &&
  b.x < a.x + a.width - EPSILON &&
  a.y < b.y + b.height - EPSILON &&
  b.y < a.y + a.height - EPSILON;

const clampInto = (r: PxRect, area: AreaSize): PxRect => ({
  ...r,
  x: Math.min(Math.max(r.x, 0), Math.max(area.width - r.width, 0)),
  y: Math.min(Math.max(r.y, 0), Math.max(area.height - r.height, 0)),
});

/** The edges another edge may snap to on one axis: the area's ends and every other window's two edges. */
function lines(others: readonly PxRect[], area: AreaSize, axis: 'x' | 'y'): number[] {
  const size = axis === 'x' ? 'width' : 'height';
  return [0, area[size], ...others.flatMap((o) => [o[axis], o[axis] + o[size]])];
}

/** The shift (≤ `snap`) that brings the nearer of `edges` onto a line; 0 when none is close enough. */
function snapShift(edges: readonly number[], targets: readonly number[], snap: number): number {
  let best = 0;
  let bestDistance = snap + 1;
  for (const e of edges)
    for (const t of targets) {
      const d = Math.abs(t - e);
      if (d <= snap && d < bestDistance) {
        best = t - e;
        bestDistance = d;
      }
    }
  return best;
}

/** A moved window, snapped: each axis shifts by the smallest move that puts one of its edges on a line within `snap`. */
export function snapMove(
  r: PxRect,
  others: readonly PxRect[],
  area: AreaSize,
  snap: number,
): PxRect {
  const dx = snapShift([r.x, r.x + r.width], lines(others, area, 'x'), snap);
  const dy = snapShift([r.y, r.y + r.height], lines(others, area, 'y'), snap);
  return clampInto({ ...r, x: r.x + dx, y: r.y + dy }, area);
}

/** A resized window, snapped: only the dragged edge moves onto a line within `snap`. */
export function snapEdge(
  r: PxRect,
  edge: WindowEdge,
  others: readonly PxRect[],
  area: AreaSize,
  snap: number,
): PxRect {
  const axis = edge === 'left' || edge === 'right' ? 'x' : 'y';
  const size = axis === 'x' ? 'width' : 'height';
  const at = edge === 'left' || edge === 'top' ? r[axis] : r[axis] + r[size];
  const d = snapShift([at], lines(others, area, axis), snap);
  if (!d) return r;
  return edge === 'left' || edge === 'top'
    ? { ...r, [axis]: r[axis] + d, [size]: r[size] - d }
    : { ...r, [size]: r[size] + d };
}

/**
 * Drags `id`'s `edge` by `delta` px; every window whose opposite edge lies on it (and that overlaps along it) moves
 * with it, as a split does. The move stops where a window would go below `min` or past the area.
 */
export function resizeShared(
  rects: ReadonlyMap<string, PxRect>,
  id: string,
  edge: WindowEdge,
  delta: number,
  area: AreaSize,
  min: AreaSize,
): Map<string, PxRect> {
  const out = new Map(rects);
  const self = rects.get(id);
  if (!self) return out;
  const axis = edge === 'left' || edge === 'right' ? 'x' : 'y';
  const size = axis === 'x' ? 'width' : 'height';
  const cross = axis === 'x' ? 'y' : 'x';
  const crossSize = axis === 'x' ? 'height' : 'width';
  const far = edge === 'right' || edge === 'bottom';
  const line = far ? self[axis] + self[size] : self[axis];
  const touches = (o: PxRect) =>
    o[cross] < self[cross] + self[crossSize] - EPSILON &&
    self[cross] < o[cross] + o[crossSize] - EPSILON;
  const partners = [...rects].filter(
    ([key, o]) =>
      key !== id && touches(o) && Math.abs((far ? o[axis] : o[axis] + o[size]) - line) <= EPSILON,
  );
  // How far the line may go: this window and each partner keep `min`, and the line stays in the area.
  let lo = far ? self[axis] + min[size] : 0;
  let hi = far ? area[size] : self[axis] + self[size] - min[size];
  for (const [, o] of partners) {
    if (far) hi = Math.min(hi, o[axis] + o[size] - min[size]);
    else lo = Math.max(lo, o[axis] + min[size]);
  }
  const next = Math.min(Math.max(line + delta, lo), hi);
  const moved = next - line;
  out.set(
    id,
    far
      ? { ...self, [size]: self[size] + moved }
      : { ...self, [axis]: next, [size]: self[size] - moved },
  );
  for (const [key, o] of partners)
    out.set(
      key,
      far ? { ...o, [axis]: next, [size]: o[size] - moved } : { ...o, [size]: o[size] + moved },
    );
  return out;
}

/** `r` where it is when it overlaps nothing, else the nearest place beside another window (or in the area) that is free. */
export function freePlace(r: PxRect, others: readonly PxRect[], area: AreaSize): PxRect {
  const fits = (c: PxRect) =>
    c.x >= -EPSILON &&
    c.y >= -EPSILON &&
    c.x + c.width <= area.width + EPSILON &&
    c.y + c.height <= area.height + EPSILON &&
    others.every((o) => !overlapsPx(c, o));
  if (fits(r)) return r;
  const candidates: PxRect[] = others.flatMap((o) => [
    { ...r, x: o.x + o.width },
    { ...r, x: o.x - r.width },
    { ...r, y: o.y + o.height },
    { ...r, y: o.y - r.height },
  ]);
  candidates.push(...candidates.map((c) => clampInto(c, area)));
  const free = candidates.filter(fits);
  if (!free.length) return r;
  const distance = (c: PxRect) => Math.hypot(c.x - r.x, c.y - r.y);
  return free.reduce((best, c) => (distance(c) < distance(best) ? c : best));
}

/** The windows `ids` laid out by `preset`, filling the area. */
export function presetLayout(preset: WindowPreset, ids: readonly string[]): WindowRect[] {
  const n = ids.length;
  const cols = preset === 'one' ? 1 : preset === 'side' ? Math.max(n, 1) : Math.min(n, 2) || 1;
  const rows = Math.max(Math.ceil(n / cols), 1);
  return ids.map((id, i) => ({
    id,
    x: (i % cols) / cols,
    y: Math.floor(i / cols) / rows,
    width: 1 / cols,
    height: 1 / rows,
  }));
}

/** One window of a `bx-window-layout`: `<ng-template bxWindow="shell-1" bxWindowTitle="Shell">…</ng-template>`. */
@Directive({ selector: 'ng-template[bxWindow]' })
export class BxWindow {
  readonly bxWindow = input.required<string>();
  readonly bxWindowTitle = input.required<string>();
  readonly template = inject(TemplateRef);
}

type Drag = {
  readonly id: string;
  readonly kind: 'move' | WindowEdge | `${'top' | 'bottom'}-${'left' | 'right'}`;
  readonly startX: number;
  readonly startY: number;
  readonly start: ReadonlyMap<string, PxRect>;
};

const EDGES = [
  'top',
  'bottom',
  'left',
  'right',
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
] as const;

const KEY_DELTA: Readonly<Record<string, [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Windows with magnetic borders (F-037-T02): free windows (any projected `bxWindow` template) that move by their
 * title bar and resize from their edges and corners; an edge within `snap` px of the area's edge or another window's
 * snaps to it, two windows sharing an edge resize together, and a drop never overlaps (it moves to the nearest free
 * place). Each window is a focusable frame named by its title: Alt+arrows move it by `step` px, Alt+Shift+arrows
 * resize it, Alt+1…3 pick a preset (`one`, `side`, `grid`). The layout comes in and goes out as `[(layout)]`
 * (fractions of the area). Below `narrowWidth` px it shows one window at a time under `bx-tabs` and never changes the
 * layout. No animation.
 */
@Component({
  selector: 'bx-window-layout',
  imports: [NgTemplateOutlet, BxTabs, BxTabPanel],
  template: `
    @if (narrow()) {
      <bx-tabs [tabs]="tabs()" [label]="label()" [(selected)]="tab">
        @for (w of windows(); track w.bxWindow()) {
          <ng-template [bxTabPanel]="w.bxWindow()">
            <ng-container [ngTemplateOutlet]="w.template" />
          </ng-template>
        }
      </bx-tabs>
    } @else {
      <div
        class="bx-wl-area"
        role="group"
        [class.bx-wl-dragging]="dragged() !== null"
        [attr.aria-label]="label()"
      >
        @for (w of windows(); track w.bxWindow()) {
          @if (rectOf(w.bxWindow()); as r) {
            <section
              class="bx-wl-window"
              tabindex="0"
              [class.bx-wl-top]="dragged() === w.bxWindow()"
              [attr.aria-label]="w.bxWindowTitle()"
              [attr.data-window-id]="w.bxWindow()"
              [style.left.%]="r.x * 100"
              [style.top.%]="r.y * 100"
              [style.width.%]="r.width * 100"
              [style.height.%]="r.height * 100"
              (keydown)="onKey($event, w.bxWindow())"
            >
              <header class="bx-wl-title" (pointerdown)="startDrag($event, w.bxWindow(), 'move')">
                {{ w.bxWindowTitle() }}
              </header>
              <div class="bx-wl-body">
                <ng-container [ngTemplateOutlet]="w.template" />
              </div>
              @for (edge of edges; track edge) {
                <span
                  class="bx-wl-handle"
                  aria-hidden="true"
                  [attr.data-edge]="edge"
                  (pointerdown)="startDrag($event, w.bxWindow(), edge)"
                ></span>
              }
            </section>
          }
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      block-size: 100%;
      min-block-size: 12rem;
    }
    .bx-wl-area {
      position: absolute;
      inset: 0;
    }
    .bx-wl-window {
      position: absolute;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      overflow: hidden;
    }
    /* B-108: while a drag runs each window keeps its content's layers to itself and the dragged one is on top. Only
       then: a menu or popover open in a window at rest still shows above its neighbours. */
    .bx-wl-dragging,
    .bx-wl-dragging .bx-wl-window {
      isolation: isolate;
    }
    .bx-wl-dragging .bx-wl-top {
      z-index: 1;
    }
    .bx-wl-window:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-wl-title {
      flex: none;
      padding: var(--bx-space-1) var(--bx-space-2);
      border-block-end: var(--bx-line-width) solid var(--bx-border);
      background: var(--bx-surface-sunken);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: move;
      user-select: none;
      touch-action: none;
    }
    .bx-wl-body {
      flex: 1;
      min-block-size: 0;
      overflow: auto;
    }
    .bx-wl-handle {
      position: absolute;
      touch-action: none;
    }
    .bx-wl-handle[data-edge='top'],
    .bx-wl-handle[data-edge='bottom'] {
      inset-inline: 8px;
      block-size: 6px;
      cursor: ns-resize;
    }
    .bx-wl-handle[data-edge='left'],
    .bx-wl-handle[data-edge='right'] {
      inset-block: 8px;
      inline-size: 6px;
      cursor: ew-resize;
    }
    .bx-wl-handle[data-edge^='top'] {
      inset-block-start: 0;
    }
    .bx-wl-handle[data-edge^='bottom'] {
      inset-block-end: 0;
    }
    .bx-wl-handle[data-edge$='left'] {
      inset-inline-start: 0;
    }
    .bx-wl-handle[data-edge$='right'] {
      inset-inline-end: 0;
    }
    .bx-wl-handle[data-edge*='-'] {
      inline-size: 10px;
      block-size: 10px;
    }
    .bx-wl-handle[data-edge='top-left'],
    .bx-wl-handle[data-edge='bottom-right'] {
      cursor: nwse-resize;
    }
    .bx-wl-handle[data-edge='top-right'],
    .bx-wl-handle[data-edge='bottom-left'] {
      cursor: nesw-resize;
    }
  `,
})
export class BxWindowLayout {
  readonly label = input.required<string>();
  readonly layout = model<readonly WindowRect[]>([]);
  readonly snap = input(12);
  readonly step = input(16);
  readonly minWidth = input(320);
  readonly minHeight = input(200);
  readonly narrowWidth = input(720);

  protected readonly windows = contentChildren(BxWindow);
  protected readonly edges = EDGES;
  private readonly area = signal<AreaSize>({ width: 0, height: 0 });
  /** The rectangles shown while a drag runs (fractions); the layout itself changes on the drop. */
  private readonly live = linkedSignal<readonly WindowRect[]>(() => this.layout());
  private drag: Drag | null = null;
  /** The window being moved or resized; it shows above the others (B-108). */
  protected readonly dragged = signal<string | null>(null);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly narrow = computed(() => {
    const w = this.area().width;
    return w > 0 && w < this.narrowWidth();
  });
  protected readonly tabs = computed<TabItem[]>(() =>
    this.windows().map((w) => ({ id: w.bxWindow(), label: w.bxWindowTitle() })),
  );
  protected readonly tab = linkedSignal<string>(() => this.windows()[0]?.bxWindow() ?? '');

  constructor() {
    let observer: ResizeObserver | undefined;
    afterNextRender(() => {
      const box = this.host.getBoundingClientRect();
      this.measure(box.width, box.height);
      if (typeof ResizeObserver !== 'function') return;
      observer = new ResizeObserver(([entry]) => {
        if (entry) this.measure(entry.contentRect.width, entry.contentRect.height);
      });
      observer.observe(this.host);
    });
    const move = (ev: PointerEvent) => this.dragTo(ev);
    const end = (ev: PointerEvent) => this.endDrag(ev);
    this.host.addEventListener('pointermove', move);
    this.host.addEventListener('pointerup', end);
    this.host.addEventListener('pointercancel', end);
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  /** Sets the area's size in px (the layout measures its own box; a host or a test may set it). */
  measure(width: number, height: number): void {
    this.area.set({ width, height });
  }

  protected rectOf(id: string): WindowRect | undefined {
    return this.live().find((r) => r.id === id);
  }

  private px(): Map<string, PxRect> {
    const { width, height } = this.area();
    return new Map(
      this.live().map((r) => [
        r.id,
        { x: r.x * width, y: r.y * height, width: r.width * width, height: r.height * height },
      ]),
    );
  }

  private toFractions(rects: ReadonlyMap<string, PxRect>): WindowRect[] {
    const { width, height } = this.area();
    return this.live().map((r) => {
      const p = rects.get(r.id)!;
      return {
        id: r.id,
        x: p.x / width,
        y: p.y / height,
        width: p.width / width,
        height: p.height / height,
      };
    });
  }

  private min(): AreaSize {
    return {
      width: Math.min(this.minWidth(), this.area().width),
      height: Math.min(this.minHeight(), this.area().height),
    };
  }

  /** Moves or resizes `id` by (dx, dy) px from `start`, snapped; `drop` also keeps it off the others. */
  private apply(
    start: ReadonlyMap<string, PxRect>,
    id: string,
    kind: Drag['kind'],
    dx: number,
    dy: number,
    drop: boolean,
  ): Map<string, PxRect> {
    const area = this.area();
    const self = start.get(id)!;
    const others = [...start].filter(([key]) => key !== id).map(([, r]) => r);
    if (kind === 'move') {
      let r = snapMove({ ...self, x: self.x + dx, y: self.y + dy }, others, area, this.snap());
      if (drop) r = freePlace(r, others, area);
      return new Map(start).set(id, r);
    }
    let rects = new Map(start);
    for (const edge of kind.split('-') as WindowEdge[]) {
      const delta = edge === 'left' || edge === 'right' ? dx : dy;
      rects = resizeShared(rects, id, edge, delta, area, this.min());
      const rest = [...rects].filter(([key]) => key !== id).map(([, r]) => r);
      const snapped = snapEdge(rects.get(id)!, edge, rest, area, this.snap());
      if (snapped !== rects.get(id) && !rest.some((o) => overlapsPx(snapped, o)))
        rects.set(id, snapped);
    }
    if (drop) {
      const r = rects.get(id)!;
      const rest = [...rects].filter(([key]) => key !== id).map(([, o]) => o);
      if (rest.some((o) => overlapsPx(r, o))) return new Map(start);
    }
    return rects;
  }

  protected startDrag(ev: PointerEvent, id: string, kind: Drag['kind']): void {
    if (ev.button !== 0 || this.narrow()) return;
    ev.preventDefault();
    (ev.target as Element).setPointerCapture?.(ev.pointerId);
    this.drag = { id, kind, startX: ev.clientX, startY: ev.clientY, start: this.px() };
    this.dragged.set(id);
  }

  private dragTo(ev: PointerEvent): void {
    const d = this.drag;
    if (!d) return;
    const rects = this.apply(
      d.start,
      d.id,
      d.kind,
      ev.clientX - d.startX,
      ev.clientY - d.startY,
      false,
    );
    this.live.set(this.toFractions(rects));
  }

  private endDrag(ev: PointerEvent): void {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    this.dragged.set(null);
    const rects = this.apply(
      d.start,
      d.id,
      d.kind,
      ev.clientX - d.startX,
      ev.clientY - d.startY,
      true,
    );
    this.layout.set(this.toFractions(rects));
  }

  protected onKey(ev: KeyboardEvent, id: string): void {
    if (!ev.altKey || ev.target !== ev.currentTarget) return;
    // By physical key: macOS Option+digit types "¡" or "«", not the digit.
    const digit = /^Digit([1-9])$/.exec(ev.code)?.[1];
    const preset = digit ? WINDOW_PRESETS[Number(digit) - 1] : undefined;
    if (preset) {
      ev.preventDefault();
      this.layout.set(
        presetLayout(
          preset,
          this.live().map((r) => r.id),
        ),
      );
      return;
    }
    const delta = KEY_DELTA[ev.key];
    if (!delta) return;
    ev.preventDefault();
    const [dx, dy] = [delta[0] * this.step(), delta[1] * this.step()];
    const kind: Drag['kind'] = !ev.shiftKey ? 'move' : dx ? 'right' : 'bottom';
    this.layout.set(this.toFractions(this.apply(this.px(), id, kind, dx, dy, true)));
  }
}
