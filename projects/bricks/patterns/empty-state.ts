import { Component, input, output } from '@angular/core';
import { BxButton } from '@voidbrain/bricks/components';

/**
 * An empty state: an optional `[bx-empty-state-icon]` slot (a decorative `bx-icon` or an illustration), a `title`,
 * an optional `hint`, and an optional action button shown when `actionLabel` is set, emitting `action`. It holds
 * no state and does nothing itself: the consumer decides what the action does. The label is an input so a project
 * can translate it.
 */
@Component({
  selector: 'bx-empty-state',
  imports: [BxButton],
  template: `
    <div class="empty">
      <span class="icon"><ng-content select="[bx-empty-state-icon]" /></span>
      <p class="title">{{ title() }}</p>
      @if (hint()) {
        <p class="hint">{{ hint() }}</p>
      }
      @if (actionLabel()) {
        <bx-button variant="primary" (pressed)="action.emit()">{{ actionLabel() }}</bx-button>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--bx-empty-state-gap);
      padding: var(--bx-empty-state-padding);
      color: var(--bx-empty-state-fg);
      text-align: center;
    }
    .icon {
      display: inline-flex;
      color: var(--bx-empty-state-icon);
      font-size: var(--bx-font-size-2xl);
    }
    .icon:empty {
      display: none;
    }
    .title {
      margin: 0;
      font-weight: var(--bx-font-weight-medium);
      overflow-wrap: anywhere;
    }
    .hint {
      margin: 0;
      color: var(--bx-empty-state-hint);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
  `,
})
export class BxEmptyState {
  readonly title = input.required<string>();
  /** Optional secondary line: what the reader can do to fill the list. */
  readonly hint = input('');
  /** Shows the action button when set; the button emits `action`. */
  readonly actionLabel = input('');
  readonly action = output<void>();
}
