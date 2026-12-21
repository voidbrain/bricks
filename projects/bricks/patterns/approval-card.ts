import { Component, input, numberAttribute, output } from '@angular/core';
import {
  BxButton,
  BxCard,
  CARD_HEADING_LEVELS,
  type CardHeadingLevel,
} from '@voidbrain/bricks/components';

function toHeadingLevel(value: unknown): CardHeadingLevel {
  const n = numberAttribute(value, 2);
  return (CARD_HEADING_LEVELS as readonly number[]).includes(n) ? (n as CardHeadingLevel) : 2;
}

/**
 * A card presenting one action for the owner's approval: a `bx-card` named by its `heading`, a body slot, the
 * `effect` text saying what will happen, and approve/reject buttons (`bx-button`) emitting `approved`/`rejected`.
 * It never acts itself: no state of its own, nothing persisted, both buttons stay after a decision; the consumer
 * performs the action and removes or updates the card. The labels are inputs so a project can translate them.
 */
@Component({
  selector: 'bx-approval-card',
  imports: [BxCard, BxButton],
  template: `
    <bx-card [heading]="heading()" [headingLevel]="headingLevel()">
      <ng-content />
      @if (effect()) {
        <p class="bx-approval-card-effect">{{ effect() }}</p>
      }
      <div class="bx-approval-card-actions">
        <bx-button variant="primary" (pressed)="approved.emit()">{{ approveLabel() }}</bx-button>
        <bx-button variant="ghost" (pressed)="rejected.emit()">{{ rejectLabel() }}</bx-button>
      </div>
    </bx-card>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-approval-card-effect {
      margin: 0;
      color: var(--bx-approval-card-effect);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-approval-card-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-approval-card-gap);
    }
  `,
})
export class BxApprovalCard {
  /** Names the card as a region. */
  readonly heading = input.required<string>();
  /** The heading's level, so it fits the page outline (2 to 6; anything else is 2). */
  readonly headingLevel = input<CardHeadingLevel, unknown>(2, { transform: toHeadingLevel });
  /** What will happen if the owner approves: the effect text, shown above the buttons. */
  readonly effect = input('');
  readonly approveLabel = input('Approve');
  readonly rejectLabel = input('Reject');
  readonly approved = output<void>();
  readonly rejected = output<void>();
}
