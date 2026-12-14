import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxGroupPanel,
  type GroupPanelAction,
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
  `,
})
export class CatGroupPanelSection {
  readonly key = input.required<string>();
  protected readonly groupEvent = signal('');
  protected readonly groupActions: readonly GroupPanelAction[] = [
    { id: 'pause', label: 'Pause' },
    { id: 'move', label: 'Move' },
    { id: 'stop', label: 'Stop', tone: 'danger' },
  ];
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
