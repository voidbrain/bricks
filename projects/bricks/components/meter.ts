import { Component, computed, input, numberAttribute } from '@angular/core';

export const METER_TONES = ['ok', 'warn', 'danger', 'info', 'accent', 'neutral'] as const;
export type MeterTone = (typeof METER_TONES)[number];

export const METER_SEGMENT_STATES = ['ok', 'danger', 'running', 'neutral'] as const;
export type MeterSegmentState = (typeof METER_SEGMENT_STATES)[number];

/** One segment of a segmented meter: its state and a weight (`count`, default 1). */
export interface MeterSegment {
  readonly state: MeterSegmentState;
  readonly count?: number;
}

function segmentCount(seg: MeterSegment): number {
  const n = seg.count ?? 1;
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * A horizontal meter (`role="meter"`): a fill for `value` between `min` and `max`, and an optional `threshold` mark
 * (a budget forecast, a sync threshold). It needs a `label`; `valueText` says the value in words for a screen reader
 * (default `value of max`). The fill's tone is a hint only: show the number in text next to it.
 */
@Component({
  selector: 'bx-meter',
  host: {
    role: 'meter',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuemin]': 'hasSegments() ? 0 : min()',
    '[attr.aria-valuemax]': 'hasSegments() ? segTotal() : max()',
    '[attr.aria-valuenow]': 'hasSegments() ? segOk() : clamped()',
    '[attr.aria-valuetext]': 'text()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-segments]': 'hasSegments() ? "" : null',
  },
  template: `
    @if (hasSegments()) {
      @for (seg of segments(); track $index) {
        <span class="bx-meter-seg" [attr.data-state]="seg.state" [style.flex-grow]="weight(seg)">
          @if (seg.state === 'danger') {
            <span class="bx-meter-cross" aria-hidden="true">✕</span>
          }
        </span>
      }
    } @else {
      <span class="bx-meter-fill" [style.inline-size.%]="fill()"></span>
    }
    @if (mark() !== null) {
      <span class="bx-meter-mark" [style.inset-inline-start.%]="mark()"></span>
    }
  `,
  styles: `
    :host {
      --tone: var(--bx-ok);
      position: relative;
      display: block;
      box-sizing: border-box;
      block-size: var(--bx-meter-height);
      border: var(--bx-line-width) solid var(--bx-meter-border);
      border-radius: var(--bx-meter-radius);
      background: var(--bx-meter-track);
    }
    :host([data-tone='warn']) {
      --tone: var(--bx-warn);
    }
    :host([data-tone='danger']) {
      --tone: var(--bx-danger);
    }
    :host([data-tone='info']) {
      --tone: var(--bx-info);
    }
    :host([data-tone='accent']) {
      --tone: var(--bx-accent);
    }
    :host([data-tone='neutral']) {
      --tone: var(--bx-text-muted);
    }
    .bx-meter-fill {
      display: block;
      block-size: 100%;
      border-radius: var(--bx-meter-radius);
      background: var(--tone);
      transition: inline-size var(--bx-duration-base) var(--bx-easing-standard);
    }
    /* F-033-T40: segments share the track by weight; state is never colour alone (danger carries a cross). */
    :host([data-segments]) {
      display: flex;
      gap: 1px;
      overflow: hidden;
    }
    .bx-meter-seg {
      display: flex;
      flex: 1 1 0;
      align-items: center;
      justify-content: center;
      min-inline-size: 0;
      color: var(--bx-on-status);
      font-size: 0.7em;
      line-height: 1;
      background: var(--bx-text-muted);
    }
    .bx-meter-seg[data-state='ok'] {
      background: var(--bx-ok);
    }
    .bx-meter-seg[data-state='danger'] {
      background: var(--bx-danger);
    }
    .bx-meter-seg[data-state='running'] {
      background: repeating-linear-gradient(
        135deg,
        var(--bx-info) 0 6px,
        color-mix(in srgb, var(--bx-info) 55%, transparent) 6px 12px
      );
      background-size: 17px 100%;
      animation: bx-meter-run 1s linear infinite;
    }
    .bx-meter-seg[data-state='neutral'] {
      background: transparent;
    }
    @keyframes bx-meter-run {
      to {
        background-position-x: 17px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-meter-seg[data-state='running'] {
        animation: none;
      }
    }
    .bx-meter-mark {
      position: absolute;
      inset-block: -3px;
      inline-size: 2px;
      margin-inline-start: -1px;
      background: var(--bx-meter-mark);
      /* B-098-T01: the surface shows on both sides of the mark, so it reads on the fill in any tone. */
      box-shadow: 0 0 0 2px var(--bx-meter-gap, var(--bx-surface));
    }
  `,
})
export class BxMeter {
  readonly label = input.required<string>();
  readonly value = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  readonly min = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  readonly max = input(100, { transform: (v: unknown) => numberAttribute(v, 100) });
  /** Where the mark sits, in the same units as `value`; outside `min`–`max` (or unset) there is no mark. */
  readonly threshold = input<number | null, unknown>(null, {
    transform: (v: unknown) =>
      v === null || v === undefined || v === '' ? null : numberAttribute(v, NaN),
  });
  readonly tone = input<MeterTone>('ok');
  readonly valueText = input<string>('');

  /**
   * F-033-T40: optional segments in place of the single fill. The range becomes 0 to the sum of the counts and the
   * value the ok ones' count, so `value`, `min` and `max` are ignored; `valueText` still says it in words.
   */
  readonly segments = input<readonly MeterSegment[]>([]);

  protected readonly hasSegments = computed(() => this.segments().length > 0);
  protected weight(seg: MeterSegment): number {
    return segmentCount(seg);
  }
  protected readonly segTotal = computed(() =>
    this.segments().reduce((sum, s) => sum + segmentCount(s), 0),
  );
  protected readonly segOk = computed(() =>
    this.segments()
      .filter((s) => s.state === 'ok')
      .reduce((sum, s) => sum + segmentCount(s), 0),
  );

  private readonly span = computed(() => Math.max(this.max() - this.min(), 0));
  protected readonly clamped = computed(() =>
    Math.min(Math.max(this.value(), this.min()), Math.max(this.max(), this.min())),
  );
  protected readonly fill = computed(() =>
    this.span() ? ((this.clamped() - this.min()) / this.span()) * 100 : 0,
  );
  protected readonly mark = computed(() => {
    const t = this.threshold();
    if (t === null || !Number.isFinite(t) || !this.span() || t < this.min() || t > this.max())
      return null;
    return ((t - this.min()) / this.span()) * 100;
  });
  protected readonly text = computed(
    () =>
      this.valueText() ||
      (this.hasSegments()
        ? `${this.segOk()} of ${this.segTotal()}`
        : `${this.clamped()} of ${this.max()}`),
  );
}
