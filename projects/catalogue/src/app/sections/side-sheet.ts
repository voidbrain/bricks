import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxButton, BxDialog } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-side-sheet-section',
  imports: [BxButton, BxDialog],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Side sheet</h3>
  <div class="side-sheet-box" data-testid="side-sheet-demo">
    <div class="row">
      @for (relay of sideRelays; track relay) {
        <bx-button size="sm" (pressed)="sideSheet.set({ key: key(), relay })">{{ relay }} ({{ key() }})</bx-button>
      }
    </div>
    <bx-dialog
      side
      [open]="sideSheet()?.key === key()"
      [heading]="sideSheet()?.relay + ' (' + key() + ')'"
      resizeLabel="Resize the detail"
      (closed)="closeSideSheet(key())"
    >
      <p class="flush">Queue depth, pairings and the last sync of this relay show here, beside the list.</p>
    </bx-dialog>
  </div>
  `,
})
export class CatSideSheetSection {
  readonly key = input.required<string>();
  /** Opening another theme's sheet closes this one; its late `closed` must not clear the new one. */
  protected closeSideSheet(key: string): void {
    if (this.sideSheet()?.key === key) this.sideSheet.set(null);
  }
  protected readonly sideRelays = ['Relay north', 'Relay south'];
  protected readonly sideSheet = signal<{ key: string; relay: string } | null>(null);
}
