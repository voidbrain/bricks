import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxButton, BxDialog } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-dialog-section',
  imports: [BxButton, BxDialog],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Dialog</h3>
  <div class="row" data-testid="dialog-demo">
    <bx-button size="sm" (pressed)="openDialog.set(key())">Open dialog ({{ key() }})</bx-button>
    <bx-dialog
      [open]="openDialog() === key()"
      [heading]="'Reset relay (' + key() + ')'"
      (closed)="openDialog.set(null)"
    >
      <p class="flush">Reset the relay to its defaults? This clears its queue and pairings.</p>
      <bx-button bx-dialog-actions variant="primary" (pressed)="openDialog.set(null)">Confirm</bx-button>
      <bx-button bx-dialog-actions variant="ghost" (pressed)="openDialog.set(null)">Cancel</bx-button>
    </bx-dialog>
  </div>
  `,
})
export class CatDialogSection {
  readonly key = input.required<string>();
  protected readonly openDialog = signal<string | null>(null);
}
