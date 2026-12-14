import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { ICON_NAMES } from '@voidbrain/bricks/foundations';
import { BxIcon } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-icons-section',
  imports: [BxIcon],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Icons</h3>
  <ul class="icons bx-grid bx-gap-2" data-testid="icons">
    @for (icon of icons; track icon) {
      <li><bx-icon [name]="icon" /><code>{{ icon }}</code></li>
    }
    <li><bx-icon name="warning" label="Warning" /><span>labelled: Warning</span></li>
  </ul>
  `,
})
export class CatIconsSection {
  protected readonly icons = ICON_NAMES;
}
