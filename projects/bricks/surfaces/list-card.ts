import { Component, computed, input } from '@angular/core';
import { BxCard, type BadgeTone } from '@voidbrain/bricks/components';
import {
  validateSurfaceResult,
  type ListRowStatus,
  type ListSurface,
} from '@voidbrain/bricks/contract';
import { BxStatusRow } from '@voidbrain/bricks/patterns';

/** The list card's words: each status as the badge says it, and the fallback's name and text; English defaults. */
export interface ListLabels extends Record<ListRowStatus, string> {
  /** The card's name when the payload is not a valid list. */
  fallbackTitle: string;
  invalid: string;
}

const ENGLISH: ListLabels = {
  ok: 'ok',
  waiting: 'waiting',
  error: 'error',
  fallbackTitle: 'List',
  invalid: 'Invalid surface',
};

const TONE: Record<ListRowStatus, BadgeTone> = { ok: 'ok', waiting: 'accent', error: 'danger' };

/**
 * `nerv-list-card` (F-066-T01, for 🚁 FPVBuddy:F-009-T03's battery packs): a title and one `bx-status-row` per row,
 * its label, optional detail and its own status said in words (`labels`), the tone only a hint. Shows data only;
 * text is never parsed as HTML, and the card emits nothing.
 */
@Component({
  selector: 'bx-list-card',
  imports: [BxCard, BxStatusRow],
  template: `
    @let v = view();
    @let l = words();
    <bx-card [label]="v.title">
      <h3 class="bx-list-card-title">{{ v.title }}</h3>
      @if (v.props; as p) {
        <ul class="bx-list-card-rows">
          @for (row of p.rows; track row.id) {
            <li>
              <bx-status-row
                [label]="row.label"
                [detail]="row.detail ?? ''"
                [status]="l[row.status]"
                [tone]="tone[row.status]"
              />
            </li>
          }
        </ul>
      } @else {
        <p class="bx-list-card-muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .bx-list-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-list-card-rows {
      display: grid;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .bx-list-card-muted {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxListCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<ListLabels>>({});

  protected readonly tone = TONE;
  protected readonly words = computed<ListLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed<{ title: string; props: ListSurface['props'] | null }>(() => {
    const r = validateSurfaceResult(this.surface());
    return r.ok && r.surface.component === 'nerv-list-card'
      ? { title: r.surface.props.title, props: r.surface.props }
      : { title: this.words().fallbackTitle, props: null };
  });
}
