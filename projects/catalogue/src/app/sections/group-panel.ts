import { Component, inject, input } from '@angular/core';
import { BxGroupPanel } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Group panel" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-group-panel-section',
  imports: [BxGroupPanel],
  styles: [
    ':host { display: contents; }',
    '.group-detail-code { margin: 0; font-family: var(--bx-font-mono); font-size: var(--bx-font-size-sm); }',
    CATALOGUE_STYLES,
  ],
  template: `
    <h3>Group panel</h3>
    <div class="group-panel-demo" data-testid="group-panel">
      <bx-group-panel
        [heading]="'Night run, Thursday (' + key() + ')'"
        kind="Night run"
        [meta]="['Queue A', 'starts 22:00', '5 h']"
        [steps]="s.groupSteps"
        [actions]="s.groupActions"
        (stepOpen)="s.groupEvent.set('step: ' + $event)"
        (action)="s.groupEvent.set('action: ' + $event)"
        (closed)="s.groupEvent.set('closed')"
      />
    </div>
    <p class="hint" data-testid="group-events">{{ s.groupEvent() || 'no event yet' }}</p>
    <div class="group-panel-demo" data-testid="group-panel-items">
      <bx-group-panel
        [heading]="'Batch A·3, item actions (' + key() + ')'"
        kind="Batch"
        [steps]="s.groupSteps"
        [itemActions]="s.groupItemActions"
        (itemAction)="s.groupItemEvent.set('item: ' + $event.stepId + ' ' + $event.action)"
        (closed)="s.groupItemEvent.set('closed')"
      />
    </div>
    <p class="hint" data-testid="group-item-events">{{ s.groupItemEvent() || 'no event yet' }}</p>
    <ng-template #paste let-step>
      <pre class="group-detail-code">node tools/run.mjs --step {{ step.id }} --note "a long line of text to paste that scrolls sideways inside the row"</pre>
    </ng-template>
    <div class="group-panel-demo" data-testid="group-panel-detail">
      <bx-group-panel
        [heading]="'Session, row detail (' + key() + ')'"
        kind="Session"
        [steps]="detailSteps"
        [details]="{ 'S-11': paste, 'S-19': paste }"
        [itemActions]="{ 'S-19': s.groupItemActions['S-13'] }"
      />
    </div>
  `,
})
export class CatGroupPanelSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  /** A row with a long title, its actions and a detail: its buttons stay on the title's line. */
  protected readonly detailSteps = [
    ...this.s.groupSteps,
    {
      id: 'S-19',
      title: 'Check that the long title of a step on a phone keeps its buttons on the same line',
      projectMark: '◆',
      projectLabel: 'Demo',
      meta: '1 h · owner',
    },
  ];
}
