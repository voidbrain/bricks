import { Component, inject } from '@angular/core';
import { BxIconButton, BxToolbar } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Icon buttons" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-icon-buttons-section',
  imports: [BxIconButton, BxToolbar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Icon buttons</h3>
    <bx-toolbar class="row" label="Workshop tools" data-testid="icon-buttons">
      <bx-icon-button icon="collapse-all" label="Collapse all" size="sm" />
      <bx-icon-button icon="expand-all" label="Expand all" size="sm" />
      <bx-icon-button icon="show-done" label="Show done" size="sm" kind="switch" />
      <bx-icon-button icon="hide-to-verify" label="Hide to verify" size="sm" kind="toggle" [on]="true" />
      <bx-icon-button icon="dependency-lines" label="Dependency lines" size="sm" kind="toggle" />
      <bx-icon-button icon="flow-lines" label="Flow lines" size="sm" kind="toggle" [on]="true" />
      <bx-icon-button icon="chain" label="Chain" size="sm" [disabled]="true" />
      <bx-icon-button icon="area" label="Area" size="sm" />
      <bx-icon-button icon="record" label="Record" size="sm" />
    </bx-toolbar>
    <div class="row" role="group" aria-label="Workshop views">
      @for (view of s.workshopViews; track view.icon) {
        <bx-icon-button [icon]="view.icon" [label]="view.label" kind="toggle" [on]="view.icon === 'graph'" />
      }
    </div>
  `,
})
export class CatIconButtonsSection {
  protected readonly s = inject(CatalogueState);
}
