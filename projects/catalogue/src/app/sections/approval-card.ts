import { Component, inject, input } from '@angular/core';
import { BxApprovalCard } from '@voidbrain/bricks/patterns';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Approval card" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-approval-card-section',
  imports: [BxApprovalCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Approval card</h3>
    <bx-approval-card
      [heading]="'Clear relay queue (' + key() + ')'"
      [headingLevel]="3"
      effect="This clears the relay's queue and pairings."
      data-testid="approval-card"
      (approved)="s.approval.set(key() + ': approved')"
      (rejected)="s.approval.set(key() + ': rejected')"
    >
      <p class="flush">Relay south asks to reset to its defaults.</p>
    </bx-approval-card>
    <p class="hint" data-testid="approval-result">{{ s.approval() || 'no decision yet' }}</p>
  `,
})
export class CatApprovalCardSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
