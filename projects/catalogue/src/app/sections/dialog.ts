import { Component, inject, input } from '@angular/core';
import { BxButton, BxDialog } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Dialog" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-dialog-section',
  imports: [BxButton, BxDialog],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Dialog</h3>
    <div class="row" data-testid="dialog-demo">
      <bx-button size="sm" (pressed)="s.openDialog.set(key())">Open dialog ({{ key() }})</bx-button>
      <bx-dialog
        [open]="s.openDialog() === key()"
        [heading]="'Reset relay (' + key() + ')'"
        (closed)="s.openDialog.set(null)"
      >
        <p class="flush">Reset the relay to its defaults? This clears its queue and pairings.</p>
        <bx-button bx-dialog-actions variant="primary" (pressed)="s.openDialog.set(null)">Confirm</bx-button>
        <bx-button bx-dialog-actions variant="ghost" (pressed)="s.openDialog.set(null)">Cancel</bx-button>
      </bx-dialog>
    </div>
  `,
})
export class CatDialogSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
