import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxEmptyState } from '@voidbrain/bricks/patterns';
import { BxIcon } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-empty-state-section',
  imports: [BxEmptyState, BxIcon],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Empty state</h3>
  <div class="bx-stack bx-gap-2" data-testid="empty-states">
    <bx-empty-state
      title="No relays yet"
      hint="Pair a relay to see it here."
      actionLabel="Pair a relay"
      (action)="emptyAction.set(key())"
    >
      <bx-icon bx-empty-state-icon name="search" />
    </bx-empty-state>
    <bx-empty-state title="Nothing waits" hint="Approvals appear here when a step needs you." />
  </div>
  <p class="hint" data-testid="empty-action">
    {{ emptyAction() ? 'action: ' + emptyAction() : 'no action yet' }}
  </p>
  `,
})
export class CatEmptyStateSection {
  readonly key = input.required<string>();
  protected readonly emptyAction = signal('');
}
