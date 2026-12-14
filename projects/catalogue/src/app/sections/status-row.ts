import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxButton } from '@voidbrain/bricks/components';
import { BxStatusRow } from '@voidbrain/bricks/patterns';

@Component({
  selector: 'cat-status-row-section',
  imports: [BxButton, BxStatusRow],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Status row</h3>
  <div class="bx-stack bx-gap-2" data-testid="status-rows">
    <bx-status-row label="Relay north" status="ok" tone="ok" detail="online · 12 ms">
      <bx-button bx-status-row-actions size="sm" variant="ghost">Details</bx-button>
    </bx-status-row>
    <bx-status-row label="Relay south" status="offline" tone="danger" detail="since 09:10" />
    <bx-status-row label="Relay east" status="waiting" tone="accent" />
  </div>
  `,
})
export class CatStatusRowSection {}
