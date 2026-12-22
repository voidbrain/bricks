import { Component, inject, input } from '@angular/core';
import { BxButton } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Button" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-button-section',
  imports: [BxButton],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Button</h3>
    <div class="row">
      @for (variant of s.buttonVariants; track variant) {
        <bx-button [variant]="variant">{{ variant }}</bx-button>
      }
      <bx-button variant="primary" [disabled]="true">disabled</bx-button>
    </div>
    <div class="row" data-testid="compact-buttons">
      <bx-button size="sm">compact</bx-button>
      <bx-button size="sm" variant="primary">compact primary</bx-button>
      <bx-button size="sm" variant="ghost">compact ghost</bx-button>
    </div>
    <div class="row" data-testid="touch-buttons">
      <bx-button size="lg" variant="primary">Open</bx-button>
      <bx-button size="lg">Stop</bx-button>
      <bx-button size="lg">+</bx-button>
    </div>
    <div data-testid="block-buttons">
      <bx-button block variant="primary">Start camera (block)</bx-button>
      <bx-button block>Describe (block)</bx-button>
    </div>
    <div class="row" data-testid="pressed-buttons">
      <bx-button size="sm" variant="ghost" [on]="true"
        ><span aria-hidden="true">🛰</span> Telemetry</bx-button
      >
      <bx-button size="sm" variant="ghost" [on]="false"
        ><span aria-hidden="true">📍</span> Waypoints</bx-button
      >
    </div>
    <div class="row" data-testid="expand-button">
      <bx-button
        size="sm"
        [expanded]="!!s.shownDetails()[key()]"
        [controls]="'button-details-' + key()"
        (pressed)="s.toggleDetails(key())"
        >Details</bx-button
      >
      @if (s.shownDetails()[key()]) {
        <p class="hint" [id]="'button-details-' + key()">Shown by the Details button (aria-expanded).</p>
      }
    </div>
  `,
})
export class CatButtonSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
