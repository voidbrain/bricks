import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { BxButton, BxCard } from '@voidbrain/bricks/components';
import {
  applyBoardOpsV2,
  padPoint,
  upgradeBoard,
  validateSurfaceResult,
  type BoardItemKind,
  type BoardItemV2 as BoardItem,
  type BoardOp,
  type BoardSurfaceV2,
  type BoardTone,
} from '@voidbrain/bricks/contract';

/** The board card's words; English defaults, the consumer passes its own (Italian in 𖣂 NERV). */
export interface BoardLabels {
  box: string;
  note: string;
  group: string;
  addBox: string;
  addNote: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  labelField: string;
  connections: string;
  instructions: string;
  readOnlyInstructions: string;
  invalid: string;
  /** F-043-T03: the word before a box's pad names, and each tone's word. */
  pads: string;
  tones: Record<BoardTone, string>;
  /** F-080-T01: the word for an image item, before its alt text. */
  image: string;
}

const ENGLISH: BoardLabels = {
  box: 'Box',
  note: 'Note',
  group: 'Group',
  addBox: 'Add box',
  addNote: 'Add note',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  resetView: 'Reset view',
  labelField: 'Label',
  connections: 'Connections',
  instructions:
    'Arrow keys move an item (Shift: further), Space selects it, C connects the selected item to this one, Enter edits its label, Escape clears the selection. On the board itself, arrow keys pan.',
  readOnlyInstructions: 'On the board, arrow keys pan.',
  invalid: 'Invalid surface',
  pads: 'pads',
  tones: { neutral: 'neutral', info: 'info', ok: 'ok', warn: 'warning', danger: 'danger' },
  image: 'Image',
};

type Props = BoardSurfaceV2['props'];
const STEP = 10;
const BIG_STEP = 50;
const PAD = 40;
const ZOOMS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
const SIZES: Record<Exclude<BoardItemKind, 'group'>, { w: number; h: number }> = {
  box: { w: 120, h: 60 },
  note: { w: 160, h: 80 },
};

/** Where a line from `from`'s centre to `to`'s centre leaves `to`'s rectangle: the arrow tip. */
function edgePoint(from: BoardItem, to: BoardItem): { x: number; y: number } {
  const cx = to.x + to.w / 2;
  const cy = to.y + to.h / 2;
  const dx = from.x + from.w / 2 - cx;
  const dy = from.y + from.h / 2 - cy;
  if (!dx && !dy) return { x: cx, y: cy };
  const t = Math.min(
    dx ? to.w / 2 / Math.abs(dx) : Infinity,
    dy ? to.h / 2 / Math.abs(dy) : Infinity,
  );
  return { x: cx + dx * t, y: cy + dy * t };
}

/** The first `<prefix>-<n>` not yet used on the board. */
function freeId(props: Props, prefix: string): string {
  const used = new Set([...props.items.map((i) => i.id), ...props.links.map((l) => l.id)]);
  let n = 1;
  while (used.has(`${prefix}-${n}`)) n++;
  return `${prefix}-${n}`;
}

let nextBoardId = 0;

/**
 * `nerv-board-card` (F-021-T07): boxes, sticky notes, group frames and arrows on a board both the owner and a model
 * edit. The owner edits by pointer (drag an item; drag the board to pan) or by keys (arrows move, Space selects, C
 * connects, Enter labels; arrows on the board pan); every change is a validated `BoardOp` emitted as `changed`, made
 * by `author`. A model changes a board only through `applyBoardOps` in the consumer. `readOnly` (a generated view
 * such as a code graph) keeps pan and zoom only. F-080-T01: a version-2 image item draws its picture in its box, named
 * by its alt text, and moves like any item.
 */
