import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BUTTON_VARIANTS, BxButton } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-button-section',
  imports: [BxButton],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Button</h3>
  <div class="row">
    @for (variant of buttonVariants; track variant) {
      <bx-button [variant]="variant">{{ variant }}</bx-button>
    }
    <bx-button variant="primary" [disabled]="true">disabled</bx-button>
  </div>
  <div class="row" data-testid="compact-buttons">
    <bx-button size="sm">compact</bx-button>
    <bx-button size="sm" variant="primary">compact primary</bx-button>
    <bx-button size="sm" variant="ghost">compact ghost</bx-button>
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
      [expanded]="!!shownDetails()[key()]"
      [controls]="'button-details-' + key()"
      (pressed)="toggleDetails(key())"
      >Details</bx-button
    >
    @if (shownDetails()[key()]) {
      <p class="hint" [id]="'button-details-' + key()">Shown by the Details button (aria-expanded).</p>
    }
  </div>
  `,
})
export class CatButtonSection {
  readonly key = input.required<string>();
  protected readonly buttonVariants = BUTTON_VARIANTS;
  /** F-006-T13: which theme's Details panel is shown. */
  protected readonly shownDetails = signal<Readonly<Record<string, boolean>>>({});
  protected toggleDetails(key: string): void {
    this.shownDetails.update((shown) => ({ ...shown, [key]: !shown[key] }));
  }
}
