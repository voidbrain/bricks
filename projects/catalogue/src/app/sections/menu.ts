import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxButton, BxMenu, type MenuItem, type MenuPoint } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-menu-section',
  imports: [BxMenu, BxButton],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Menu</h3>
  <div class="row" data-testid="menu-demo">
    <span #menuOpener
      ><bx-button size="sm" (pressed)="menuAt.set(null); openMenu.set(key())">Step actions</bx-button></span
    >
    <p
      class="hint"
      data-testid="menu-area"
      (contextmenu)="$event.preventDefault(); menuAt.set({ x: $event.clientX, y: $event.clientY }); openMenu.set(key())"
    >
      Right click here for the same menu at the pointer.
    </p>
    <bx-menu
      [label]="'Step actions (' + key() + ')'"
      [items]="menuItems"
      [anchor]="menuOpener"
      [point]="menuAt()"
      [open]="openMenu() === key()"
      (openChange)="openMenu.set($event ? key() : '')"
      (chosen)="menuChosen.set($event)"
    />
    <span class="hint" data-testid="menu-chosen">chosen: {{ menuChosen() || 'none' }}</span>
  </div>
  `,
})
export class CatMenuSection {
  readonly key = input.required<string>();
  /** F-030-T01: the menu demo, one open theme at a time. */
  protected readonly menuItems: readonly MenuItem[] = [
    { label: 'Open', value: 'open' },
    { label: 'Archive', value: 'archive', disabled: true },
    { label: 'Rename', value: 'rename' },
    { label: 'Delete', value: 'delete' },
    // B-027-T01: a label wider than the menu's 160 px minimum, as NERV's "Dai priorità a questo".
    { label: 'Prioritise this one and what it needs', value: 'prioritise' },
  ];
  protected readonly openMenu = signal('');
  protected readonly menuAt = signal<MenuPoint | null>(null);
  protected readonly menuChosen = signal('');
}
