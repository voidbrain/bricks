import { Component, inject } from '@angular/core';
import { BxNavBar } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Nav bar" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-nav-bar-section',
  imports: [BxNavBar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Nav bar</h3>
    <!-- F-009-T04: a bottom route bar for phone apps; its words follow the language switch above. -->
    <bx-nav-bar
      class="nav-bar-demo"
      data-testid="nav-bar"
      [label]="s.demoLanguage() === 'it' ? 'Principale' : 'Main'"
      [items]="s.navItems()"
      [current]="s.navCurrent()"
      (navigate)="$event.event.preventDefault(); s.navCurrent.set($event.item.href)"
    />
  `,
})
export class CatNavBarSection {
  protected readonly s = inject(CatalogueState);
}
