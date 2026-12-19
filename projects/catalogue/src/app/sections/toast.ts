import { Component, inject, input } from '@angular/core';
import { BxButton, BxToast } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Toast" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-toast-section',
  imports: [BxButton, BxToast],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Toast</h3>
    <div class="bx-stack bx-gap-2" data-testid="toasts">
      <bx-toast message="Relay north joined the mesh." tone="ok" />
      <bx-toast message="Queue depth above 40." tone="warn" />
      <bx-toast message="Relay south unreachable." tone="danger" />
      <bx-toast message="Sync scheduled for 09:30." />
    </div>
    <div class="row" data-testid="timed-toast-demo">
      <bx-button size="sm" (pressed)="s.timedToast.set(key())">Show timed toast</bx-button>
    </div>
    @if (s.timedToast() === key()) {
      <bx-toast
        message="Saved the relay settings."
        tone="ok"
        [duration]="600"
        (dismissed)="s.timedToast.set(null)"
        data-testid="timed-toast"
      />
    }
  `,
})
export class CatToastSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
