import {
  booleanAttribute,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { DEFAULT_SERIES_TONES, chartToneColor } from './chart-base';

/** A branch, tag or HEAD name drawn as a chip on its commit. */
export interface GitRef {
  readonly name: string;
  readonly kind: 'branch' | 'tag' | 'head';
}

/** One commit as the host gives it, newest first; `parents` by hash, the first parent first. */
export interface GitCommit {
  readonly hash: string;
  readonly parents: readonly string[];
  readonly subject: string;
  readonly author: string;
  /** The date in the host's words. */
  readonly date: string;
  readonly refs?: readonly GitRef[];
}

/** The hidden words read before each chip's name, one per ref kind, and the word read on the marked commit. */
export type GitGraphLabels = Readonly<Record<GitRef['kind'] | 'marked', string>>;

const GIT_GRAPH_LABELS: GitGraphLabels = {
  branch: 'branch',
  tag: 'tag',
  head: 'head',
  marked: 'compare from',
};

/**
 * F-006-T31: a menu asked for on a commit: its hash, the chip it was asked on (null on the row), and the place for a
 * `bx-menu`, in viewport pixels.
 */
export interface GitGraphMenuRequest {
  readonly hash: string;
  readonly ref: GitRef | null;
  readonly x: number;
  readonly y: number;
}

const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 8;

/**
 * One line of a row's lane graph: `up` from lane `from` at the row's top into the commit's dot (lane `to`), `down`
 * from the dot (`from`) to lane `to` at the bottom, `through` a lane passing from the top (`from`) to the bottom (`to`).
 */
export interface GitGraphLine {
  readonly from: number;
  readonly to: number;
  readonly part: 'up' | 'down' | 'through';
}

export interface GitGraphRow {
  readonly commit: GitCommit;
  /** The lane of the commit's dot. */
  readonly lane: number;
  readonly lines: readonly GitGraphLine[];
  /** The lanes the row spans. */
  readonly width: number;
}

const trim = (lanes: (string | null)[]) => {
  while (lanes.length && lanes[lanes.length - 1] === null) lanes.pop();
  return lanes;
};

/**
 * F-006-T12: lays out commits (newest first) in lanes: each lane waits for a commit; a commit takes the first lane
 * waiting for it (or a free one), every other lane waiting for it curves into it (a fork seen from above), its first
 * parent continues its lane and each other parent curves out to the lane waiting for it or to a new one (a merge).
 */
export function layoutGitGraph(commits: readonly GitCommit[]): GitGraphRow[] {
  let lanes: (string | null)[] = [];
  return commits.map((commit) => {
    const before = lanes;
    const lines: GitGraphLine[] = [];
    let lane = before.indexOf(commit.hash);
    const after = before.map((h) => (h === commit.hash ? null : h));
    if (lane < 0) {
      lane = after.indexOf(null);
      if (lane < 0) lane = after.length;
    }
    before.forEach((h, i) => {
      if (h === commit.hash) lines.push({ from: i, to: lane, part: 'up' });
    });
    commit.parents.forEach((parent, p) => {
      let to: number;
      if (p === 0) {
        to = lane;
      } else {
        to = after.indexOf(parent);
        if (to < 0) {
          to = after.findIndex((h, i) => h === null && i !== lane);
          if (to < 0) to = Math.max(after.length, lane + 1);
        }
      }
      after[to] = parent;
      lines.push({ from: lane, to, part: 'down' });
    });
    const next = trim(after.map((h) => h ?? null));
    before.forEach((h, i) => {
      if (h !== null && h !== commit.hash)
        lines.push({ from: i, to: next.indexOf(h), part: 'through' });
    });
    lanes = next;
    return { commit, lane, lines, width: Math.max(before.length, next.length, lane + 1) };
  });
}

const LANE = 14;
const OVERSCAN = 5;
let nextGraphId = 0;

/**
 * A repository's history like VS Code's graph (F-006-T12): one row per commit (subject, branch and tag chips, short
 * hash, author, date) with its lane graph on the left, one colour per lane, merge and fork curves. A listbox named by
 * `label`: arrows, Home and End move, Enter or Space or a click selects (`[(selected)]`, the hash). Only the rows in
 * view are drawn, so thousands of commits scroll smoothly; the host gives the commits with their parents, newest
 * first, and sets the height (the box scrolls).
 */
@Component({
  selector: 'bx-git-graph',
  template: `
    <div
      class="bx-gg-scroll"
      role="listbox"
      tabindex="0"
      [attr.aria-label]="label()"
      [attr.aria-activedescendant]="activeId()"
      (scroll)="onScroll($event)"
      (keydown)="onKey($event)"
    >
      <div class="bx-gg-spacer" [style.height.px]="rows().length * rowHeight()">
        @for (r of visible(); track r.row.commit.hash) {
          <div
            class="bx-gg-row"
            role="option"
            [id]="optionId(r.index)"
            [attr.aria-selected]="r.row.commit.hash === selected()"
            [attr.aria-setsize]="rows().length"
            [attr.aria-posinset]="r.index + 1"
            [class.bx-git-graph-active]="r.index === active()"
            [style.top.px]="r.index * rowHeight()"
            [style.height.px]="rowHeight()"
            (click)="choose(r.index)"
            (contextmenu)="contextMenu($event, r.index)"
            (pointerdown)="pressStart($event, r.index)"
            (pointermove)="pressMove($event)"
            (pointerup)="pressEnd()"
            (pointercancel)="pressEnd()"
          >
            <svg
              class="bx-gg-lanes"
              aria-hidden="true"
              [attr.width]="laneWidth()"
              [attr.height]="rowHeight()"
            >
              @for (l of r.row.lines; track $index) {
                <path [attr.d]="linePath(l)" [attr.stroke]="laneColor(l.part === 'down' ? l.to : l.from)" />
              }
              <circle
                [attr.cx]="x(r.row.lane)"
                [attr.cy]="rowHeight() / 2"
                r="4"
                [attr.fill]="r.row.commit.parents.length > 1 ? 'var(--bx-surface-raised)' : laneColor(r.row.lane)"
                [attr.stroke]="laneColor(r.row.lane)"
              />
            </svg>
            @if (r.row.commit.hash === marked()) {
              <span class="bx-gg-mark">
                <span aria-hidden="true">⇄</span>
                <span class="bx-sr-only">{{ words().marked }}</span>
              </span>
            }
            <span class="bx-gg-subject">{{ r.row.commit.subject }}</span>
            @for (ref of r.row.commit.refs ?? []; track ref.name) {
              <span
                class="bx-gg-chip"
                [attr.data-kind]="ref.kind"
                [attr.data-ref]="ref.name"
                [style.--bx-gg-lane]="laneColor(r.row.lane)"
              >
                <span class="bx-sr-only">{{ words()[ref.kind] }}</span>
                {{ ref.name }}
              </span>
            }
            <span class="bx-gg-hash">{{ r.row.commit.hash.slice(0, 7) }}</span>
            <span class="bx-gg-meta">{{ r.row.commit.author }} · {{ r.row.commit.date }}</span>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
      block-size: 100%;
      min-block-size: 8rem;
    }
    .bx-gg-scroll {
      position: relative;
      block-size: 100%;
      overflow: auto;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    .bx-gg-scroll:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-gg-spacer {
      position: relative;
      min-inline-size: 100%;
    }
    .bx-gg-row {
      position: absolute;
      inset-inline: 0;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      padding-inline-end: var(--bx-space-2);
      white-space: nowrap;
      cursor: pointer;
    }
    .bx-gg-row:hover {
      background: var(--bx-surface-sunken);
    }
    .bx-gg-row[aria-selected='true'] {
      background: var(--bx-surface-sunken);
      box-shadow: inset 3px 0 0 var(--bx-accent);
    }
    .bx-gg-scroll:focus-visible .bx-gg-row.bx-git-graph-active {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-gg-lanes {
      flex: none;
      fill: none;
      stroke-width: 2;
    }
    .bx-gg-subject {
      flex: 1 1 auto;
      min-inline-size: 6rem;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-gg-row:has(.bx-gg-mark) {
      box-shadow: inset 0 -2px 0 var(--bx-accent);
    }
    /* Both: the marked commit that is also selected keeps the selection's bar. */
    .bx-gg-row[aria-selected='true']:has(.bx-gg-mark) {
      box-shadow:
        inset 3px 0 0 var(--bx-accent),
        inset 0 -2px 0 var(--bx-accent);
    }
    .bx-gg-mark {
      flex: none;
      color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-gg-chip {
      flex: none;
      padding: 0 var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-gg-lane, var(--bx-border));
      border-radius: var(--bx-radius-sm);
      font-size: var(--bx-font-size-xs);
    }
    .bx-gg-chip[data-kind='tag'] {
      border-style: dashed;
    }
    .bx-gg-chip[data-kind='head'] {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-gg-hash {
      flex: none;
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-gg-meta {
      flex: none;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
  `,
})
export class BxGitGraph {
  readonly label = input.required<string>();
  readonly commits = input<readonly GitCommit[]>([]);
  readonly selected = model<string | null>(null);
  readonly rowHeight = input(28);
  readonly labels = input<Partial<GitGraphLabels>>({});
  /** The commit marked as the first side of a comparison (the hash); the host sets it, for example from the menu. */
  readonly marked = model<string | null>(null);
  /**
   * The page draws a menu: on, a right click, Shift+F10, the menu key and a long touch press ask for it with
   * `menuRequest`; off, the browser's own menu shows as before.
   */
  readonly menu = input(false, { transform: booleanAttribute });
  /** A menu was asked for on a commit; the commit is selected. The page draws a `bx-menu` at x, y and calls `focus()` when it closes. */
  readonly menuRequest = output<GitGraphMenuRequest>();

  protected readonly words = computed(() => ({ ...GIT_GRAPH_LABELS, ...this.labels() }));

  private readonly uid = `bx-gg-${++nextGraphId}`;
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly scrollTop = signal(0);
  private readonly viewport = signal(0);

  protected readonly rows = computed(() => layoutGitGraph(this.commits()));
  protected readonly laneWidth = computed(
    () => Math.max(1, ...this.rows().map((r) => r.width)) * LANE,
  );
  /** The row the keyboard is on; it follows the selection when that changes from outside. */
  protected readonly active = linkedSignal(() =>
    Math.max(
      0,
      this.commits().findIndex((c) => c.hash === this.selected()),
    ),
  );
  protected readonly visible = computed(() => {
    const h = this.rowHeight();
    const rows = this.rows();
    const start = Math.max(0, Math.floor(this.scrollTop() / h) - OVERSCAN);
    const end = Math.min(
      rows.length,
      Math.ceil((this.scrollTop() + this.viewport()) / h) + OVERSCAN,
    );
    const out = [];
    for (let i = start; i < end; i++) out.push({ index: i, row: rows[i]! });
    const a = this.active();
    if (rows[a] && (a < start || a >= end)) out.push({ index: a, row: rows[a] });
    return out;
  });
  protected readonly activeId = computed(() =>
    this.rows().length ? this.optionId(this.active()) : null,
  );

  constructor() {
    let observer: ResizeObserver | undefined;
    afterNextRender(() => {
      const box = this.host.querySelector<HTMLElement>('.bx-gg-scroll')!;
      this.measure(box.clientHeight);
      if (typeof ResizeObserver !== 'function') return;
      observer = new ResizeObserver(() => this.measure(box.clientHeight));
      observer.observe(box);
    });
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      this.pressEnd();
    });
  }

  /** Sets the height in view, in px (the graph measures its own box; a host or a test may set it). */
  measure(height: number): void {
    this.viewport.set(height);
  }

  /** Puts the focus on the graph again, for the page to call when its menu closes. */
  focus(): void {
    this.host.querySelector<HTMLElement>('.bx-gg-scroll')?.focus();
  }

  private press: { id: number; x: number; y: number; timer: ReturnType<typeof setTimeout> } | null =
    null;
  /** A long press asked for the menu: the browser's own contextmenu that may follow does not ask again. */
  private pressed = false;

  private ask(index: number, x: number, y: number, ref: GitRef | null = null): void {
    const hash = this.rows()[index]?.commit.hash;
    if (!hash) return;
    this.choose(index);
    this.menuRequest.emit({ hash, ref, x, y });
  }

  protected contextMenu(ev: MouseEvent, index: number): void {
    if (!this.menu()) return;
    ev.preventDefault();
    this.pressEnd();
    if (this.pressed) {
      this.pressed = false;
      return;
    }
    const name = (ev.target as HTMLElement).closest<HTMLElement>('.bx-gg-chip')?.dataset['ref'];
    const ref = this.rows()[index]?.commit.refs?.find((r) => r.name === name) ?? null;
    this.ask(index, ev.clientX, ev.clientY, ref);
  }

  protected pressStart(ev: PointerEvent, index: number): void {
    this.pressEnd();
    this.pressed = false;
    if (!this.menu() || ev.pointerType !== 'touch') return;
    const { clientX: x, clientY: y } = ev;
    const timer = setTimeout(() => {
      this.press = null;
      this.pressed = true;
      this.ask(index, x, y);
    }, LONG_PRESS_MS);
    this.press = { id: ev.pointerId, x, y, timer };
  }

  protected pressMove(ev: PointerEvent): void {
    const p = this.press;
    if (p?.id === ev.pointerId && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > LONG_PRESS_SLOP)
      this.pressEnd();
  }

  protected pressEnd(): void {
    if (this.press) clearTimeout(this.press.timer);
    this.press = null;
  }

  protected optionId(index: number): string {
    return `${this.uid}-${index}`;
  }

  protected x(lane: number): number {
    return lane * LANE + LANE / 2;
  }

  protected laneColor(lane: number): string {
    return chartToneColor(DEFAULT_SERIES_TONES[lane % DEFAULT_SERIES_TONES.length]!);
  }

  protected linePath(l: GitGraphLine): string {
    const h = this.rowHeight();
    const mid = h / 2;
    const [y0, y1] = l.part === 'up' ? [0, mid] : l.part === 'down' ? [mid, h] : [0, h];
    const [x0, x1] = [this.x(l.from), this.x(l.to)];
    if (x0 === x1) return `M ${x0} ${y0} L ${x1} ${y1}`;
    const ym = (y0 + y1) / 2;
    return `M ${x0} ${y0} C ${x0} ${ym} ${x1} ${ym} ${x1} ${y1}`;
  }

  protected onScroll(ev: Event): void {
    this.scrollTop.set((ev.target as HTMLElement).scrollTop);
  }

  protected choose(index: number): void {
    this.active.set(index);
    const hash = this.rows()[index]?.commit.hash;
    if (hash) this.selected.set(hash);
  }

  protected onKey(ev: KeyboardEvent): void {
    const n = this.rows().length;
    if (!n) return;
    const page = Math.max(1, Math.floor(this.viewport() / this.rowHeight()) - 1);
    const to: Record<string, number> = {
      ArrowDown: this.active() + 1,
      ArrowUp: this.active() - 1,
      PageDown: this.active() + page,
      PageUp: this.active() - page,
      Home: 0,
      End: n - 1,
    };
    if (this.menu() && (ev.key === 'ContextMenu' || (ev.key === 'F10' && ev.shiftKey))) {
      ev.preventDefault();
      const row = this.host.querySelector<HTMLElement>(`#${this.optionId(this.active())}`);
      const box = (row ?? this.host).getBoundingClientRect();
      this.ask(this.active(), box.left, box.bottom);
      return;
    }
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      this.choose(this.active());
      return;
    }
    if (!(ev.key in to)) return;
    ev.preventDefault();
    const index = Math.min(n - 1, Math.max(0, to[ev.key]!));
    this.active.set(index);
    this.reveal(index);
  }

  /** Scrolls so row `index` is in view. */
  private reveal(index: number): void {
    const box = this.host.querySelector<HTMLElement>('.bx-gg-scroll');
    if (!box) return;
    const h = this.rowHeight();
    const top = index * h;
    const view = this.viewport();
    let next = this.scrollTop();
    if (top < next) next = top;
    else if (top + h > next + view) next = top + h - view;
    box.scrollTop = next;
    this.scrollTop.set(next);
  }
}
