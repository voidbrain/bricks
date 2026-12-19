import { Component, inject } from '@angular/core';
import { BxStatusCard } from '@voidbrain/bricks/surfaces';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Status card in the page's words" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-status-card-in-the-pages-words-section',
  imports: [BxStatusCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Status card in the page's words</h3>
    <div class="grid" data-testid="status-labels">
      <bx-status-card [surface]="s.statusLabelSamples.ok" [labels]="s.statusItalian" />
      <bx-status-card [surface]="s.statusLabelSamples.waiting" [labels]="s.statusItalian" />
      <bx-status-card [surface]="s.statusLabelSamples.error" [labels]="{ status: 'Status' }" />
    </div>
  `,
})
export class CatStatusCardInThePagesWordsSection {
  protected readonly s = inject(CatalogueState);
}
