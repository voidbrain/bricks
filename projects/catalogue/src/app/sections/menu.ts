import { Component, inject, input, signal } from '@angular/core';
import {
  BxButton,
  BxMenu,
  type MenuEntry,
  type MenuItem,
  type MenuPoint,
} from '@voidbrain/bricks/components';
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
    <!-- F-094-T07: headings, a separator, a danger item and a page's shadow token. -->
    <div
      class="row"
      data-testid="menu-groups-demo"
      style="--bx-menu-shadow: 0 6px 18px color-mix(in srgb, var(--bx-text) 20%, transparent)"
    >
      <span #groupOpener
        ><bx-button size="sm" (pressed)="groupAt.set(null); groupOpen.set(true)"
          >Layer actions</bx-button
        ></span
      >
      <p
        class="hint"
        data-testid="menu-groups-area"
        (contextmenu)="
          $event.preventDefault();
          groupAt.set({ x: $event.clientX, y: $event.clientY });
          groupOpen.set(true)
        "
      >
        Right click here for the grouped menu at the pointer.
      </p>
      <bx-menu
        [label]="'Layer actions (' + key() + ')'"
        [items]="groupItems"
        [anchor]="groupOpener"
        [point]="groupAt()"
        [(open)]="groupOpen"
        (chosen)="groupChosen.set($event)"
      />
      <span class="hint" data-testid="menu-groups-chosen"
        >chosen: {{ groupChosen() || 'none' }}</span
      >
    </div>
    <div class="row" data-testid="menu-off-demo">
      <span #offOpener><bx-button size="sm" (pressed)="offOpen.set(true)">Moves</bx-button></span>
      <bx-menu label="Moves" [items]="offItems" [anchor]="offOpener" [(open)]="offOpen" />
    </div>
    <div class="row" data-testid="menu-busy-demo">
      <span #busyOpener
        ><bx-button size="sm" (pressed)="busyOpen.set(true)">File actions</bx-button></span
      >
      <bx-menu label="File actions" [items]="busyItems" [anchor]="busyOpener" [(open)]="busyOpen" />
    </div>
    <!-- F-094-T08: each choice with the colour it stands for. -->
    <div class="row" data-testid="menu-marks-demo">
      <span #marksOpener
        ><bx-button size="sm" (pressed)="marksOpen.set(true)">Sites</bx-button></span
      >
      <bx-menu label="Sites" [items]="markItems" [anchor]="marksOpener" [(open)]="marksOpen" />
    </div>
  `,
})
export class CatMenuSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  /** F-094-T07: a grouped right-click menu with a dangerous choice and a shadow token. */
  protected readonly groupOpen = signal(false);
  protected readonly groupAt = signal<MenuPoint | null>(null);
  protected readonly groupChosen = signal('');
  protected readonly groupItems: readonly MenuEntry[] = [
    { kind: 'heading', label: 'Arrange' },
    { label: 'Duplicate', value: 'duplicate' },
    { label: 'Lock layer', value: 'lock', disabled: true },
    { label: 'Rename', value: 'rename' },
    { kind: 'separator' },
    { kind: 'heading', label: 'Remove' },
    { label: 'Delete layer', value: 'delete', danger: true },
  ];
  /** B-097-T01: a menu with nothing to choose right now. */
  protected readonly offOpen = signal(false);
  protected readonly offItems: readonly MenuItem[] = [
    { label: 'Move up', value: 'up', disabled: true },
    { label: 'Move down', value: 'down', disabled: true },
  ];
  /** F-006-T28: a choice whose action still runs. */
  protected readonly busyOpen = signal(false);
  protected readonly busyItems: readonly MenuItem[] = [
    { label: 'Export as PDF', value: 'export', busy: true },
    { label: 'Print', value: 'print' },
  ];
  /** F-094-T08: choices with a colour of their own. */
  protected readonly marksOpen = signal(false);
  protected readonly markItems: readonly MenuItem[] = [
    {
      label: 'North (you are here)',
      value: 'north',
      mark: 'var(--bx-series-orange)',
      disabled: true,
    },
    { label: 'East', value: 'east', mark: 'var(--bx-series-green)' },
    { label: 'South', value: 'south', mark: 'var(--bx-series-blue)' },
    { label: 'All sites', value: 'all' },
  ];
}
