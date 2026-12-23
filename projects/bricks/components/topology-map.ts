import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import type { BadgeTone } from './badge';

/**
 * One node of the map: placed by the host at `x`, `y` (percent of the map's width and height), its state in words and
 * a tone (`bx-badge`'s tones) that colours its marker.
 */
export interface TopologyNode {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly state: string;
  readonly tone: BadgeTone;
}

/** A link between two nodes, its state in words and a tone that colours and dashes its line. */
export interface TopologyLink {
  readonly from: string;
  readonly to: string;
  readonly state: string;
  readonly tone: BadgeTone;
}

/** A packet that travels a link once, from `from` to `to`; a new `id` sends a new one. */
export interface TopologyPacket {
  readonly id: string;
  readonly from: string;
  readonly to: string;
}

export interface TopologyMapLabels {
  /** Between a link's two ends: "North to Hub: up". */
  readonly linkTo: string;
  /** Names the list of links, said to screen readers. */
  readonly links: string;
}

export type TopologyDirection = 'up' | 'down' | 'left' | 'right';

const ARROWS: Record<string, TopologyDirection> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

/**
 * F-075-T01: the nearest node from `fromId` in an arrow's direction (distance along the arrow plus twice the distance
 * across it), or null when no node lies that way.
 */
export function topologyNeighbour(
  nodes: readonly TopologyNode[],
  fromId: string,
  direction: TopologyDirection,
): string | null {
  const from = nodes.find((n) => n.id === fromId);
  if (!from) return null;
  let best: string | null = null;
  let bestScore = Infinity;
  for (const n of nodes) {
    const dx = n.x - from.x;
    const dy = n.y - from.y;
    const along = { up: -dy, down: dy, left: -dx, right: dx }[direction];
    const across = direction === 'up' || direction === 'down' ? Math.abs(dx) : Math.abs(dy);
    if (n.id === fromId || along <= 0) continue;
    const score = along + 2 * across;
    if (score < bestScore) {
      bestScore = score;
      best = n.id;
    }
  }
  return best;
}

/**
 * F-075-T01 (for 𖣂 NERV:F-130-T32, the bases map): a network of nodes placed by the host and the links between them,
 * each with a live state in words and a tone (a line's tone also sets its dash, never colour alone). Nodes are buttons
 * named by their label and state; one is in the tab order, the arrow keys move between nearest nodes and Enter or a
 * click selects one (`[(selected)]`, `aria-pressed`). Each link is said in words in a list for screen readers.
 * `packets` travel their link once; reduced motion or a hidden page stops them (`data-moving`).
 */
@Component({
  selector: 'bx-topology-map',
  host: { '[attr.data-moving]': 'moving()' },
  template: `
    <div class="bx-tm" role="group" [attr.aria-label]="label()">
      <svg class="bx-tm-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        @for (l of drawnLinks(); track $index) {
          <svg:line
            class="bx-tm-link"
            [attr.data-tone]="l.tone"
            [attr.x1]="l.a.x"
            [attr.y1]="l.a.y"
            [attr.x2]="l.b.x"
            [attr.y2]="l.b.y"
          />
        }
      </svg>
      @if (moving()) {
        @for (p of drawnPackets(); track p.id) {
          <span
            class="bx-tm-packet"
            aria-hidden="true"
            [style.--x0]="p.a.x + '%'"
            [style.--y0]="p.a.y + '%'"
            [style.--x1]="p.b.x + '%'"
            [style.--y1]="p.b.y + '%'"
          ></span>
        }
      }
      @for (n of nodes(); track n.id) {
        <button
          type="button"
          class="bx-tm-node"
          [attr.data-node-id]="n.id"
          [attr.data-tone]="n.tone"
          [style.left]="n.x + '%'"
          [style.top]="n.y + '%'"
          [tabIndex]="n.id === current() ? 0 : -1"
          [attr.aria-pressed]="n.id === selected()"
          (click)="choose(n.id)"
          (keydown)="move($event, n.id)"
        >
          <span class="bx-tm-mark" aria-hidden="true"></span>
          <span class="bx-tm-label">{{ n.label }}</span>&ngsp;
          <span class="bx-tm-state">{{ n.state }}</span>
        </button>
      }
      <ul class="bx-tm-links bx-sr-only" [attr.aria-label]="words().links">
        @for (l of drawnLinks(); track $index) {
          <li>{{ l.a.label }} {{ words().linkTo }} {{ l.b.label }}: {{ l.state }}</li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-tm {
      position: relative;
      block-size: var(--bx-topology-map-height);
      margin-inline: var(--bx-space-4);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
    }
    .bx-tm-lines {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      overflow: visible;
    }
    .bx-tm-link {
      stroke: var(--tone);
      stroke-width: 2px;
      vector-effect: non-scaling-stroke;
      stroke-dasharray: 10 3;
      --tone: var(--bx-accent);
    }
    .bx-tm-link[data-tone='ok'] {
      --tone: var(--bx-ok);
      stroke-dasharray: none;
    }
    .bx-tm-link[data-tone='warn'] {
      --tone: var(--bx-warn);
      stroke-dasharray: 6 4;
    }
    .bx-tm-link[data-tone='danger'] {
      --tone: var(--bx-danger);
      stroke-dasharray: 2 4;
      stroke-width: 3px;
    }
    .bx-tm-link[data-tone='info'] {
      --tone: var(--bx-info);
      stroke-dasharray: 6 2 1 2;
    }
    .bx-tm-link[data-tone='neutral'] {
      --tone: var(--bx-text-muted);
      stroke-dasharray: 1 4;
    }
    .bx-tm-node {
      position: absolute;
      display: grid;
      justify-items: center;
      gap: 2px;
      translate: -50% -0.375rem;
      padding: 0 var(--bx-space-1);
      border: 0;
      border-radius: var(--bx-radius);
      background: none;
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      line-height: 1.2;
      white-space: nowrap;
      cursor: pointer;
      --tone: var(--bx-accent);
    }
    .bx-tm-node[data-tone='ok'] {
      --tone: var(--bx-ok);
    }
    .bx-tm-node[data-tone='warn'] {
      --tone: var(--bx-warn);
    }
    .bx-tm-node[data-tone='danger'] {
      --tone: var(--bx-danger);
    }
    .bx-tm-node[data-tone='info'] {
      --tone: var(--bx-info);
    }
    .bx-tm-node[data-tone='neutral'] {
      --tone: var(--bx-text-muted);
    }
    .bx-tm-node:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-tm-mark {
      inline-size: 0.75rem;
      block-size: 0.75rem;
      border: var(--bx-line-width) solid var(--bx-surface);
      background: var(--tone);
    }
    .bx-tm-node[aria-pressed='true'] .bx-tm-mark {
      outline: 2px solid var(--bx-text);
      outline-offset: 2px;
    }
    .bx-tm-node[aria-pressed='true'] .bx-tm-label {
      font-weight: var(--bx-font-weight-bold);
      text-decoration: underline;
    }
    .bx-tm-label,
    .bx-tm-state {
      padding-inline: 2px;
      background: var(--bx-surface-sunken);
    }
    .bx-tm-state {
      color: var(--bx-text-muted);
    }
    .bx-tm-packet {
      position: absolute;
      inline-size: 0.5rem;
      block-size: 0.5rem;
      translate: -50% -50%;
      border-radius: 50%;
      background: var(--bx-info);
      pointer-events: none;
      animation: bx-tm-travel 1.4s ease-in-out forwards;
    }
    @keyframes bx-tm-travel {
      from {
        left: var(--x0);
        top: var(--y0);
        opacity: 1;
      }
      85% {
        opacity: 1;
      }
      to {
        left: var(--x1);
        top: var(--y1);
        opacity: 0;
      }
    }
  `,
})
export class BxTopologyMap {
  readonly nodes = input<readonly TopologyNode[]>([]);
  readonly links = input<readonly TopologyLink[]>([]);
  readonly packets = input<readonly TopologyPacket[]>([]);
  /** Names the map for screen readers. */
  readonly label = input.required<string>();
  readonly labels = input<Partial<TopologyMapLabels>>({});
  /** The selected node's id, bound with `[(selected)]`. */
  readonly selected = model<string | null>(null);

