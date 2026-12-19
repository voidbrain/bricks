import { Component, input } from '@angular/core';
import { BxFloatingPanel } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Floating panel" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-floating-panel-section',
  imports: [BxFloatingPanel],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Floating panel</h3>
    <p class="hint">
      Drag it by its title bar, or focus the title and use the arrow keys; a click on the title minimises it. Its place
      is kept in this browser.
    </p>
    <div class="panel-stage" data-testid="floating-stage">
      <bx-floating-panel
        [heading]="'Layers (' + key() + ')'"
        [storageKey]="'bricks-catalogue-panel-' + key()"
        [x]="16"
        [y]="16"
        resizable
        data-testid="floating-panel"
      >
        <button type="button" class="demo-button" bx-floating-panel-actions>Tips</button>
        <p class="flush">Sector north, three layers on.</p>
      </bx-floating-panel>
    </div>
  `,
})
export class CatFloatingPanelSection {
  readonly key = input.required<string>();
}
