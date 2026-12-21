import { Component, inject, input } from '@angular/core';
import { BxButton, BxMenu } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Menu" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-menu-section',
  imports: [BxMenu, BxButton],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Menu</h3>
    <div class="row" data-testid="menu-demo">
      <span #menuOpener
        ><bx-button size="sm" (pressed)="s.menuAt.set(null); s.openMenu.set(key())">Step actions</bx-button></span
      >
      <p
        class="hint"
        data-testid="menu-area"
        (contextmenu)="$event.preventDefault(); s.menuAt.set({ x: $event.clientX, y: $event.clientY }); s.openMenu.set(key())"
      >
        Right click here for the same menu at the pointer.
      </p>
      <bx-menu
        [label]="'Step actions (' + key() + ')'"
        [items]="s.menuItems"
        [anchor]="menuOpener"
        [point]="s.menuAt()"
        [open]="s.openMenu() === key()"
        (openChange)="s.openMenu.set($event ? key() : '')"
        (chosen)="s.menuChosen.set($event)"
      />
      <span class="hint" data-testid="menu-chosen">chosen: {{ s.menuChosen() || 'none' }}</span>
    </div>
  `,
})
export class CatMenuSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
