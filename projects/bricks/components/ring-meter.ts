import { Component, computed, input, numberAttribute } from '@angular/core';
import type { MeterTone } from './meter';

const optionalNumber = (v: unknown): number | null =>
  v === null || v === undefined || v === '' ? null : numberAttribute(v, NaN);

/**
 * A small ring meter for a header line (`role="meter"`, F-026; nerv:F-170-T06): the full circle is `max`, the filled
 * arc is `value`, an optional `threshold` is a tick across the ring, and a short `text` (one or two letters) sits
 * inside. The `label` is its accessible name and its tooltip, so it says the value in words ("Week 27% used, 30%
 * expected"): the tone is a hint only. An unknown value (`null`) draws an empty ring, never zero.
 */
@Component({
  selector: 'bx-ring-meter',
  host: {
    role: 'meter',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
    '[attr.aria-valuemin]': 'min()',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'clamped() ?? min()',
    '[attr.aria-valuetext]': 'spoken()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-size]': 'size()',
  },
  template: `
    <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <circle class="bx-ring-meter-track" cx="18" cy="18" r="15" />
      @if (fill() !== null) {
        <circle
          class="bx-ring-meter-arc"
          cx="18"
          cy="18"
          r="15"
          pathLength="100"
          [attr.stroke-dasharray]="fill() + ' 100'"
          transform="rotate(-90 18 18)"
        />
      }
      @if (mark() !== null) {
        <line class="bx-ring-meter-gap" x1="18" y1="0" x2="18" y2="6" [attr.transform]="'rotate(' + mark() + ' 18 18)'" />
        <line class="bx-ring-meter-mark" x1="18" y1="0" x2="18" y2="6" [attr.transform]="'rotate(' + mark() + ' 18 18)'" />
      }
    </svg>
    <span class="bx-ring-meter-text" aria-hidden="true">{{ text() }}</span>
  `,
  styles: `
    :host {
      --tone: var(--bx-ok);
      position: relative;
      display: inline-grid;
      place-items: center;
      flex: none;
      inline-size: var(--bx-ring-meter-size);
      block-size: var(--bx-ring-meter-size);
    }
    :host([data-size='sm']) {
      inline-size: var(--bx-ring-meter-size-sm);
      block-size: var(--bx-ring-meter-size-sm);
    }
    /* Inside another ring, in a bx-ring-stack: its middle, with a thicker line so the small ring reads. */
    :host([data-size='inner']) {
      position: absolute;
      inset: 0;
      margin: auto;
      inline-size: var(--bx-ring-meter-size-inner);
      block-size: var(--bx-ring-meter-size-inner);
    }
    :host([data-size='inner']) circle {
      stroke-width: 6;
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
    svg {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      overflow: visible;
    }
    circle {
      fill: none;
      stroke-width: 4;
    }
    .bx-ring-meter-track {
      stroke: var(--bx-ring-meter-track);
    }
    .bx-ring-meter-arc {
      stroke: var(--tone);
      transition: stroke-dasharray var(--bx-duration-base) var(--bx-easing-standard);
    }
    /* B-098-T01: the surface shows on both sides of the tick, so it reads on the arc in any tone. */
    .bx-ring-meter-gap {
      stroke: var(--bx-meter-gap, var(--bx-surface));
      stroke-width: 5;
    }
    .bx-ring-meter-mark {
      stroke: var(--bx-meter-mark);
      stroke-width: 2;
    }
    .bx-ring-meter-text {
      position: relative;
      font-size: var(--bx-ring-meter-font-size);
      font-weight: 600;
      line-height: 1;
      color: var(--bx-text);
    }
  `,
})
export class BxRingMeter {
  readonly label = input.required<string>();
  /** The value; `null` when it is not known (an empty ring). */
  readonly value = input<number | null, unknown>(null, { transform: optionalNumber });
  readonly min = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  readonly max = input(100, { transform: (v: unknown) => numberAttribute(v, 100) });
  /** Where the tick sits, in the same units as `value`; outside `min`–`max` (or unset) there is none. */
  readonly threshold = input<number | null, unknown>(null, { transform: optionalNumber });
  /** One or two letters inside the ring ("S", "W"). */
  readonly text = input('');
  readonly tone = input<MeterTone>('ok');
  /** `inner` is the second ring of a `bx-ring-stack`; it has no room for a `text`. */
  readonly size = input<'sm' | 'md' | 'inner'>('md');
  /** The value in the host's words for a screen reader (F-057-T02); empty says `value of max`, or `unknown`. */
  readonly valueText = input('');

  private readonly span = computed(() => Math.max(this.max() - this.min(), 0));
  protected readonly clamped = computed(() => {
    const v = this.value();
    if (v === null || !Number.isFinite(v)) return null;
    return Math.min(Math.max(v, this.min()), Math.max(this.max(), this.min()));
  });
  protected readonly fill = computed(() => {
    const v = this.clamped();
    if (v === null) return null;
    return this.span() ? ((v - this.min()) / this.span()) * 100 : 0;
  });
  protected readonly mark = computed(() => {
    const t = this.threshold();
    if (t === null || !Number.isFinite(t) || !this.span() || t < this.min() || t > this.max())
      return null;
    return ((t - this.min()) / this.span()) * 360;
  });
  protected readonly spoken = computed(() => {
    const v = this.clamped();
    return this.valueText() || (v === null ? 'unknown' : `${v} of ${this.max()}`);
  });
}

/**
 * Two ring meters in one place, for a header line with little room (nerv:F-170-T06): the first at its own size `md`,
 * the second with `size="inner"` inside it. Both stay meters with their own name, tooltip, value and tick. Neither has
 * a `text`; the host writes beside them which is which.
 */
@Component({
  selector: 'bx-ring-stack',
  template: '<ng-content />',
  styles: `
    :host {
      position: relative;
      display: inline-grid;
      flex: none;
    }
  `,
})
export class BxRingStack {}
