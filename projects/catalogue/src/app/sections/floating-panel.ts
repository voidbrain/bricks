import { Component, input, signal } from '@angular/core';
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
        [(x)]="x"
        [(y)]="y"
        [(width)]="width"
        [(height)]="height"
        resizable
        data-testid="floating-panel"
      >
        <button type="button" class="demo-button" bx-floating-panel-actions>Tips</button>
        <p class="flush">Sector north, three layers on.</p>
      </bx-floating-panel>
    </div>
    <p class="hint" data-testid="floating-readout">
      The page reads the place {{ x() ?? 'default' }}, {{ y() ?? 'default' }} and the size
      {{ width() ?? 'natural' }} × {{ height() ?? 'natural' }}; <button type="button" class="demo-button" (click)="reset()">Reset</button>
      sets no value, which is the default place and the natural size.
    </p>
  `,
})
export class CatFloatingPanelSection {
  readonly key = input.required<string>();
  /** The page's memory of the panel (F-056-T06): no value is the default place and the natural size. */
  readonly x = signal<number | undefined>(16);
  readonly y = signal<number | undefined>(16);
  readonly width = signal<number | undefined>(undefined);
  readonly height = signal<number | undefined>(undefined);

  protected reset(): void {
    this.x.set(undefined);
    this.y.set(undefined);
    this.width.set(undefined);
    this.height.set(undefined);
  }
}
