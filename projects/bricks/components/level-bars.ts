import { booleanAttribute, Component, computed, input } from '@angular/core';

/** A level out of a few, such as how strong a model a step asks for (F-102-T01). */
export interface BxLevel {
  /** How many bars are filled, from 0 to `max`. */
  readonly value: number;
  /** How many bars there are, 1 to 5; 3 when not given. */
  readonly max?: number;
  /** The level in the host's words ("Model tier: middle"): the bars never say it alone. */
  readonly label: string;
}

const whole = (n: number, from: number, to: number, otherwise: number): number =>
  Number.isFinite(n) ? Math.min(to, Math.max(from, Math.round(n))) : otherwise;

/**
 * A level as small rising bars (F-102-T01), the first ones filled and the rest outlined, in the colour of the text around
 * them. The words are on hover and for screen readers; `silent` leaves them to the text the host shows beside the bars.
 */
@Component({
  selector: 'bx-level-bars',
  host: { '[attr.title]': 'level().label' },
  template: `
    <svg
      [attr.viewBox]="'0 0 ' + width() + ' 10'"
      [style.inline-size.px]="width()"
      aria-hidden="true"
      focusable="false"
    >
      @for (bar of bars(); track bar.x) {
        <rect
          width="3"
          [attr.x]="bar.x"
          [attr.y]="9.5 - bar.height"
          [attr.height]="bar.height"
          [attr.data-on]="bar.on ? '' : null"
        />
      }
    </svg>
    @if (!silent()) {
      <span class="bx-sr-only">{{ level().label }}</span>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: inline-flex;
      flex: none;
      align-items: center;
      vertical-align: middle;
    }
    svg {
      display: block;
      flex: none;
      block-size: 10px;
    }
    rect {
      fill: none;
      stroke: currentColor;
      stroke-width: 1;
    }
    rect[data-on] {
      fill: currentColor;
    }
  `,
})
export class BxLevelBars {
  readonly level = input.required<BxLevel>();
  readonly silent = input(false, { transform: booleanAttribute });
  private readonly count = computed(() => whole(this.level().max ?? 3, 1, 5, 3));
  protected readonly width = computed(() => this.count() * 5 - 1);
  protected readonly bars = computed(() => {
    const count = this.count();
    const filled = whole(this.level().value, 0, count, 0);
    return Array.from({ length: count }, (_, i) => ({
      x: i * 5 + 0.5,
      height: count === 1 ? 9 : 3 + (i * 6) / (count - 1),
      on: i < filled,
    }));
  });
}
