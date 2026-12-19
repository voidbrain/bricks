import { Component, DOCUMENT, DestroyRef, computed, inject, input, signal } from '@angular/core';

/** Whether beats arrive on time, late, or not at all: the host decides it from its own polls. */
export type HeartbeatState = 'alive' | 'late' | 'stopped';

/** The state in the host's words. */
export type HeartbeatStateLabels = Readonly<Record<HeartbeatState, string>>;

const DEFAULT_LABELS: HeartbeatStateLabels = { alive: 'Alive', late: 'Late', stopped: 'Stopped' };

const BASE = 12;

/**
 * A live pulse line (F-076-T01, for 𖣂 NERV:F-130-T31's EVA cages): one spike a beat over the last `window` ms, the
 * latest beat at the end, from `beats` (timestamps, oldest first) or, without them, a steady `rate` a minute. The
 * `state` is said in words beside the line and in the name (`role="img"`, "EVA-01 heartbeat: Alive") and toned
 * (alive ok, late warn, stopped danger); a stopped heartbeat draws a flat line. A sweep runs over the line while it
 * beats; it stays still under reduced motion and pauses while the page is hidden. A poll that brings the same beats
 * changes nothing in the page, so the sweep never restarts.
 */
@Component({
  selector: 'bx-heartbeat-trace',
  host: {
    role: 'img',
    '[attr.aria-label]': 'name()',
    '[attr.data-state]': 'state()',
    '[attr.data-paused]': "hidden() ? '' : null",
  },
  template: `
    <span class="bx-heartbeat-trace-line">
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path class="bx-heartbeat-trace-trace" [attr.d]="path()" />
      </svg>
      @if (state() !== 'stopped') {
        <span class="bx-heartbeat-trace-sweep" aria-hidden="true" [style.animation-duration.ms]="window()"></span>
      }
    </span>
    <span class="bx-heartbeat-trace-state" aria-hidden="true">{{ word() }}</span>
  `,
  styles: `
    :host {
      --tone: var(--bx-ok);
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-2);
      min-inline-size: 0;
    }
    :host([data-state='late']) {
      --tone: var(--bx-warn);
    }
    :host([data-state='stopped']) {
      --tone: var(--bx-danger);
    }
    .bx-heartbeat-trace-line {
      position: relative;
      flex: 1 1 var(--bx-heartbeat-trace-inline-size);
      min-inline-size: 0;
      block-size: var(--bx-heartbeat-trace-block-size);
      overflow: hidden;
      direction: ltr;
    }
    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
    .bx-heartbeat-trace-trace {
      fill: none;
      stroke: var(--tone);
      stroke-width: 1.5;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }
    .bx-heartbeat-trace-sweep {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      inline-size: 100%;
      border-inline-start: var(--bx-line-width) solid var(--tone);
      animation: bx-heartbeat-sweep linear infinite;
    }
    :host([data-paused]) .bx-heartbeat-trace-sweep {
      animation-play-state: paused;
    }
    .bx-heartbeat-trace-state {
      flex: none;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text);
    }
    @keyframes bx-heartbeat-sweep {
      from {
        transform: translateX(0);
      }
      to {
        transform: translateX(100%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-heartbeat-trace-sweep {
        display: none;
      }
    }
  `,
})
export class BxHeartbeatTrace {
  /** What beats ("EVA-01 heartbeat"); the name adds the state in words. */
  readonly label = input.required<string>();
  readonly state = input<HeartbeatState>('alive');
  /** Beat timestamps in ms, oldest first; they win over `rate`. */
  readonly beats = input<readonly number[]>([]);
  /** Beats a minute, drawn evenly when there are no timestamps. */
  readonly rate = input<number | null>(null);
  /** How many ms the line spans, ending at the latest beat; also one sweep. */
  readonly window = input(10_000);
  readonly stateLabels = input<HeartbeatStateLabels>(DEFAULT_LABELS);

  protected readonly hidden = signal(false);
  protected readonly word = computed(() => this.stateLabels()[this.state()]);
  protected readonly name = computed(() => `${this.label()}: ${this.word()}`);

  /** Beat times relative to the latest one (≤ 0), within the window. */
  private readonly offsets = computed(() => {
    const span = this.window();
    const beats = this.beats();
    let times: number[] = [];
    if (beats.length) {
      const last = beats[beats.length - 1];
      times = beats.map((b) => b - last);
    } else {
      const rate = this.rate();
      if (rate && rate > 0) {
        const step = 60_000 / rate;
        for (let t = 0; t >= -span; t -= step) times.unshift(t);
      }
    }
    return times.filter((t) => t >= -span);
  });

  protected readonly path = computed(() => {
    const points = [`M0,${BASE}`];
    if (this.state() !== 'stopped') {
      const span = this.window();
      for (const t of this.offsets()) {
        const x = 4 + 92 * (1 + t / span);
        const at = (dx: number, y: number) => `L${+(x + dx).toFixed(2)},${y}`;
        points.push(at(-2, BASE), at(-1, 15), at(0, 2), at(1, 20), at(2, BASE));
      }
    }
    points.push(`L100,${BASE}`);
    return points.join(' ');
  });

  constructor() {
    const doc = inject(DOCUMENT);
    const update = () => this.hidden.set(doc.hidden);
    update();
    doc.addEventListener('visibilitychange', update);
    inject(DestroyRef).onDestroy(() => doc.removeEventListener('visibilitychange', update));
  }
}
