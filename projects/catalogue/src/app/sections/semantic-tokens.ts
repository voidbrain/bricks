import { Component, inject } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Semantic tokens" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-semantic-tokens-section',
  imports: [],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Semantic tokens</h3>
    <ul class="swatches">
      @for (token of s.colourTokens; track token) {
        <li><span class="swatch" [style.background]="'var(' + token + ')'"></span><code>{{ token }}</code></li>
      }
    </ul>
  `,
})
export class CatSemanticTokensSection {
  protected readonly s = inject(CatalogueState);
}
