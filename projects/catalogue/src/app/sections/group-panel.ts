import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxGroupPanel,
  type GroupPanelAction,
  type MenuItem,
  type StepCardItem,
} from '@voidbrain/bricks/components';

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
      [steps]="groupSteps"
      [actions]="groupActions"
      (stepOpen)="groupEvent.set('step: ' + $event)"
      (action)="groupEvent.set('action: ' + $event)"
      (closed)="groupEvent.set('closed')"
    />
  </div>
  <p class="hint" data-testid="group-events">{{ groupEvent() || 'no event yet' }}</p>
  <div class="group-panel-demo" data-testid="group-panel-items">
    <bx-group-panel
      [heading]="'Batch A·3, item actions (' + key() + ')'"
      kind="Batch"
      [steps]="groupSteps"
      [itemActions]="groupItemActions"
      (itemAction)="groupItemEvent.set('item: ' + $event.stepId + ' ' + $event.action)"
      (closed)="groupItemEvent.set('closed')"
    />
  </div>
  <p class="hint" data-testid="group-item-events">{{ groupItemEvent() || 'no event yet' }}</p>
  `,
})
export class CatGroupPanelSection {
  readonly key = input.required<string>();
  protected readonly groupEvent = signal('');
  protected readonly groupItemEvent = signal('');
  protected readonly groupActions: readonly GroupPanelAction[] = [
    { id: 'pause', label: 'Pause' },
    { id: 'move', label: 'Move' },
    { id: 'stop', label: 'Stop', tone: 'danger' },
  ];
  /** F-072-T01: two steps with their own actions menu; S-14's Move is off (invented). */
  protected readonly groupItemActions: Readonly<Record<string, readonly MenuItem[]>> = {
    'S-13': [
      { value: 'park', label: 'Park' },
      { value: 'move-2', label: 'Move to queue 2' },
    ],
    'S-14': [
      { value: 'park', label: 'Park' },
      { value: 'move-2', label: 'Move to queue 2', disabled: true },
    ],
  };
  protected readonly groupSteps: readonly StepCardItem[] = [
    {
      id: 'S-11',
      title: 'Draw the river legend',
      projectMark: '◆',
      projectLabel: 'Demo',
      meta: '2 h · agent',
    },
    {
      id: 'S-12',
      title: 'Sort the table by date',
      projectMark: '◆',
      projectLabel: 'Demo',
      meta: '1.5 h · agent',
    },
    {
      id: 'S-13',
      title: 'Write the release notes',
      projectMark: '▲',
      projectLabel: 'Sample',
      meta: '1 h · agent',
    },
    {
      id: 'S-14',
      title: 'Check the phone layout',
      projectMark: '▲',
      projectLabel: 'Sample',
      meta: '0.5 h · owner',
    },
  ];
}
