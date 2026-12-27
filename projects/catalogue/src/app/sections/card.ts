import { Component, inject, input } from '@angular/core';
import { BxBadge, BxButton, BxCard, BxStat, BxStepCard, BxTag } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Card" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-card-section',
  imports: [BxBadge, BxButton, BxCard, BxStat, BxTag, BxStepCard],
  styles: [
    ':host { display: contents; } .card-row { display: grid; gap: var(--bx-space-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); }',
    '.flow-room { block-size: 160px; overflow: auto; } .flow-meta { flex: 1 1 auto; text-align: end; } .flow-scroll { min-block-size: 0; overflow: auto; } .flow-text { margin-block: var(--bx-space-3); } .flow-sticky { position: sticky; inset-block-start: 0; margin: 0; background: var(--bx-card-bg); }',
    CATALOGUE_STYLES,
  ],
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
          @for (n of s.fillSteps; track n) {
            <li>Step {{ n }}</li>
          }
        </ul>
      </bx-card>
    </div>

    <!-- F-006-T27: small cards of one row, all as high as the tallest, the buttons at the bottom. -->
    <div class="card-row" data-testid="card-compact">
      <bx-card [heading]="'Orchard (' + key() + ')'" [headingLevel]="4" quiet compact stretch>
        <bx-badge bx-card-meta tone="ok">Running</bx-badge>
        <div>
          <p class="flush">Trees and harvests</p>
          <p class="flush hint">Always on</p>
        </div>
        <div class="row" bx-card-grow>
          <bx-button size="sm" variant="primary">Open</bx-button>
          <bx-button size="sm">Stop</bx-button>
        </div>
      </bx-card>
      <bx-card [heading]="'Weather (' + key() + ')'" [headingLevel]="4" quiet compact stretch>
        <bx-badge bx-card-meta>Not installed</bx-badge>
        <div>
          <p class="flush">Forecasts</p>
          <p class="flush hint">Not built yet</p>
        </div>
      </bx-card>
      <bx-card lang="it" [heading]="'Magazzino (' + key() + ')'" [headingLevel]="4" quiet compact stretch>
        <bx-badge bx-card-meta tone="warn">Da aggiornare</bx-badge>
        <div>
          <p class="flush">Approvvigionamenti e disponibilità dei componenti elettromeccanici</p>
          <p class="flush hint">Si ferma dopo 30 minuti</p>
        </div>
        <div class="row" bx-card-grow><bx-button size="sm" variant="primary">Apri</bx-button></div>
      </bx-card>
    </div>
    <bx-card [heading]="'Compact (' + key() + ')'" [headingLevel]="4" compact data-testid="card-compact-head">
      <p class="flush">The small size with the theme's own head.</p>
    </bx-card>

    <!-- F-101-T01: a page's own panel content in plain flow; no line under a title of weight 600; nothing clipped. -->
    <div
      class="flow-room"
      tabindex="0"
      role="group"
      data-testid="card-flow-room"
      [attr.aria-label]="'Plain flow room (' + key() + ')'"
    >
      <bx-card
        [heading]="'Plain flow (' + key() + ')'"
        [headingLevel]="4"
        flow
        data-testid="card-flow"
        style="--bx-card-header-line: none; --bx-card-header-gap: 8px; --bx-card-header-align: baseline; --bx-card-title-weight: 600; --bx-card-title-line-height: 1.6"
      >
        <span bx-card-meta class="flow-meta" data-part="meta">takes the space left</span>
        <p class="flow-sticky" data-part="sticky">This line stays in sight while the room scrolls.</p>
        <p class="flow-text" data-part="first">The body is a plain block: margins fold into one.</p>
        <p class="flow-text" data-part="second">Inline parts share a line:</p>
        <span data-part="one">one</span>&ngsp;<span data-part="two">two</span>
        <p class="flow-text">A third line gives the room something to scroll.</p>
        <p class="flow-text">A fourth line does too.</p>
        <p class="flow-text">So does the fifth.</p>
        <p class="flow-text">And the sixth.</p>
      </bx-card>
    </div>

    <div class="card-room" data-testid="card-flow-fill-room">
      <bx-card
        [heading]="'Plain flow, filled (' + key() + ')'"
        [headingLevel]="4"
        flow
        fill
        data-testid="card-flow-fill"
      >
        <div
          bx-card-grow
          class="flow-scroll"
          tabindex="0"
          role="group"
          data-part="scroll"
          [attr.aria-label]="'Filled flow list (' + key() + ')'"
        >
          @for (n of s.fillSteps; track n) {
            <p class="flow-text">Step {{ n }}</p>
          }
        </div>
      </bx-card>
    </div>

    <!-- F-033-T29: a side panel as NERV's River mock: a quiet head (sentence case, meta on the right, no rule) over
         slot cards that size to their one line of chips. -->
    <bx-card [heading]="'Planned (' + key() + ')'" [headingLevel]="4" quiet data-testid="card-quiet">
      <span bx-card-meta>2 slots</span>
      @for (slot of s.slotCards; track slot.id) {
        <bx-step-card size="full" fit [item]="slot" [bodyTemplate]="slotBody" [bodyContext]="slot" />
      }
    </bx-card>
    <ng-template #slotBody let-slot>
      <span class="bx-cluster bx-gap-2">
        <span>{{ slot.title }}</span>
        <bx-tag>{{ slot.time }}</bx-tag>
      </span>
    </ng-template>
  `,
})
export class CatCardSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
