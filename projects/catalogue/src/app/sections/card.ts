import { Component, input } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxButton, BxCard, BxStat } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-card-section',
  imports: [BxButton, BxCard, BxStat],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Card</h3>
  <bx-card><p class="flush">A card holds any content on the raised surface.</p></bx-card>
  <bx-card [heading]="'Relay health (' + key() + ')'" [headingLevel]="4" data-testid="card-header">
    <span bx-card-meta>updated 2 min ago</span>
    <p class="flush">A card header: a heading and a meta slot.</p>
    <div class="bx-grid bx-gap-2 stats" data-testid="stats">
      <bx-stat label="Queue depth" value="12" detail="peak 40 at noon" />
      <bx-stat label="Uptime" value="99.2 %" detail="last 30 days" />
      <bx-stat label="Open alerts" value="0" />
    </div>
    <div class="bx-grid bx-gap-2 stats" data-testid="stats-tone">
      <bx-stat label="Relays online" value="12" tone="ok" />
      <bx-stat label="Disk" value="81 %" detail="of 2 TB" tone="warn" />
      <bx-stat label="Backups" value="2 failed" tone="bad">
        <bx-button bx-stat-action size="sm" variant="ghost">Retry</bx-button>
      </bx-stat>
      <bx-stat lang="it" label="Sensori" value="7 di 9" tone="warn" toneWord="attenzione" />
      <bx-stat lang="it" label="Pompa" value="ferma" tone="bad" toneWord="guasto">
        <bx-button bx-stat-action size="sm" variant="ghost">Riavvia</bx-button>
      </bx-stat>
    </div>
  </bx-card>

  <div class="card-room" data-testid="card-fill-room">
    <bx-card [heading]="'Steps (' + key() + ')'" [headingLevel]="4" fill data-testid="card-fill">
      <p class="flush">Fill: the card takes the room's height and the list below takes the rest.</p>
      <ul bx-card-grow class="card-fill-list" tabindex="0" [attr.aria-label]="'Steps list (' + key() + ')'">
        @for (n of fillSteps; track n) {
          <li>Step {{ n }}</li>
        }
      </ul>
    </bx-card>
  </div>
  `,
})
export class CatCardSection {
  readonly key = input.required<string>();
  protected readonly fillSteps = Array.from({ length: 20 }, (_, i) => i + 1);
}
