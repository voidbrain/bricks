import { Component, inject, input } from '@angular/core';
import { BxWindow, BxWindowLayout } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Window layout" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-window-layout-section',
  imports: [BxWindowLayout, BxWindow],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Window layout</h3>
    <p class="hint">
      Drag a title bar or an edge: edges snap within 12 px, a shared edge resizes both windows. Focus a window:
      Alt+arrows move it, Alt+Shift+arrows resize it, Alt+1, 2, 3 tile one column, side by side, two by two. Below 720
      px, tabs.
    </p>
    <div class="window-demo" data-testid="window-layout">
      <bx-window-layout [label]="'Windows (' + key() + ')'" [layout]="s.windowLayouts()[key()] ?? s.windowStart"
        (layoutChange)="s.setWindowLayout(key(), $event)"
      >
        <ng-template bxWindow="build" bxWindowTitle="Build log"><p class="hint">npm run build · done in 4 s</p></ng-template>
        <ng-template bxWindow="tests" bxWindowTitle="Tests"><p class="hint">42 passed, 1 failed</p></ng-template>
        <ng-template bxWindow="notes" bxWindowTitle="Notes"><p class="hint">Relay north answers again.</p></ng-template>
      </bx-window-layout>
    </div>
  `,
})
export class CatWindowLayoutSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
