import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxTabPanel, BxTabs, type TabItem } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-tabs-section',
  imports: [BxTabPanel, BxTabs],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Tabs</h3>
  <bx-tabs
    [label]="'Relay views (' + key() + ')'"
    [tabs]="demoTabs"
    [(selected)]="demoTab"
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
  protected readonly demoTab = signal('status');
  protected readonly demoTabs: readonly TabItem[] = [
    { id: 'status', label: 'Status' },
    { id: 'queue', label: 'Queue' },
    { id: 'log', label: 'Log', disabled: true },
  ];
}
