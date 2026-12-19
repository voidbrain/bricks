import { Component, input } from '@angular/core';
import { BxCopyBlock } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Copy block" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-copy-block-section',
  imports: [BxCopyBlock],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Copy block</h3>
    <div data-testid="copy-block">
      <bx-copy-block
        text="npm run check:fast && npm test && npm run build && npm run test:browser -- --grep calendar"
        [copyLabel]="'Copy the commands (' + key() + ')'"
      />
    </div>
  `,
})
export class CatCopyBlockSection {
  readonly key = input.required<string>();
}
