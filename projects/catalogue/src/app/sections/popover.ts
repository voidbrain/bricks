import { Component, input } from '@angular/core';
import { BxButton, BxPopover } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Popover" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-popover-section',
  imports: [BxButton, BxPopover],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Popover</h3>
    <!-- F-061-T02: the panel under bx-toolbar-overflow and bx-filter-chip. -->
    <span class="popover-demo" data-testid="popover">
      <bx-button size="sm" variant="ghost" [controls]="'popover-' + key()" [expanded]="pop.open()" (pressed)="pop.open.set(!pop.open())">
        Sort
      </bx-button>
      <bx-popover [id]="'popover-' + key()" label="Sort by" #pop>
        <bx-button size="sm" variant="ghost">Newest first</bx-button>
        <bx-button size="sm" variant="ghost">Oldest first</bx-button>
      </bx-popover>
    </span>
  `,
})
export class CatPopoverSection {
  readonly key = input.required<string>();
}
