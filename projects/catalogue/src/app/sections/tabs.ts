import { Component, inject, input } from '@angular/core';
import { BxTabPanel, BxTabs } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Tabs" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-tabs-section',
  imports: [BxTabPanel, BxTabs],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Tabs</h3>
    <bx-tabs
      [label]="'Relay views (' + key() + ')'"
      [tabs]="s.demoTabs"
      [(selected)]="s.demoTab"
      data-testid="tabs"
    >
      <ng-template bxTabPanel="status">
        <p class="flush">Three relays online, one in maintenance.</p>
      </ng-template>
      <ng-template bxTabPanel="queue">
        <p class="flush">Four messages waiting, oldest first.</p>
      </ng-template>
      <ng-template bxTabPanel="log">
        <p class="flush">The log tab is disabled in this sample.</p>
      </ng-template>
    </bx-tabs>
  `,
})
export class CatTabsSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
