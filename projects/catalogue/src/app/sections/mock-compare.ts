import { Component, inject } from '@angular/core';
import { BxMockCompare } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Mock compare" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-mock-compare-section',
  imports: [BxMockCompare],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Mock compare</h3>
    <div data-testid="mock-compare">
      <bx-mock-compare
        [pictures]="s.mockPictures"
        [built]="s.mockBuilt"
        state="Not yet: waits for the owner's acceptance"
        [(mode)]="s.mockCompareMode"
      />
    </div>
    <div data-testid="mock-compare-empty">
      <bx-mock-compare [pictures]="[s.mockPictures[0]]" state="Not yet: no screenshot of the build" />
    </div>
  `,
})
export class CatMockCompareSection {
  protected readonly s = inject(CatalogueState);
}
