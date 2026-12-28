import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { BxIcon } from './icon';
import { BxIconButton } from './icon-button';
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

/**
 * The shift (≤ `snap`) that brings the nearer of `edges` onto a line, 0 when none is close enough; `on` holds the
 * lines that edges lie on after it.
 */
function snapMatch(
  edges: readonly number[],
  targets: readonly number[],
  snap: number,
): { shift: number; on: number[] } {
  let shift = 0;
  let bestDistance = snap + 1;
  for (const e of edges)
    for (const t of targets) {
      const d = Math.abs(t - e);
      if (d <= snap && d < bestDistance) {
        shift = t - e;
        bestDistance = d;
      }
    }
  const on = edges.flatMap((e) => targets.find((t) => Math.abs(e + shift - t) <= EPSILON) ?? []);
  return { shift, on };
}

/** Where a snapped edge lies on its axis: `x` is a vertical line, `y` a horizontal one (F-095-T01). */
interface SnapLine {
  readonly axis: 'x' | 'y';
  readonly at: number;
}

function movedOnto(
  r: PxRect,
  others: readonly PxRect[],
  area: AreaSize,
  snap: number,
): { rect: PxRect; on: SnapLine[] } {
  const x = snapMatch([r.x, r.x + r.width], lines(others, area, 'x'), snap);
  const y = snapMatch([r.y, r.y + r.height], lines(others, area, 'y'), snap);
  const placed = { ...r, x: r.x + x.shift, y: r.y + y.shift };
  const rect = clampInto(placed, area);
  // Pushed back into the area, it left the lines of that axis.
  const on = [
    ...(rect.x === placed.x ? x.on.map((at): SnapLine => ({ axis: 'x', at })) : []),
    ...(rect.y === placed.y ? y.on.map((at): SnapLine => ({ axis: 'y', at })) : []),
  ];
  return { rect, on };
}

/** A moved window, snapped: each axis shifts by the smallest move that puts one of its edges on a line within `snap`. */
export function snapMove(
  r: PxRect,
  others: readonly PxRect[],
  area: AreaSize,
  snap: number,
): PxRect {
  return movedOnto(r, others, area, snap).rect;
}

function edgeOnto(
  r: PxRect,
  edge: WindowEdge,
  others: readonly PxRect[],
  area: AreaSize,
  snap: number,
): { rect: PxRect; on: SnapLine[] } {
  const axis = edge === 'left' || edge === 'right' ? 'x' : 'y';
  const size = axis === 'x' ? 'width' : 'height';
  const near = edge === 'left' || edge === 'top';
  const { shift, on } = snapMatch(
    [near ? r[axis] : r[axis] + r[size]],
    lines(others, area, axis),
    snap,
  );
  const rect = !shift
    ? r
    : near
      ? { ...r, [axis]: r[axis] + shift, [size]: r[size] - shift }
      : { ...r, [size]: r[size] + shift };
  return { rect, on: on.map((at) => ({ axis, at })) };
}

