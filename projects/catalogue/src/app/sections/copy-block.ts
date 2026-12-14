import { Component, input } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxCopyBlock } from '@voidbrain/bricks/components';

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
