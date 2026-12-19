import { Component, inject, input } from '@angular/core';
import { BxGroupPanel } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Group panel" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-group-panel-section',
  imports: [BxGroupPanel],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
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
  `,
})
export class CatGroupPanelSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
