import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { SEMANTIC_TOKENS } from '@voidbrain/bricks/tokens';

@Component({
  selector: 'cat-semantic-tokens-section',
  imports: [],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Semantic tokens</h3>
  <ul class="swatches">
    @for (token of colourTokens; track token) {
      <li><span class="swatch" [style.background]="'var(' + token + ')'"></span><code>{{ token }}</code></li>
    }
  </ul>
  `,
})
export class CatSemanticTokensSection {
  protected readonly colourTokens = SEMANTIC_TOKENS.filter((t) => !/font|radius/.test(t));
}
