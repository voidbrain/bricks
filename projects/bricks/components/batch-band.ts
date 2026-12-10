import { Component, computed, input, output } from '@angular/core';
import { BxBadge, type BadgeTone } from './badge';
import { BxMeter, type MeterTone } from './meter';
import { AREA_COLOR_TOKEN } from './step-card';
import type { WorkGraphAreaStyle } from './work-graph-layout';

export const BATCH_BAND_STATUSES = ['running', 'waiting', 'done', 'blocked'] as const;
export type BatchBandStatus = (typeof BATCH_BAND_STATUSES)[number];

/** One step of a batch, drawn as one cell when zoomed out. */
export interface BatchBandStep {
  readonly id: string;
  readonly area?: WorkGraphAreaStyle | null;
  readonly category?: WorkGraphAreaStyle | null;
  /** A waiting step's cell is hatched. */
  readonly waiting?: boolean;
}

/** One batch: a queue's closed run of steps. */
export interface BatchBandItem {
  readonly id: string;
  /** Queue and number, for example "Q1·7". */
  readonly label: string;
  readonly queue: string;
  readonly done: number;
  readonly total: number;
  readonly hoursLeft: number;
  readonly status: BatchBandStatus;
  readonly steps: readonly BatchBandStep[];
}

const STATUS_TONE: Record<BatchBandStatus, BadgeTone & MeterTone> = {
  running: 'accent',
  waiting: 'warn',
  done: 'ok',
  blocked: 'danger',
};

/**
 * One batch as a band (F-033-T01; NERV's batch river, layout A): its label and queue, a meter of steps done, the
 * count and the hours left, and its status as a word on a toned badge. `genes` zooms it out to a strip of one cell per
 * step, coloured by the step's area or category (`colourBy`), a waiting cell hatched. The band is one button: a click
 * or Enter emits the batch. Every word is an input (English by default).
 */
@Component({
  selector: 'bx-batch-band',
  imports: [BxBadge, BxMeter],
  host: { '[attr.data-status]': 'batch().status', '[attr.data-genes]': 'genes() || null' },
  template: `
    <button type="button" class="bx-bb" [attr.aria-label]="name()" (click)="open.emit(batch())">
      <span class="bx-bb-head">
        <span class="bx-bb-label">{{ batch().label }}&ngsp;</span>
        @if (!genes()) {
          <span class="bx-bb-queue">{{ batch().queue }}&ngsp;</span>
        }
        <bx-badge [tone]="tone()">{{ statusWord() }}</bx-badge>&ngsp;
      </span>
      @if (genes()) {
        <span class="bx-bb-genes" aria-hidden="true">
          @for (cell of cells(); track cell.id) {
            <span
              class="bx-bb-cell"
              [style.--bx-bb-cell-bg]="cell.bg"
              [attr.data-pattern]="cell.pattern"
              [attr.data-waiting]="cell.waiting || null"
            ></span>
          }
        </span>
      } @else {
        <bx-meter
          aria-hidden="true"
          label=""
          [value]="batch().done"
          [max]="batch().total"
          [tone]="tone()"
        />
        <span class="bx-bb-meta">
          <span>{{ doneText() }}&ngsp;</span>
          <span>{{ hoursText() }}</span>
        </span>
      }
    </button>
  `,
  styles: `
    :host {
      display: block;
    }
    .bx-bb {
      display: grid;
      gap: var(--bx-space-1);
      inline-size: 100%;
      box-sizing: border-box;
      padding: var(--bx-space-2) var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .bx-bb:hover {
      border-color: var(--bx-accent);
    }
    .bx-bb:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus-ring, var(--bx-accent));
      outline-offset: 2px;
    }
    :host([data-status='blocked']) .bx-bb {
      border: calc(var(--bx-line-width) * 3) dashed var(--bx-danger);
    }
    .bx-bb-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-bb-label {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-bb-queue,
    .bx-bb-meta {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .bx-bb-meta {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--bx-space-2);
    }
    .bx-bb-genes {
      display: flex;
      gap: 2px;
    }
    .bx-bb-cell {
      flex: 1 1 0;
      min-inline-size: 4px;
      block-size: 12px;
      border-radius: 2px;
      background: var(--bx-bb-cell-bg, var(--bx-text-muted));
    }
    .bx-bb-cell[data-pattern='stripe'] {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-bb-cell[data-pattern='diag'] {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-bb-cell[data-waiting] {
      background-image: repeating-linear-gradient(
        -45deg,
        transparent 0 2px,
        var(--bx-surface) 2px 4px
      );
      outline: var(--bx-line-width) solid var(--bx-bb-cell-bg, var(--bx-text-muted));
      outline-offset: -1px;
    }
  `,
})
export class BxBatchBand {
  readonly batch = input.required<BatchBandItem>();
  /** Zoomed out: a strip of one cell per step instead of the meter and the counts. */
  readonly genes = input(false);
  /** What a cell's colour says: the step's area (default) or its category. */
  readonly colourBy = input<'area' | 'category'>('area');
  readonly statusLabels = input<Partial<Record<BatchBandStatus, string>>>({});
  readonly doneLabel = input('done');
  readonly hoursLeftLabel = input('h left');

  readonly open = output<BatchBandItem>();

  protected readonly tone = computed(() => STATUS_TONE[this.batch().status]);
  protected readonly statusWord = computed(() => {
    const s = this.batch().status;
    return this.statusLabels()[s] ?? s;
  });
  protected readonly doneText = computed(
    () => `${this.batch().done}/${this.batch().total} ${this.doneLabel()}`,
  );
  protected readonly hoursText = computed(
    () => `${this.batch().hoursLeft} ${this.hoursLeftLabel()}`,
  );
  // B-013: the name starts with the words the band shows, in their order (zoomed out the queue is not shown, so it
  // follows the status), so it contains the visible text.
  protected readonly name = computed(() =>
    (this.genes()
      ? [this.batch().label, this.statusWord(), this.batch().queue]
      : [this.batch().label, this.batch().queue, this.statusWord()]
    )
      .concat(this.doneText(), this.hoursText())
      .join(', '),
  );
  protected readonly cells = computed(() =>
    this.batch().steps.map((s) => {
      const style = this.colourBy() === 'category' ? s.category : s.area;
      return {
        id: s.id,
        bg: style ? AREA_COLOR_TOKEN[style.colorSlot] : 'var(--bx-text-muted)',
        pattern: style?.pattern ?? 'solid',
        waiting: !!s.waiting,
      };
    }),
  );
}
