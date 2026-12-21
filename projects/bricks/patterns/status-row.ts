import { Component, input } from '@angular/core';
import { BxBadge, BxListRow, type BadgeTone } from '@voidbrain/bricks/components';

/**
 * A row naming a thing with its status: a `bx-list-row` (the `label`, optional secondary `detail`) whose trailing
 * slot carries a `bx-badge` saying the `status` on a `tone`, then the consumer's own `[bx-status-row-actions]`
 * buttons. The tone is a hint: the badge text says the state. The row is not interactive and emits nothing; the
 * consumer decides what its actions do.
 */
@Component({
  selector: 'bx-status-row',
  imports: [BxListRow, BxBadge],
  template: `
    <bx-list-row [label]="label()" [detail]="detail()">
      <span bx-list-row-trailing class="bx-status-row-end">
        <bx-badge [tone]="tone()">{{ status() }}</bx-badge>
        <ng-content select="[bx-status-row-actions]" />
      </span>
    </bx-list-row>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-status-row-end {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--bx-status-row-gap);
    }
  `,
})
export class BxStatusRow {
  /** The thing's name. */
  readonly label = input.required<string>();
  /** The status text in the badge: the state as observed, never carried by the tone alone. */
  readonly status = input.required<string>();
  /** The badge's tone hint. */
  readonly tone = input<BadgeTone>('neutral');
  /** Optional meta: secondary text under the label. */
  readonly detail = input('');
}
