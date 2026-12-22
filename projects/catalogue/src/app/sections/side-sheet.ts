import { Component, inject, input } from '@angular/core';
import { BxButton, BxDialog } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Side sheet" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-side-sheet-section',
  imports: [BxButton, BxDialog],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Side sheet</h3>
    <div class="side-sheet-box" data-testid="side-sheet-demo">
      <div class="row">
        @for (relay of s.sideRelays; track relay) {
          <bx-button size="sm" (pressed)="s.sideSheet.set({ key: key(), relay })">{{ relay }} ({{ key() }})</bx-button>
        }
      </div>
      <bx-dialog
        side
        [open]="s.sideSheet()?.key === key()"
        [heading]="s.sideSheet()?.relay + ' (' + key() + ')'"
        resizeLabel="Resize the detail"
        (closed)="s.closeSideSheet(key())"
        (sideWidth)="s.sideSheetWidth.set($event)"
      >
        <p class="flush">Queue depth, pairings and the last sync of this relay show here, beside the list.</p>
        <p class="flush" data-testid="side-sheet-width">Width {{ s.sideSheetWidth() }} px</p>
      </bx-dialog>
    </div>
  `,
})
export class CatSideSheetSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
