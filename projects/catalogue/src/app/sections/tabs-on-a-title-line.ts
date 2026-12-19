import { Component, inject, input } from '@angular/core';
import { BxTabs } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Tabs on a title line" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-tabs-on-a-title-line-section',
  imports: [BxTabs],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Tabs on a title line</h3>
    <p class="hint">
      F-003-T10, for NERV's Workshop: the tablist alone (tablistOnly), title left and tabs right; the host draws the
      views and names them in each tab's aria-controls.
    </p>
    @for (line of s.titleLineTabs.get(key())!; track line.lang) {
      <div class="title-line-panel" [attr.lang]="line.lang" [attr.data-testid]="'title-line-' + line.lang">
        <div class="title-line">
          <h4 class="title-line-title">{{ line.title }}</h4>
          <bx-tabs
            #lineTabs
            [label]="line.label + ' (' + key() + ')'"
            [tabs]="line.tabs"
            [tablistOnly]="true"
            [selected]="s.titleLineTab()"
            (selectedChange)="s.titleLineTab.set($event)"
          />
        </div>
        @for (tab of line.tabs; track tab.id) {
          <div
            role="tabpanel"
            class="title-line-view"
            [id]="tab.controls"
            [attr.aria-labelledby]="lineTabs.tabId(tab.id)"
            [hidden]="tab.id !== s.titleLineTab()"
            tabindex="0"
          >
            {{ line.views[tab.id] }}
          </div>
        }
      </div>
    }
  `,
})
export class CatTabsOnATitleLineSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