/** A resized window, snapped: only the dragged edge moves onto a line within `snap`. */
export function snapEdge(
  r: PxRect,
  edge: WindowEdge,
  others: readonly PxRect[],
  area: AreaSize,
  snap: number,
): PxRect {
  return edgeOnto(r, edge, others, area, snap).rect;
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
  // A window already below `min` may not shrink further, but is never pushed out of the area for it (B-127-T01).
  const keep = (o: PxRect) => Math.min(min[size], o[size]);
  let lo = far ? self[axis] + keep(self) : 0;
  let hi = far ? area[size] : self[axis] + self[size] - keep(self);
  for (const [, o] of partners) {
    if (far) hi = Math.min(hi, o[axis] + o[size] - keep(o));
    else lo = Math.max(lo, o[axis] + keep(o));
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

/** How far (px) the edge of `id` may go before it meets a window that was clear of it; null when it meets none. */
function roomFor(
  before: ReadonlyMap<string, PxRect>,
  after: ReadonlyMap<string, PxRect>,
  id: string,
  edge: WindowEdge,
): number | null {
  const [from, to] = [before.get(id)!, after.get(id)!];
  const [at, size] =
    edge === 'left' || edge === 'right' ? (['x', 'width'] as const) : (['y', 'height'] as const);
  const rooms = [...after]
    .filter(([key, o]) => key !== id && overlapsPx(to, o) && !overlapsPx(from, before.get(key)!))
    .map(([, o]) =>
      edge === 'right' || edge === 'bottom'
        ? o[at] - (from[at] + from[size])
        : o[at] + o[size] - from[at],
    );
  return rooms.length
    ? rooms.reduce((least, d) => (Math.abs(d) < Math.abs(least) ? d : least))
    : null;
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

/**
 * One window of a `bx-window-layout`: `<ng-template bxWindow="shell-1" bxWindowTitle="Shell">…</ng-template>`. The
 * page may fill the end of its title bar (F-095-T02): `bxWindowState` stands after the title (a state badge, the last
 * message in a `bxWindowMessage`), `bxWindowActions` last in the bar (its buttons, such as Close). `bxWindowBadge`
 * stands after its title in the bar of minimized windows (F-095-T03): text or a badge, no control.
 */
@Directive({ selector: 'ng-template[bxWindow]' })
export class BxWindow {
  readonly bxWindow = input.required<string>();
  readonly bxWindowTitle = input.required<string>();
  readonly bxWindowState = input<TemplateRef<unknown> | null>(null);
  readonly bxWindowActions = input<TemplateRef<unknown> | null>(null);
  readonly bxWindowBadge = input<TemplateRef<unknown> | null>(null);
  readonly template = inject(TemplateRef);
}

/** The text in a `bxWindowState` that gives way first, with an ellipsis, when the title bar has no room for all. */
@Directive({
  selector: '[bxWindowMessage]',
  host: {
    // It asks for no width of its own, so the title keeps its room until nothing is left of the message.
    style:
      'flex: 1 1 0; min-inline-size: 0; contain: inline-size; overflow: hidden; text-overflow: ellipsis; white-space: nowrap',
  },
})
export class BxWindowMessage {}

/** The words of the window buttons and their bar; English defaults, the app passes its own. `{window}` is a title. */
export interface WindowLayoutLabels {
  maximize: string;
  minimize: string;
  restore: string;
  /** The name of the bar of minimized windows. */
  minimizedWindows: string;
  /** Results, announced. */
  minimized: string;
  restored: string;
}

const ENGLISH: WindowLayoutLabels = {
  maximize: 'Maximize',
  minimize: 'Minimize',
  restore: 'Restore',
  minimizedWindows: 'Minimized windows',
  minimized: '{window} minimized',
  restored: '{window} restored',
};

type Drag = {
  readonly pointer: number;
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

/** What a press in the title bar acts on by itself: it starts no drag. */
const CONTROLS =
  'a[href], button, input, select, textarea, summary, label, [tabindex], [role="button"], [contenteditable]';

/** The modal dialog `el` is in, such as the page's "Close it?": the reader has not left the window. */
function modalOf(el: Element | null): Element | null {
  const dialog = el?.closest('dialog, [aria-modal="true"]');
  return dialog && (dialog.matches('[aria-modal="true"]') || dialog.matches(':modal'))
    ? dialog
    : null;
}

/** The window that takes over from `gone`: the next one of `before` that is still in `ids`, else the one before it. */
function heir(before: readonly string[], gone: string, ids: readonly string[]): string | undefined {
  const at = before.indexOf(gone);
  return [...before.slice(at + 1), ...before.slice(0, Math.max(at, 0)).reverse()].find((id) =>
    ids.includes(id),
  );
}

const KEY_DELTA: Readonly<Record<string, [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Windows with magnetic borders (F-037-T02): free windows (any projected `bxWindow` template) that move by their
 * title bar and resize from their edges and corners; an edge within `snap` px of the area's edge or another window's
 * snaps to it (a line across the area shows it while the drag runs, F-095-T01), two windows sharing an edge resize together, and a drop never overlaps (it moves to the nearest free
 * place). Each window is a focusable frame named by its title: Alt+arrows move it by `step` px, Alt+Shift+arrows
 * resize it, Alt+1…3 pick a preset (`one`, `side`, `grid`). The layout comes in and goes out as `[(layout)]`
 * (fractions of the area). Below `narrowWidth` px it shows one window at a time under `bx-tabs` and never changes the
 * layout. No animation.
 *
 * The active window, the last one with the focus in it, so the one that takes the typing, has an accent frame, a tinted title bar and
 * `aria-current`; the other titles are muted (F-095-T04). When a window with the focus goes away, the focus goes to
 * the next one, or to the area (F-095-T02).
 *
 * With `windowButtons` each window can be maximized (it fills the area until the same button, or Escape on its frame)
 * and minimized to a bar at the bottom of the area (F-095-T03). `[(maximized)]` and `[(minimized)]` hold which, apart
 * from the layout, where each keeps its place. A minimized window is hidden, never destroyed.
 */
@Component({
  selector: 'bx-window-layout',
  host: { '(focusout)': 'left($event)', '[class.bx-wl-over-page]': 'overPage()' },
  imports: [NgTemplateOutlet, BxTabs, BxTabPanel, BxIcon, BxIconButton],
  template: `
    @if (narrow()) {
      <bx-tabs
        [tabs]="tabs()"
        [label]="label()"
        [oneLine]="true"
        [(selected)]="tab"
        (focusin)="focused = tab()"
      >
        @for (w of windows(); track w.bxWindow()) {
          <ng-template [bxTabPanel]="w.bxWindow()">
            @if (w.bxWindowState() || w.bxWindowActions()) {
              <div class="bx-wl-strip">
                <ng-container [ngTemplateOutlet]="barEnd" [ngTemplateOutletContext]="{ $implicit: w }" />
              </div>
            }
            <ng-container [ngTemplateOutlet]="w.template" />
          </ng-template>
        }
      </bx-tabs>
    } @else {
      <div
        class="bx-wl-area"
        role="group"
        tabindex="-1"
        [class.bx-wl-marked]="marked() !== null"
        [class.bx-wl-dragging]="dragged() !== null"
        [attr.aria-label]="label()"
        [style.bottom.px]="barHeight()"
      >
        @for (w of windows(); track w.bxWindow()) {
          @if (placeOf(w.bxWindow()); as r) {
            <section
              class="bx-wl-window"
              tabindex="0"
              [class.bx-wl-top]="dragged() === w.bxWindow()"
              [class.bx-wl-active]="marked() === w.bxWindow()"
              [class.bx-wl-away]="away().has(w.bxWindow())"
              [class.bx-wl-over]="over() === w.bxWindow()"
              [class.bx-wl-max]="big() === w.bxWindow()"
              [attr.aria-current]="marked() === w.bxWindow() || null"
              [attr.aria-label]="w.bxWindowTitle()"
              [attr.data-window-id]="w.bxWindow()"
              [style.left.%]="r.x * 100"
              [style.top.%]="r.y * 100"
              [style.width.%]="r.width * 100"
              [style.height.%]="r.height * 100"
              [style.z-index]="layers().get(w.bxWindow())"
              (focusin)="entered($any($event.target), w.bxWindow())"
              (keydown)="onKey($event, w.bxWindow())"
            >
              <div class="bx-wl-title" (pointerdown)="startDrag($event, w.bxWindow(), 'move')">
                <span class="bx-wl-name">{{ w.bxWindowTitle() }}</span>
                <ng-container [ngTemplateOutlet]="barEnd" [ngTemplateOutletContext]="{ $implicit: w }" />
              </div>
              <div class="bx-wl-body">
                <ng-container [ngTemplateOutlet]="w.template" />
              </div>
              @if (big() !== w.bxWindow()) {
                @for (edge of edges; track edge) {
                  <span
                    class="bx-wl-handle"
                    aria-hidden="true"
                    [attr.data-edge]="edge"
                    (pointerdown)="startDrag($event, w.bxWindow(), edge)"
                  ></span>
                }
              }
            </section>
          }
        }
        @if (activeRect(); as r) {
          <div
            class="bx-wl-frame"
            aria-hidden="true"
            [style.left.%]="r.x * 100"
            [style.top.%]="r.y * 100"
            [style.width.%]="r.width * 100"
            [style.height.%]="r.height * 100"
            [style.z-index]="layers().get(r.id)"
          ></div>
        }
        @for (l of snapLines(); track $index) {
          <span
            class="bx-wl-line"
            aria-hidden="true"
            [attr.data-axis]="l.axis"
            [style.--at]="l.at + '%'"
            [style.z-index]="windows().length + 1"
          ></span>
        }
      </div>
      @if (inBar().length) {
        <div #bar class="bx-wl-bar" role="group" [attr.aria-label]="words().minimizedWindows">
          @for (w of inBar(); track w.bxWindow()) {
            <button
              type="button"
              class="bx-wl-chip"
              [attr.data-minimized-id]="w.bxWindow()"
              (click)="restore(w)"
            >
              <bx-icon name="restore" />
              <span class="bx-sr-only">{{ words().restore }}</span>&ngsp;
              <span class="bx-wl-name">{{ w.bxWindowTitle() }}</span>&ngsp;
              @if (w.bxWindowBadge(); as badge) {
                <ng-container [ngTemplateOutlet]="badge" />
              }
            </button>
          }
        </div>
      }
      @if (windowButtons()) {
        <div class="bx-sr-only" role="status">{{ said() }}</div>
      }
    }
    <ng-template #barEnd let-w>
      @if (w.bxWindowState(); as state) {
        <div class="bx-wl-state"><ng-container [ngTemplateOutlet]="state" /></div>
      }
      @if (windowButtons() && !narrow()) {
        <div class="bx-wl-actions">
          <bx-icon-button size="sm" icon="minus" [label]="words().minimize" (pressed)="minimize(w)" />
          <bx-icon-button
            size="sm"
            [icon]="big() === w.bxWindow() ? 'restore' : 'maximize'"
            [label]="big() === w.bxWindow() ? words().restore : words().maximize"
            (pressed)="toggleMaximized(w.bxWindow())"
          />
        </div>
      }
      @if (w.bxWindowActions(); as actions) {
        <div class="bx-wl-actions"><ng-container [ngTemplateOutlet]="actions" /></div>
      }
    </ng-template>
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
    /* F-095-T03: not display: none, so its content keeps its size and its scroll place. */
    .bx-wl-away {
      visibility: hidden;
    }
    .bx-wl-over {
      z-index: 1;
    }
    .bx-wl-window:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    /* F-095-T04: over the window's border, so nothing moves; the window's own overflow would cut it off. */
    .bx-wl-frame {
      position: absolute;
      z-index: 1;
      box-sizing: border-box;
      border: 2px solid var(--bx-accent);
      border-radius: var(--bx-radius-sm);
      pointer-events: none;
    }
    /* F-095-T01: 2 px across the whole area, above the dragged window; at the area's ends just inside it. */
    .bx-wl-line {
      position: absolute;
      z-index: 2;
      background: var(--bx-accent);
      pointer-events: none;
    }
    .bx-wl-line[data-axis='x'] {
      inset-block: 0;
      left: clamp(0px, var(--at) - 1px, 100% - 2px);
      inline-size: 2px;
    }
    .bx-wl-line[data-axis='y'] {
      inset-inline: 0;
      top: clamp(0px, var(--at) - 1px, 100% - 2px);
      block-size: 2px;
    }
    /* The accent and the focus colour are the same: the ring stands inside the frame, 2 px apart. */
    .bx-wl-active:focus-visible {
      outline: none;
    }
    .bx-wl-active:focus-visible ~ .bx-wl-frame {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-4px - var(--bx-focus-width));
    }
    .bx-wl-area:focus {
      outline: none;
    }
    .bx-wl-area:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
    }
    .bx-wl-title,
    .bx-wl-strip,
    .bx-wl-state,
    .bx-wl-actions {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-wl-title {
      flex: none;
      padding: var(--bx-space-1) var(--bx-space-2);
      border-block-end: var(--bx-line-width) solid var(--bx-border);
      background: var(--bx-surface-sunken);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
      cursor: move;
      user-select: none;
      touch-action: none;
    }
    .bx-wl-max .bx-wl-title {
      cursor: default;
    }
    .bx-wl-marked .bx-wl-title {
      color: var(--bx-text-muted);
    }
    .bx-wl-marked .bx-wl-active .bx-wl-title {
      background: color-mix(in srgb, var(--bx-accent) 20%, var(--bx-surface-sunken));
      color: var(--bx-text);
      /* Outlined badges sit on the sunken ground, not the accent tint, so muted text keeps AA contrast. */
      --bx-badge-outline-bg: var(--bx-surface-sunken);
    }
    .bx-wl-name {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-wl-strip {
      padding-block-end: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
    }
    .bx-wl-state {
      flex: 1 0 auto;
      font-weight: var(--bx-font-weight-regular);
    }
    /* Above the resize handles, whose corners reach into the bar. */
    .bx-wl-actions {
      position: relative;
      z-index: 1;
      flex: none;
      margin-inline-start: auto;
    }
    .bx-wl-actions + .bx-wl-actions {
      margin-inline-start: 0;
    }
    .bx-wl-bar {
      position: absolute;
      inset-inline: 0;
      inset-block-end: 0;
      box-sizing: border-box;
      display: flex;
      gap: var(--bx-space-2);
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-sunken);
      overflow-x: auto;
    }
    .bx-wl-chip {
      flex: none;
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      max-inline-size: 20rem;
      min-block-size: 28px;
      padding: 0 var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      cursor: pointer;
      --bx-icon-size: 16px;
    }
    .bx-wl-chip:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    @media (pointer: coarse) {
      .bx-wl-chip {
        min-block-size: 44px;
      }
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
    /* F-095-T07: empty parts let presses, wheel and hover reach the page behind; windows, bar and tabs keep them. */
    :host(.bx-wl-over-page),
    :host(.bx-wl-over-page) .bx-wl-area {
      pointer-events: none;
    }
    :host(.bx-wl-over-page) .bx-wl-window,
    :host(.bx-wl-over-page) .bx-wl-handle,
    :host(.bx-wl-over-page) .bx-wl-bar,
    :host(.bx-wl-over-page) bx-tabs {
      pointer-events: auto;
    }
    :host(.bx-wl-over-page) .bx-wl-away,
    :host(.bx-wl-over-page) .bx-wl-away .bx-wl-handle {
      pointer-events: none;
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
  /** F-095-T03: a maximize and a minimize button in each title bar. */
  readonly windowButtons = input(false);
  /**
   * F-095-T07: lets pointer presses, wheel scrolling and hover pass through empty parts of the area to the page
   * behind it. Only decides who takes pointer events; where the layout stands on the page (such as `position: fixed`)
   * stays the page's own business.
   */
  readonly overPage = input(false);
  /** The window that fills the area. */
  readonly maximized = model<string | null>(null);
  /** The windows in the bar, in its order. */
  readonly minimized = model<readonly string[]>([]);
  readonly labels = input<Partial<WindowLayoutLabels>>({});

  protected readonly windows = contentChildren(BxWindow);
  protected readonly edges = EDGES;
  private readonly box = signal<AreaSize>({ width: 0, height: 0 });
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');
  protected readonly barHeight = signal(0);
  /** The room of the windows: the bar takes its height from it. */
  private readonly area = computed<AreaSize>(() => {
    const { width, height } = this.box();
    return { width, height: Math.max(height - this.barHeight(), 0) };
  });
  /** The rectangles shown while a drag runs (fractions); the layout itself changes on the drop. */
  private readonly live = linkedSignal<readonly WindowRect[]>(() => this.layout());
  private drag: Drag | null = null;
  /** The window being moved or resized; it shows above the others (B-108). */
  protected readonly dragged = signal<string | null>(null);
  /** F-095-T01: the lines the dragged window's edges have snapped to, in % of the area. */
  protected readonly snapLines = signal<readonly SnapLine[]>([]);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected readonly narrow = computed(() => {
    const w = this.box().width;
    return w > 0 && w < this.narrowWidth();
  });
  protected readonly tabs = computed<TabItem[]>(() =>
    this.windows().map((w) => ({ id: w.bxWindow(), label: w.bxWindowTitle() })),
  );
  private readonly ids = computed(() => this.windows().map((w) => w.bxWindow()));
  protected readonly tab = linkedSignal<readonly string[], string>({
    source: this.ids,
    computation: (ids, last) =>
      last && ids.includes(last.value)
        ? last.value
        : ((last && heir(last.source, last.value, ids)) ?? ids[0] ?? ''),
  });
  /** F-095-T04: the window last clicked, typed or focused in; null before, and once it is gone. */
  protected readonly active = linkedSignal<readonly string[], string | null>({
    source: this.ids,
    computation: (ids, last) => (last?.value && ids.includes(last.value) ? last.value : null),
  });
  /** The windows once active, the last one at the end. */
  private readonly order = signal<readonly string[]>([]);
  /**
   * A layer for each window that overlaps another, the last active one on top; it also keeps the layers of its content
   * to itself. The others have none, so a menu open in one shows above its neighbours.
   */
  protected readonly layers = computed<ReadonlyMap<string, number>>(() => {
    if (this.big() !== null) return new Map();
    const rects = [...this.px()];
    const order = this.order();
    return new Map(
      rects
        .filter(([id, r]) => rects.some(([key, o]) => key !== id && overlapsPx(r, o)))
        .map(([id]) => [id, order.indexOf(id) + 1]),
    );
  });
  protected readonly words = computed<WindowLayoutLabels>(() => ({ ...ENGLISH, ...this.labels() }));
  protected readonly inBar = computed(() =>
    this.minimized().flatMap((id) => this.windows().find((w) => w.bxWindow() === id) ?? []),
  );
  /** The maximized window, while it is there to fill the area. */
  protected readonly big = computed(() => {
    const id = this.maximized();
    return id !== null &&
      !this.minimized().includes(id) &&
      this.rectOf(id) &&
      this.ids().includes(id)
      ? id
      : null;
  });
  /** The windows not on screen: in the bar, or behind the maximized one. */
  protected readonly away = computed<ReadonlySet<string>>(() => {
    const big = this.big();
    return new Set(
      this.ids().filter((id) => (big !== null && id !== big) || this.minimized().includes(id)),
    );
  });
  /** A window that came back from the bar to a place that is not free: it shows above the others. */
  protected readonly over = signal<string | null>(null);
  protected readonly said = signal('');
  /** The active window, while it is on screen. */
  protected readonly marked = computed(() => {
    const id = this.active();
    return id === null || this.away().has(id) ? null : id;
  });
  protected readonly activeRect = computed(() => {
    const id = this.marked();
    return id === null ? undefined : this.placeOf(id);
  });
  /** The window with the focus, for when it goes away with it; null once the reader has left the windows. */
  protected focused: string | null = null;
  /** Where the focus was last in each window's content: a press on its title bar takes it back there. */
  private readonly lastIn = new Map<string, HTMLElement>();
  private rendered: readonly string[] = [];
  private iframeWatch: ReturnType<typeof setTimeout> | undefined;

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
    const cancel = (ev: PointerEvent) => {
      if (ev.pointerId === this.drag?.pointer) this.stopDrag();
    };
    // On document so a drag over empty parts continues and ends even without pointer capture (F-095-T07).
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', cancel);
    // The browser names the iframe as focused only after this event.
    const blurred = () => {
      clearTimeout(this.iframeWatch);
      this.iframeWatch = setTimeout(() => this.watchIframes());
    };
    window.addEventListener('blur', blurred);
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', end);
      document.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', blurred);
      clearTimeout(this.iframeWatch);
    });
    afterRenderEffect(() => {
      const ids = this.ids();
      const away = this.away();
      untracked(() => {
        this.keepFocus(ids);
        this.leaveHidden(away);
      });
    });
    afterRenderEffect((onCleanup) => {
      const bar = this.bar()?.nativeElement;
      this.barHeight.set(bar?.offsetHeight ?? 0);
      if (!bar || typeof ResizeObserver !== 'function') return;
      const sizes = new ResizeObserver(() => this.barHeight.set(bar.offsetHeight));
      sizes.observe(bar);
      onCleanup(() => sizes.disconnect());
    });
  }

  protected entered(at: Element, id: string): void {
    this.active.set(id);
    if (this.order().at(-1) !== id)
      this.order.update((all) => [
        ...all.filter((other) => other !== id && this.ids().includes(other)),
        id,
      ]);
    this.focused = id;
    if (at.closest('.bx-wl-body')) this.lastIn.set(id, at as HTMLElement);
  }

  /**
   * A click inside an iframe sends the page no focus event: only its window loses the focus, and from one iframe to
   * the next not even that. So while an iframe has the focus, this looks which one it is.
   */
  private watchIframes(): void {
    clearTimeout(this.iframeWatch);
    const at = document.activeElement;
    if (at?.tagName !== 'IFRAME') return;
    const id = at.closest('.bx-wl-window')?.getAttribute('data-window-id');
    if (this.host.contains(at)) {
      if (id) this.entered(at, id);
      else this.focused = this.tab();
    }
    this.iframeWatch = setTimeout(() => this.watchIframes(), 200);
  }

  protected left(ev: FocusEvent): void {
    const to = ev.relatedTarget as Element | null;
    if (to) {
      if (!this.host.contains(to) && !modalOf(to)) this.focused = null;
      return;
    }
    // To nothing: the reader pressed the bare page, unless the window went away with the focus.
    const from = ev.target as Element;
    queueMicrotask(() => {
      if (from.isConnected && document.hasFocus() && document.activeElement === document.body)
        this.focused = null;
    });
  }

  /**
   * F-095-T06: brings a window to the front, also one the page adds in the same turn: under tabs its tab is selected,
   * else it takes the focus and so the mark, back from the bar or from behind the maximized window (F-095-T03).
   */
  show(id: string): void {
    afterNextRender(
      () => {
        if (!this.ids().includes(id)) return;
        const hidden = this.windows().find((w) => w.bxWindow() === id && this.away().has(id));
        if (this.narrow()) this.tab.set(id);
        else if (hidden) this.restore(hidden);
        else this.enter(id);
      },
      { injector: this.injector },
    );
  }

  protected toggleMaximized(id: string): void {
    this.maximized.set(this.big() === id ? null : id);
    // Safari gives a clicked button no focus: it may still be in a window that is now hidden.
    if (!this.frameOf(id)?.contains(document.activeElement)) this.enter(id);
  }

  protected minimize(w: BxWindow): void {
    const id = w.bxWindow();
    this.focused = id;
    if (this.maximized() === id) this.maximized.set(null);
    this.minimized.update((all) => [...all, id]);
    this.said.set(this.words().minimized.replace('{window}', () => w.bxWindowTitle()));
  }

  /** Back from the bar, or from behind the maximized window: to its place, or to the nearest free one. */
  protected restore(w: BxWindow): void {
    const id = w.bxWindow();
    this.maximized.set(null);
    if (this.minimized().includes(id)) {
      this.minimized.update((all) => all.filter((other) => other !== id));
      const rects = this.px();
      const self = rects.get(id);
      if (self) {
        const others = [...rects].filter(([key]) => key !== id).map(([, r]) => r);
        const place = freePlace(self, others, this.area());
        if (place !== self) this.layout.set(this.toFractions(rects.set(id, place)));
        this.over.set(others.some((o) => overlapsPx(place, o)) ? id : null);
      }
      this.said.set(this.words().restored.replace('{window}', () => w.bxWindowTitle()));
    }
    afterNextRender(() => this.enter(id), { injector: this.injector });
  }

  /** F-095-T03: a window that is hidden with the focus in it hands it to its button in the bar, else to the maximized one. */
  private leaveHidden(away: ReadonlySet<string>): void {
    const id = this.focused;
    if (id === null || !away.has(id) || this.narrow() || modalOf(document.activeElement)) return;
    const at = document.activeElement;
    if (at && at !== document.body && !this.frameOf(id)?.contains(at)) return;
    const chip = this.host.querySelector<HTMLElement>(
      `.bx-wl-chip[data-minimized-id="${CSS.escape(id)}"]`,
    );
    this.focused = null;
    if (chip) chip.focus({ preventScroll: true });
    else this.enter(this.big()!);
  }

  /** F-095-T04: takes the focus into the window, so that the marked window is the one that gets the typing. */
  private enter(id: string): void {
    const frame = this.frameOf(id);
    if (!frame) return;
    const at = document.activeElement;
    // A button of the title bar does not keep it: the next key typed would press it.
    const stays = at === frame || (frame.contains(at) && at!.closest('.bx-wl-body'));
    if (!stays) {
      const last = this.lastIn.get(id);
      const content = last && frame.contains(last) ? last : frame;
      content.focus({ preventScroll: true });
      if (document.activeElement !== content) frame.focus({ preventScroll: true });
    }
    // Behind a modal dialog no window can take the focus, so none is marked.
    const now = document.activeElement;
    if (now && frame.contains(now)) this.entered(now, id);
  }

  /** F-095-T02: when the window with the focus is gone, the next one gets it (its tab, under tabs), else the area. */
  private keepFocus(ids: readonly string[]): void {
    const [gone, before] = [this.focused, this.rendered];
    this.rendered = ids;
    for (const id of this.lastIn.keys()) if (!ids.includes(id)) this.lastIn.delete(id);
    if (gone === null || ids.includes(gone)) return;
    this.focused = null;
    this.passOn(gone, before);
  }

  private passOn(gone: string, before: readonly string[], asked?: Element): void {
    const at = document.activeElement;
    const modal = asked ?? modalOf(at);
    // The page asked in a dialog that still stands: it gives the focus back to nothing once it closes. For a frame
    // after that, its hidden button still counts as focused.
    if (modal?.isConnected && (modal.getClientRects().length || modal.contains(at))) {
      requestAnimationFrame(() => this.host.isConnected && this.passOn(gone, before, modal));
      return;
    }
    if (at && at !== document.body) return;
    const shown = this.ids().filter((id) => !this.away().has(id));
    const next = this.narrow() ? null : heir(before, gone, shown);
    const target =
      this.host.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ??
      (next ? this.frameOf(next) : null) ??
      this.host.querySelector<HTMLElement>('.bx-wl-area');
    target?.focus({ preventScroll: true });
  }

  private frameOf(id: string): HTMLElement | null {
    return this.host.querySelector(`.bx-wl-window[data-window-id="${CSS.escape(id)}"]`);
  }

  /** Sets the area's size in px (the layout measures its own box; a host or a test may set it). */
  measure(width: number, height: number): void {
    this.box.set({ width, height });
  }

  protected rectOf(id: string): WindowRect | undefined {
    return this.live().find((r) => r.id === id);
  }

  /** Where a window stands: the maximized one fills the area and keeps its place in the layout. */
  protected placeOf(id: string): WindowRect | undefined {
    return this.big() === id ? { id, x: 0, y: 0, width: 1, height: 1 } : this.rectOf(id);
  }

  /** The open windows but the minimized ones: a closed one that keeps its place in the layout holds nothing off. */
  private px(): Map<string, PxRect> {
    const { width, height } = this.area();
    const ids = this.ids().filter((id) => !this.minimized().includes(id));
    const shown = this.live().filter((r) => ids.includes(r.id));
    return new Map(
      shown.map((r) => [
        r.id,
        { x: r.x * width, y: r.y * height, width: r.width * width, height: r.height * height },
      ]),
    );
  }

  private toFractions(rects: ReadonlyMap<string, PxRect>): WindowRect[] {
    const { width, height } = this.area();
    return this.live().map((r) => {
      const p = rects.get(r.id);
      if (!p) return r;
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

  /**
   * Moves or resizes `id` by (dx, dy) px from `start`, snapped, with the lines its edges lie on; `drop` also keeps it
   * off the others, but for a resize off those it overlapped already.
   */
  private apply(
    start: ReadonlyMap<string, PxRect>,
    id: string,
    kind: Drag['kind'],
    dx: number,
    dy: number,
    drop: boolean,
  ): { rects: Map<string, PxRect>; on: SnapLine[] } {
    const area = this.area();
    const self = start.get(id)!;
    const others = [...start].filter(([key]) => key !== id).map(([, r]) => r);
    if (kind === 'move') {
      const moved = { ...self, x: self.x + dx, y: self.y + dy };
      const { rect, on } = movedOnto(moved, others, area, this.snap());
      const r = drop ? freePlace(rect, others, area) : rect;
      return { rects: new Map(start).set(id, r), on };
    }
    let rects = new Map(start);
    const on: SnapLine[] = [];
    for (const edge of kind.split('-') as WindowEdge[]) {
      const delta = edge === 'left' || edge === 'right' ? dx : dy;
      const before = rects;
      rects = resizeShared(before, id, edge, delta, area, this.min());
      const room = drop ? roomFor(before, rects, id, edge) : null;
      if (room !== null) rects = resizeShared(before, id, edge, room, area, this.min());
      const rest = [...rects].filter(([key]) => key !== id);
      const snapped = edgeOnto(
        rects.get(id)!,
        edge,
        rest.map(([, r]) => r),
        area,
        this.snap(),
      );
      if (snapped.rect !== rects.get(id)) {
        if (rest.some(([, o]) => overlapsPx(snapped.rect, o))) continue;
        rects.set(id, snapped.rect);
      }
      // A window that shares the edge moves along with it: that is no snap.
      const still = rest.filter(([key, r]) => before.get(key) === r).map(([, r]) => r);
      on.push(...snapped.on.filter((l) => lines(still, area, l.axis).includes(l.at)));
    }
    return { rects, on };
  }

  protected startDrag(ev: PointerEvent, id: string, kind: Drag['kind']): void {
    if (ev.button !== 0 || this.narrow()) return;
    const bar = ev.currentTarget as Element;
    const control = (ev.target as Element).closest(CONTROLS);
    if (control && bar.contains(control)) return;
    // This also keeps the browser from moving the focus, so the window takes it here.
    ev.preventDefault();
    this.enter(id);
    if (this.big() !== null) return;
    // B-137: a second finger leaves the drag alone; a first press means that the end of the last one was lost.
    if (this.drag && !ev.isPrimary) return;
    this.stopDrag();
    bar.setPointerCapture?.(ev.pointerId);
    this.drag = {
      pointer: ev.pointerId,
      id,
      kind,
      startX: ev.clientX,
      startY: ev.clientY,
      start: this.px(),
    };
    this.dragged.set(id);
  }

  /** Ends the drag, if there is one, with the windows back where they were. */
  private stopDrag(): void {
    if (!this.drag) return;
    this.drag = null;
    this.dragged.set(null);
    this.snapLines.set([]);
    this.live.set(this.layout());
  }

  private dragTo(ev: PointerEvent): void {
    const d = this.drag;
    if (ev.pointerId !== d?.pointer) return;
    const { rects, on } = this.apply(
      d.start,
      d.id,
      d.kind,
      ev.clientX - d.startX,
      ev.clientY - d.startY,
      false,
    );
    this.live.set(this.toFractions(rects));
    const { width, height } = this.area();
    this.snapLines.set(
      on.map((l) => ({ axis: l.axis, at: (l.at / (l.axis === 'x' ? width : height)) * 100 })),
    );
  }

  private endDrag(ev: PointerEvent): void {
    const d = this.drag;
    if (ev.pointerId !== d?.pointer) return;
    this.stopDrag();
    const { rects } = this.apply(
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
    if (ev.target !== ev.currentTarget) return;
    if (this.big() !== null) {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      this.maximized.set(null);
      return;
    }
    if (!ev.altKey) return;
    // By physical key: macOS Option+digit types "¡" or "«", not the digit.
    const digit = /^Digit([1-9])$/.exec(ev.code)?.[1];
    const preset = digit ? WINDOW_PRESETS[Number(digit) - 1] : undefined;
    if (preset) {
      ev.preventDefault();
      const tiled = presetLayout(preset, [...this.px().keys()]);
      this.layout.set(this.live().map((r) => tiled.find((t) => t.id === r.id) ?? r));
      return;
    }
    const delta = KEY_DELTA[ev.key];
    if (!delta) return;
    ev.preventDefault();
    const [dx, dy] = [delta[0] * this.step(), delta[1] * this.step()];
    const kind: Drag['kind'] = !ev.shiftKey ? 'move' : dx ? 'right' : 'bottom';
    this.layout.set(this.toFractions(this.apply(this.px(), id, kind, dx, dy, true).rects));
  }
}