  protected readonly words = computed<TopologyMapLabels>(() => ({
    linkTo: 'to',
    links: 'Links',
    ...this.labels(),
  }));
  private readonly byId = computed(() => new Map(this.nodes().map((n) => [n.id, n])));
  /** The links whose two ends are on the map, with those ends. */
  protected readonly drawnLinks = computed(() =>
    this.links().flatMap((l) => {
      const a = this.byId().get(l.from);
      const b = this.byId().get(l.to);
      return a && b ? [{ ...l, a, b }] : [];
    }),
  );
  /** Ids of packets drawn while moving and then stopped: they travelled once and are not drawn again. */
  private readonly spent = signal<ReadonlySet<string>>(new Set());
  protected readonly drawnPackets = computed(() =>
    this.packets().flatMap((p) => {
      const a = this.byId().get(p.from);
      const b = this.byId().get(p.to);
      return a && b && !this.spent().has(p.id) ? [{ id: p.id, a, b }] : [];
    }),
  );

  /** The node in the tab order: the one last moved to, else the selected one, else the first. */
  private readonly focused = signal<string | null>(null);
  protected readonly current = computed(() => {
    const ids = this.nodes().map((n) => n.id);
    const want = this.focused() ?? this.selected();
    return want !== null && ids.includes(want) ? want : (ids[0] ?? null);
  });

  private readonly hidden = signal(document.hidden);
  private readonly reduced = signal(false);
  protected readonly moving = computed(() => !this.hidden() && !this.reduced());

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const onVisibility = () => this.stopping(() => this.hidden.set(document.hidden));
    document.addEventListener('visibilitychange', onVisibility);
    const query = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotion = () => this.stopping(() => this.reduced.set(!!query?.matches));
    onMotion();
    query?.addEventListener('change', onMotion);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      query?.removeEventListener('change', onMotion);
    });
  }

  /** Applies a motion change; when it stops the motion, the packets on screen are spent. */
  private stopping(change: () => void): void {
    const was = this.moving();
    const onScreen = this.drawnPackets().map((p) => p.id);
    change();
    if (was && !this.moving() && onScreen.length > 0)
      this.spent.update((ids) => new Set([...ids, ...onScreen]));
  }

  protected choose(id: string): void {
    this.focused.set(id);
    this.selected.set(id);
  }

  protected move(event: KeyboardEvent, id: string): void {
    const direction = ARROWS[event.key];
    if (!direction) return;
    event.preventDefault();
    const next = topologyNeighbour(this.nodes(), id, direction);
    if (next === null) return;
    this.focused.set(next);
    this.host
      .querySelector<HTMLElement>(`button.bx-tm-node[data-node-id="${CSS.escape(next)}"]`)
      ?.focus();
  }
}
