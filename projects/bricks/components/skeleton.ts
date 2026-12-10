import { Component, computed, input } from '@angular/core';

/** F-039-T01: placeholder lines, a card shape or table-row shapes. */
export type SkeletonShape = 'lines' | 'card' | 'row';

/**
 * F-039-T01: a placeholder for a first load. The shapes are hidden from screen readers; the host's `label` is
 * announced once as a polite status, and the host marks the region it fills `aria-busy` while it loads. The shapes
 * pulse, and stay still under `prefers-reduced-motion`.
 */
@Component({
  selector: 'bx-skeleton',
  template: `
    <span class="bx-sr-only" role="status" aria-live="polite">{{ label() }}</span>
    <div class="bx-skeleton-shapes" aria-hidden="true">
      @for (w of shapes(); track $index) {
        @switch (shape()) {
          @case ('card') {
            <div class="bx-skeleton-card">
              <span class="bx-skeleton-line bx-skeleton-bone" [style.inline-size.%]="w * 0.6"></span>
              <span class="bx-skeleton-line bx-skeleton-bone" [style.inline-size.%]="w"></span>
              <span class="bx-skeleton-line bx-skeleton-bone" [style.inline-size.%]="w * 0.8"></span>
            </div>
          }
          @case ('row') {
            <div class="bx-skeleton-row">
              <span class="bx-skeleton-cell bx-skeleton-bone"></span>
              <span class="bx-skeleton-cell bx-skeleton-bone" [style.inline-size.%]="w"></span>
              <span class="bx-skeleton-cell bx-skeleton-bone"></span>
            </div>
          }
          @default {
            <span class="bx-skeleton-line bx-skeleton-bone" [style.inline-size.%]="w"></span>
          }
        }
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .bx-skeleton-shapes {
      display: grid;
      gap: var(--bx-space-2);
    }
    .bx-skeleton-bone {
      display: block;
      block-size: 0.9em;
      border-radius: var(--bx-radius-sm);
      background: color-mix(in srgb, var(--bx-text) 14%, transparent);
      animation: bx-skeleton-pulse 1.4s ease-in-out infinite;
    }
    .bx-skeleton-card {
      display: grid;
      gap: var(--bx-space-2);
      padding: var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
    }
    .bx-skeleton-row {
      display: grid;
      grid-template-columns: 1fr 2fr 1fr;
      gap: var(--bx-space-3);
      padding-block: var(--bx-space-2);
      border-bottom: var(--bx-line-width) solid var(--bx-border);
    }
    @keyframes bx-skeleton-pulse {
      50% {
        opacity: 0.45;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-skeleton-bone {
        animation: none;
      }
    }
  `,
})
export class BxSkeleton {
  /** What is loading, announced once (e.g. "Loading the queue"). */
  readonly label = input.required<string>();
  readonly shape = input<SkeletonShape>('lines');
  /** How many lines, cards or rows. */
  readonly count = input(3);
  /** Each shape's width in percent, repeated when there are fewer widths than shapes. */
  readonly widths = input<readonly number[]>([100, 90, 60]);

  protected readonly shapes = computed(() => {
    const widths = this.widths().length ? this.widths() : [100];
    return Array.from({ length: Math.max(0, this.count()) }, (_, i) => widths[i % widths.length]!);
  });
}
