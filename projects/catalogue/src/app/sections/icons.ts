import { Component, inject } from '@angular/core';
import { BxIcon } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Icons" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-icons-section',
  imports: [BxIcon],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Icons</h3>
    <ul class="icons bx-grid bx-gap-2" data-testid="icons">
      @for (icon of s.icons; track icon) {
        <li><bx-icon [name]="icon" /><code>{{ icon }}</code></li>
      }
      <li><bx-icon name="warning" label="Warning" /><span>labelled: Warning</span></li>
    </ul>
  `,
})
export class CatIconsSection {
  protected readonly s = inject(CatalogueState);
}