@Component({
  selector: 'bx-board-card',
  imports: [BxCard, BxButton],
  template: `
    @let l = words();
    <bx-card [label]="title()">
      <h3 class="title">{{ title() }}</h3>
      @if (board(); as b) {
        <div class="toolbar" role="toolbar" [attr.aria-label]="title()">
          @if (!b.readOnly) {
            <bx-button size="sm" (pressed)="add('box')">{{ l.addBox }}</bx-button>
            <bx-button size="sm" (pressed)="add('note')">{{ l.addNote }}</bx-button>
            <bx-button size="sm" [disabled]="!selected().length" (pressed)="groupSelected()">
              {{ l.group }}
            </bx-button>
          }
          <bx-button size="sm" [disabled]="zoomAt() === zooms.length - 1" (pressed)="zoomBy(1)">
            {{ l.zoomIn }}
          </bx-button>
          <bx-button size="sm" [disabled]="zoomAt() === 0" (pressed)="zoomBy(-1)">{{ l.zoomOut }}</bx-button>
          <bx-button size="sm" (pressed)="resetView()">{{ l.resetView }}</bx-button>
        </div>
        @if (editing(); as e) {
          <label class="label-edit">
            <span>{{ l.labelField }}</span>
            <input
              class="label-field"
              type="text"
              maxlength="200"
              [value]="e.text"
              (input)="editing.set({ id: e.id, text: $any($event.target).value })"
              (keydown)="onLabelKey($event)"
            />
          </label>
        }
        <svg
          class="board"
          tabindex="0"
          role="group"
          [attr.aria-label]="title()"
          [attr.aria-describedby]="helpId"
          [attr.viewBox]="viewBox()"
          (keydown)="onBoardKey($event)"
          (pointerdown)="onBoardDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp($event)"
          (pointercancel)="onPointerUp($event)"
        >
          <defs>
            <marker [attr.id]="arrowId" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path class="arrow" d="M0 0L10 5L0 10z" />
            </marker>
          </defs>
          @for (i of groups(); track i.id) {
            <g
              class="item group"
              [attr.data-board-id]="i.id"
              [attr.role]="b.readOnly ? 'img' : 'button'"
              [attr.tabindex]="b.readOnly ? null : 0"
              [attr.aria-label]="name(i)"
              [attr.aria-pressed]="b.readOnly ? null : isSelected(i.id)"
              (keydown)="onItemKey($event, i)"
              (pointerdown)="onItemDown($event, i)"
            >
              <rect [attr.x]="i.x" [attr.y]="i.y" [attr.width]="i.w" [attr.height]="i.h" rx="8" />
              <text [attr.x]="i.x + 8" [attr.y]="i.y + 18" aria-hidden="true">{{ i.label }}</text>
            </g>
          }
          @for (k of lines(); track k.id) {
            <line
              class="link"
              [attr.data-tone]="k.tone"
              [attr.x1]="k.x1"
              [attr.y1]="k.y1"
              [attr.x2]="k.x2"
              [attr.y2]="k.y2"
              [attr.marker-end]="k.wire ? null : 'url(#' + arrowId + ')'"
            />
            @if (k.label) {
              <text class="link-label" [attr.x]="k.mx" [attr.y]="k.my - 4" text-anchor="middle" aria-hidden="true">
                {{ k.label }}
              </text>
            }
          }
          @for (i of cards(); track i.id) {
            <g
              class="item"
              [class.note]="i.kind === 'note'"
              [attr.data-tone]="i.tone ?? null"
              [attr.data-board-id]="i.id"
              [attr.role]="b.readOnly ? 'img' : 'button'"
              [attr.tabindex]="b.readOnly ? null : 0"
              [attr.aria-label]="name(i)"
              [attr.aria-pressed]="b.readOnly ? null : isSelected(i.id)"
              (keydown)="onItemKey($event, i)"
              (pointerdown)="onItemDown($event, i)"
            >
              <rect [attr.x]="i.x" [attr.y]="i.y" [attr.width]="i.w" [attr.height]="i.h" rx="4" />
              @if (i.kind === 'image') {
                <!-- F-080-T01: the picture fits its box; its alt text is the item's name -->
                <image
                  class="picture"
                  [attr.href]="i.imageUrl"
                  [attr.x]="i.x + 2"
                  [attr.y]="i.y + 2"
                  [attr.width]="i.w - 4"
                  [attr.height]="i.h - 4"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                />
              } @else {
                <foreignObject [attr.x]="i.x" [attr.y]="i.y" [attr.width]="i.w" [attr.height]="i.h" aria-hidden="true">
                  <div class="text">{{ i.label }}</div>
                </foreignObject>
              }
              @for (p of i.pads ?? []; track p.id) {
                @let at = padAt(i, p.id);
                <g class="pad" [attr.data-tone]="p.tone ?? null" aria-hidden="true">
                  <rect [attr.x]="at.x - 4" [attr.y]="at.y - 4" width="8" height="8" />
                  <text
                    [attr.x]="at.x + (p.side === 'left' ? 8 : p.side === 'right' ? -8 : 0)"
                    [attr.y]="at.y + (p.side === 'top' ? 16 : p.side === 'bottom' ? -8 : 4)"
                    [attr.text-anchor]="p.side === 'left' ? 'start' : p.side === 'right' ? 'end' : 'middle'"
                  >
                    {{ p.label }}
                  </text>
                </g>
              }
            </g>
          }
        </svg>
        <p class="bx-sr-only" [id]="helpId">{{ b.readOnly ? l.readOnlyInstructions : l.instructions }}</p>
        <ul class="connections bx-sr-only" [attr.aria-label]="l.connections">
          @for (k of lines(); track k.id) {
            <li>{{ k.text }}</li>
          }
        </ul>
      } @else {
        <p class="muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
    }
    .label-edit {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
    }
    .label-field {
      flex: 1 1 auto;
      min-inline-size: 0;
      min-block-size: 32px;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    .board {
      display: block;
      inline-size: 100%;
      block-size: var(--bx-board-height);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      touch-action: none;
      user-select: none;
    }
    .board:focus-visible,
    .item:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: 2px;
    }
    .item rect {
      fill: var(--bx-surface-raised);
      stroke: var(--bx-border);
      stroke-width: 1;
    }
    .item.note rect {
      fill: color-mix(in srgb, var(--bx-warn) 18%, var(--bx-surface-raised));
    }
    .item.group rect {
      fill: none;
      stroke: var(--bx-text-muted);
      stroke-dasharray: 6 4;
    }
    .item[aria-pressed='true'] rect {
      stroke: var(--bx-accent);
      stroke-width: 3;
    }
    .item[role='button'] {
      cursor: grab;
    }
    text {
      fill: var(--bx-text);
      font-family: var(--bx-font);
      font-size: var(--bx-font-size-sm);
    }
    .link {
      stroke: var(--bx-text-muted);
      stroke-width: 1.5;
    }
    /* F-043-T03: a tone on a box, a pad or a wire, from the status tokens. */
    [data-tone='neutral'] {
      --bx-board-tone: var(--bx-text-muted);
    }
    [data-tone='info'] {
      --bx-board-tone: var(--bx-info);
    }
    [data-tone='ok'] {
      --bx-board-tone: var(--bx-ok);
    }
    [data-tone='warn'] {
      --bx-board-tone: var(--bx-warn);
    }
    [data-tone='danger'] {
      --bx-board-tone: var(--bx-danger);
    }
    .item[data-tone] > rect {
      stroke: var(--bx-board-tone);
      stroke-width: 2;
    }
    .link[data-tone] {
      stroke: var(--bx-board-tone);
      stroke-width: 2;
    }
    .pad rect {
      fill: var(--bx-surface);
      stroke: var(--bx-text-muted);
    }
    .pad[data-tone] rect {
      fill: var(--bx-board-tone);
      stroke: var(--bx-board-tone);
    }
    .pad text {
      font-size: var(--bx-font-size-xs);
    }
    .arrow {
      fill: var(--bx-text-muted);
    }
    .link-label {
      fill: var(--bx-text-muted);
    }
    .text {
      box-sizing: border-box;
      block-size: 100%;
      padding: var(--bx-space-2);
      overflow: hidden;
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .muted {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxBoardCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<BoardLabels>>({});
  /** F-080-T01: the consumer's pattern for an image item's source; the default accepts relative paths only. */
  readonly imageUrlPattern = input<RegExp | undefined>(undefined);
  /** Who the owner's edits are attributed to. */
  readonly author = input('owner');
  /** Each edit, validated and already applied here; the consumer saves it. */
  readonly changed = output<BoardOp>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly uid = nextBoardId++;
  protected readonly helpId = `bx-board-${this.uid}-help`;
  protected readonly arrowId = `bx-board-${this.uid}-arrow`;
  protected readonly zooms = ZOOMS;
  protected readonly words = computed<BoardLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  private readonly valid = computed(() => {
    const r = validateSurfaceResult(this.surface(), { imageUrlPattern: this.imageUrlPattern() });
    return r.ok && r.surface.component === 'nerv-board-card' ? upgradeBoard(r.surface).props : null;
  });
  protected readonly title = computed(() => this.valid()?.title ?? 'Board');
  /** The board as edited here; a new payload replaces it. */
  protected readonly board = linkedSignal<Props | null, Props | null>({
    source: this.valid,
    computation: (p) => p,
  });
  protected readonly selected = linkedSignal<unknown, string[]>({
    source: this.valid,
    computation: () => [],
  });
  protected readonly editing = signal<{ id: string; text: string } | null>(null);
  protected readonly zoomAt = linkedSignal<unknown, number>({
    source: this.valid,
    computation: () => 3,
  });
  private readonly pan = linkedSignal<unknown, { x: number; y: number }>({
    source: this.valid,
    computation: () => ({ x: 0, y: 0 }),
  });
  /** The board's extent when it arrived, so editing does not move the view. */
  private readonly extent = computed(() => {
    const items = this.valid()?.items ?? [];
    const x0 = Math.min(0, ...items.map((i) => i.x)) - PAD;
    const y0 = Math.min(0, ...items.map((i) => i.y)) - PAD;
    const x1 = Math.max(400, ...items.map((i) => i.x + i.w)) + PAD;
    const y1 = Math.max(240, ...items.map((i) => i.y + i.h)) + PAD;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  });
  protected readonly viewBox = computed(() => {
    const e = this.extent();
    const z = ZOOMS[this.zoomAt()]!;
    const w = e.w / z;
    const h = e.h / z;
    const p = this.pan();
    const r = (v: number) => Math.round(v * 100) / 100;
    return `${r(e.x + (e.w - w) / 2 + p.x)} ${r(e.y + (e.h - h) / 2 + p.y)} ${r(w)} ${r(h)}`;
  });

  protected readonly groups = computed(
    () => this.board()?.items.filter((i) => i.kind === 'group') ?? [],
  );
  protected readonly cards = computed(
    () => this.board()?.items.filter((i) => i.kind !== 'group') ?? [],
  );
  protected readonly lines = computed(() => {
    const b = this.board();
    if (!b) return [];
    const byId = new Map(b.items.map((i) => [i.id, i]));
    return b.links.map((k) => {
      const from = byId.get(k.from)!;
      const to = byId.get(k.to)!;
      const tip = (k.toPad && padPoint(to, k.toPad)) || edgePoint(from, to);
      const start = (k.fromPad && padPoint(from, k.fromPad)) || edgePoint(to, from);
      const pad = (i: BoardItem, id?: string) =>
        id ? ` ${i.pads?.find((p) => p.id === id)?.label ?? id}` : '';
      return {
        id: k.id,
        wire: !!(k.fromPad || k.toPad),
        tone: k.tone ?? null,
        label: k.label ?? '',
        x1: start.x,
        y1: start.y,
        x2: tip.x,
        y2: tip.y,
        mx: (start.x + tip.x) / 2,
        my: (start.y + tip.y) / 2,
        text: `${from.label || from.id}${pad(from, k.fromPad)} → ${to.label || to.id}${pad(to, k.toPad)}${k.label ? `: ${k.label}` : ''}`,
      };
    });
  });

  private drag: {
    pointer: number;
    id: string | null;
    x: number;
    y: number;
    ox: number;
    oy: number;
  } | null = null;

  constructor() {
    // The label field takes focus when it opens.
    afterRenderEffect({
      write: () => {
        if (this.editing()) this.host.querySelector<HTMLInputElement>('input.label-field')?.focus();
      },
    });
  }

  protected name(i: BoardItem): string {
    const l = this.words();
    if (i.kind === 'image') return `${l.image}: ${i.alt}${i.label ? `, ${i.label}` : ''}`;
    const kind = i.kind === 'box' ? l.box : i.kind === 'note' ? l.note : l.group;
    const group = i.group ? this.board()?.items.find((g) => g.id === i.group) : undefined;
    const tone = i.tone ? `, ${l.tones[i.tone]}` : '';
    const pads = i.pads?.length
      ? `, ${l.pads} ${i.pads.map((p) => p.label || p.id).join(', ')}`
      : '';
    return `${kind}: ${i.label}${group ? `, in ${group.label}` : ''}${tone}${pads}`;
  }

  protected padAt(i: BoardItem, pad: string): { x: number; y: number } {
    return padPoint(i, pad)!;
  }

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  /** Applies one of the owner's edits here and emits it; an edit the board rules refuse changes nothing. */
  private edit(op: BoardOp): boolean {
    const b = this.board();
    if (!b || b.readOnly) return false;
    const r = applyBoardOpsV2(b, [op], { imageUrlPattern: this.imageUrlPattern() });
    if (!r.ok) return false;
    this.board.set(r.props);
    this.changed.emit(op);
    return true;
  }

  protected add(kind: 'box' | 'note'): void {
    const b = this.board();
    if (!b) return;
    const [vx, vy, vw, vh] = this.viewBox().split(' ').map(Number) as [
      number,
      number,
      number,
      number,
    ];
    const { w, h } = SIZES[kind];
    const item = {
      id: freeId(b, kind),
      kind,
      x: Math.round(vx + (vw - w) / 2),
      y: Math.round(vy + (vh - h) / 2),
      w,
      h,
      label: '',
    };
    if (this.edit({ op: 'add', by: this.author(), item }))
      this.editing.set({ id: item.id, text: '' });
  }

  protected groupSelected(): void {
    const b = this.board();
    const members = b?.items.filter((i) => this.isSelected(i.id) && i.kind !== 'group') ?? [];
    if (!b || !members.length) return;
    const x = Math.min(...members.map((i) => i.x)) - 20;
    const y = Math.min(...members.map((i) => i.y)) - 30;
    const w = Math.max(...members.map((i) => i.x + i.w)) + 20 - x;
    const h = Math.max(...members.map((i) => i.y + i.h)) + 20 - y;
    const group = {
      id: freeId(b, 'group'),
      kind: 'group' as const,
      x,
      y,
      w,
      h,
      label: this.words().group,
    };
    if (!this.edit({ op: 'add', by: this.author(), item: group })) return;
    this.edit({ op: 'group', by: this.author(), ids: members.map((i) => i.id), group: group.id });
    this.selected.set([]);
  }

  protected zoomBy(step: number): void {
    this.zoomAt.update((z) => Math.max(0, Math.min(ZOOMS.length - 1, z + step)));
  }

  protected resetView(): void {
    this.zoomAt.set(3);
    this.pan.set({ x: 0, y: 0 });
  }

  protected onBoardKey(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) return;
    const d = (event.shiftKey ? BIG_STEP : STEP * 4) / ZOOMS[this.zoomAt()]!;
    const move = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[
      event.key
    ];
    if (!move) return;
    event.preventDefault();
    this.pan.update((p) => ({ x: p.x + move[0]!, y: p.y + move[1]! }));
  }

  protected onItemKey(event: KeyboardEvent, i: BoardItem): void {
    if (this.board()?.readOnly) return;
    const d = event.shiftKey ? BIG_STEP : STEP;
    const move = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[
      event.key
    ];
    if (move) {
      event.preventDefault();
      event.stopPropagation();
      this.edit({ op: 'move', by: this.author(), id: i.id, x: i.x + move[0]!, y: i.y + move[1]! });
      return;
    }
    if (event.key === ' ') {
      event.preventDefault();
      this.selected.update((s) => (s.includes(i.id) ? s.filter((x) => x !== i.id) : [...s, i.id]));
    } else if (event.key === 'c' || event.key === 'C') {
      const [from] = this.selected();
      if (this.selected().length !== 1 || from === i.id) return;
      event.preventDefault();
      const link = { id: freeId(this.board()!, 'link'), from: from!, to: i.id };
      if (this.edit({ op: 'connect', by: this.author(), link })) this.selected.set([]);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.editing.set({ id: i.id, text: i.label });
    } else if (event.key === 'Escape') {
      this.selected.set([]);
    }
  }

  protected onLabelKey(event: KeyboardEvent): void {
    const e = this.editing();
    if (!e || (event.key !== 'Enter' && event.key !== 'Escape')) return;
    event.preventDefault();
    if (event.key === 'Enter')
      this.edit({ op: 'label', by: this.author(), id: e.id, label: e.text.trim() });
    this.editing.set(null);
    this.host.querySelector<SVGGElement>(`[data-board-id="${CSS.escape(e.id)}"]`)?.focus();
  }

  /** Pointer position in board units, or null where the browser cannot tell (no layout). */
  private point(event: PointerEvent): { x: number; y: number } | null {
    const svg = this.host.querySelector<SVGSVGElement>('svg.board');
    const m = svg?.getScreenCTM?.();
    if (!svg || !m) return null;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  protected onItemDown(event: PointerEvent, i: BoardItem): void {
    if (this.board()?.readOnly || event.button !== 0) return;
    const p = this.point(event);
    if (!p) return;
    event.stopPropagation();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.drag = { pointer: event.pointerId, id: i.id, x: p.x, y: p.y, ox: i.x, oy: i.y };
  }

  protected onBoardDown(event: PointerEvent): void {
    if (event.button !== 0 || this.drag) return;
    const p = this.point(event);
    if (!p) return;
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    const pan = this.pan();
    this.drag = {
      pointer: event.pointerId,
      id: null,
      x: event.clientX,
      y: event.clientY,
      ox: pan.x,
      oy: pan.y,
    };
  }

  protected onPointerMove(event: PointerEvent): void {
    const d = this.drag;
    if (!d || event.pointerId !== d.pointer) return;
    if (d.id === null) {
      // Pan: the board follows the pointer, in board units at the current zoom.
      const svg = this.host.querySelector<SVGSVGElement>('svg.board')!;
      const scale = Number(this.viewBox().split(' ')[2]) / (svg.getBoundingClientRect().width || 1);
      this.pan.set({
        x: d.ox - (event.clientX - d.x) * scale,
        y: d.oy - (event.clientY - d.y) * scale,
      });
      return;
    }
    const p = this.point(event);
    const b = this.board();
    if (!p || !b) return;
    const x = Math.round(d.ox + p.x - d.x);
    const y = Math.round(d.oy + p.y - d.y);
    this.board.set({ ...b, items: b.items.map((i) => (i.id === d.id ? { ...i, x, y } : i)) });
  }

  protected onPointerUp(event: PointerEvent): void {
    const d = this.drag;
    if (!d || event.pointerId !== d.pointer) return;
    this.drag = null;
    if (d.id === null) return;
    const item = this.board()?.items.find((i) => i.id === d.id);
    if (!item || (item.x === d.ox && item.y === d.oy)) return;
    // Back to where it started, then the move as one validated edit.
    const b = this.board()!;
    this.board.set({
      ...b,
      items: b.items.map((i) => (i.id === d.id ? { ...i, x: d.ox, y: d.oy } : i)),
    });
    this.edit({ op: 'move', by: this.author(), id: item.id, x: item.x, y: item.y });
  }
}
