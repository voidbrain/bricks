import { Component, inject, input } from '@angular/core';
import { BxAppHeader, BxBadge, BxButton, BxLanguageSwitch } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "App header" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-app-header-section',
  imports: [BxAppHeader, BxBadge, BxButton, BxLanguageSwitch],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>App header</h3>
    <!-- F-064-T02: brand left, links right; a plain click emits linkSelect and the host routes. -->
    <bx-app-header
      [brand]="s.appHeaderBrand"
      [links]="s.appHeaderLinks"
      [current]="s.appHeaderCurrent()"
      [label]="'Main navigation (' + key() + ')'"
      (linkSelect)="s.appHeaderCurrent.set($event.id)"
      data-testid="app-header"
    />
    <!-- F-105: the host's status after the brand, its controls after the links. -->
    <bx-app-header
      [brand]="s.appHeaderBrand"
      [links]="s.appHeaderLinks"
      [current]="s.appHeaderCurrent()"
      [label]="'Navigation with controls (' + key() + ')'"
      (linkSelect)="s.appHeaderCurrent.set($event.id)"
      data-testid="app-header-places"
    >
      <bx-badge bxAppHeaderStatus tone="ok">Live</bx-badge>
      <bx-button size="sm" variant="secondary">Display</bx-button>
    </bx-app-header>
    <!-- F-110-T01: brand, the page's title and the language switch, without links. -->
    <bx-app-header
      [brand]="s.appHeaderBrand"
      [links]="[]"
      [label]="'Header with a title (' + key() + ')'"
      data-testid="app-header-title"
    >
      <span bxAppHeaderTitle>Settings</span>
      <bx-language-switch
        [label]="s.demoLanguage() === 'it' ? 'Lingua' : 'Language'"
        [(value)]="s.demoLanguage"
      />
    </bx-app-header>
    <p class="hint" data-testid="app-header-current">linkSelect: {{ s.appHeaderCurrent() }}</p>
  `,
})
export class CatAppHeaderSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
