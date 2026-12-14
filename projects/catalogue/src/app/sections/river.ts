import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  type BatchBandItem,
  BxRiver,
  type RiverBatch,
  type RiverBlocker,
  type RiverPoolGroup,
  type RiverTrain,
  workGraphAreaStyle,
} from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-river-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>River</h3>
  <bx-river
    data-testid="river"
    [queues]="['Queue A', 'Queue B']"
    [batches]="riverBatches"
    nowLabel="now 16:40"
    [lanes]="[
      { id: 'n1', label: 'Night 9 Dec 01:00', planned: true },
      { id: 'n2', label: 'Night 10 Dec 01:00', planned: false },
    ]"
    [blockers]="riverBlockers"
    [pool]="riverPool"
    [milestones]="[
      { id: 'm-1', label: '~12 Dec · Docs complete', group: 'g-2', steps: ['S-51', 'S-53'] },
    ]"
    (openGroupsChange)="riverEvent.set('open: ' + ($event ?? []).join(' '))"
    [parked]="riverParked"
    (stepOpen)="riverEvent.set('step: ' + $event)"
    (stepMenu)="riverEvent.set('menu: ' + $event.id)"
    (groupExpand)="riverEvent.set('expand: ' + $event)"
    [trains]="riverTrains"
    [labels]="{ status: { waiting: 'in attesa' }, done: 'fatti', hoursLeft: 'h rimaste' }"
    (open)="riverEvent.set('open: ' + $event.id)"
  />
  <p class="hint" data-testid="river-events">{{ riverEvent() || 'no event yet' }}</p>
  <h4>A queue that starts later, stacked on demand</h4>
  <bx-river
    data-testid="river-queues"
    [queues]="['Queue A', { name: 'Queue C', start: 'starts tomorrow 01:00' }]"
    [batches]="riverQueueBatches"
    [trains]="riverQueueTrains"
    nowLabel="now 16:40"
    [stacked]="riverStacked()"
    (stackToggle)="toggleRiverStack($event)"
  />
  `,
})
export class CatRiverSection {
  protected readonly riverEvent = signal('');
  protected readonly riverBlockers: readonly RiverBlocker[] = [
    { id: 'S-24', title: 'Sync the night run', text: 'waits for 15 Dec' },
    {
      id: 'S-31',
      title: 'Read the old ledger',
      text: 'waits on X-7, not in any backlog',
      kind: 'problem',
    },
  ];
  protected readonly batchBands: readonly BatchBandItem[] = (
    [
      ['b-1', 'A·1', 'Queue A', 10, 10, 0, 'done'],
      ['b-2', 'A·2', 'Queue A', 6, 10, 9.5, 'running'],
      ['b-3', 'B·1', 'Queue B', 2, 10, 14, 'waiting'],
      ['b-4', 'B·2', 'Queue B', 0, 8, 16, 'blocked'],
    ] as const
  ).map(([id, label, queue, done, total, hoursLeft, status]) => ({
    id,
    label,
    queue,
    done,
    total,
    hoursLeft,
    status,
    steps: Array.from({ length: total }, (_, i) => ({
      id: `${id}-${i}`,
      area: workGraphAreaStyle(['core', 'web', 'docs'][i % 3]!, ['core', 'web', 'docs']),
      category: workGraphAreaStyle(['code', 'docs'][i % 2]!, ['code', 'docs']),
      waiting: status !== 'done' && i >= done + 2,
    })),
  }));
  protected readonly riverQueueBatches: readonly RiverBatch[] = [
    {
      ...this.batchBands[1]!,
      id: 'q-1',
      queue: 'Queue A',
      zone: 'running',
      lands: 'lands with the next train',
    },
    { ...this.batchBands[3]!, id: 'q-2', queue: 'Queue C', zone: 'queued' },
  ];
  /** F-033-T17: a landing train with PR project/ID/title cells, CI jobs in every state, reruns and expected merge time. */
  protected readonly riverQueueTrains: readonly RiverTrain[] = [
    {
      id: 'qt-1',
      label: 'Train 5',
      state: 'running',
      reruns: 1,
      expectedMerge: 'expected ~16:55',
      prs: [
        {
          projectMark: '📡',
          projectLabel: 'Relay',
          label: '#51',
          title: 'Wire the packet parser',
          state: 'passed',
          href: '#river-pr-51',
          merged: false,
        },
        {
          projectMark: '🛰',
          projectLabel: 'Beacon',
          label: '#18',
          title: 'Calibrate the sweep',
          state: 'running',
        },
      ],
      jobs: [
        { name: 'Linux', state: 'passed' },
        { name: 'Browser', state: 'running' },
        { name: 'Windows', state: 'rerun' },
        { name: 'macOS', state: 'cancelled' },
        { name: 'Audit', state: 'queued' },
        { name: 'Smoke', state: 'failed', detail: 'packet.spec', href: '#river-job-smoke' },
      ],
    },
  ];
  protected readonly riverStacked = signal<readonly string[]>([]);
  protected toggleRiverStack(queue: string): void {
    this.riverStacked.update((list) =>
      list.includes(queue) ? list.filter((q) => q !== queue) : [...list, queue],
    );
  }
  protected readonly riverBatches: readonly RiverBatch[] = [
    { ...this.batchBands[0]!, id: 'r-1', zone: 'past', train: 't-1' },
    { ...this.batchBands[1]!, id: 'r-2', zone: 'running' },
    { ...this.batchBands[2]!, id: 'r-3', zone: 'running', dependsOn: ['r-2'] },
    { ...this.batchBands[3]!, id: 'r-4', zone: 'queued', dependsOn: ['r-3'] },
    {
      ...this.batchBands[1]!,
      id: 'r-5',
      label: 'A·3',
      status: 'waiting',
      zone: 'future',
      dependsOn: ['r-2'],
    },
    {
      ...this.batchBands[2]!,
      id: 'r-6',
      label: 'B·3',
      status: 'waiting',
      zone: 'future',
    },
    {
      ...this.batchBands[1]!,
      id: 'r-7',
      label: 'A·4',
      status: 'waiting',
      zone: 'future',
    },
  ];
  protected readonly riverTrains: readonly RiverTrain[] = [
    {
      id: 't-1',
      label: 'Train 3',
      state: 'passed',
      landed: true,
      day: 'Tue 9 Dec',
      prs: [{ label: '#31', state: 'passed', merged: true }],
    },
    {
      id: 't-2',
      label: 'Train 4',
      state: 'running',
      prs: [
        { label: '#41', state: 'passed', href: '#river-pr-41', merged: true },
        { label: '#42', state: 'running' },
        { label: '#43', state: 'failed' },
        { label: '#44', state: 'waiting' },
      ],
    },
  ];
  protected readonly riverPool: readonly RiverPoolGroup[] = [
    {
      id: 'g-1',
      label: '~22:00 today',
      steps: [
        {
          id: 'S-51',
          title: 'Write the river guide',
          projectMark: '📡',
          projectLabel: 'Relay',
          area: 'Docs',
          areaStyle: workGraphAreaStyle('docs', ['core', 'web', 'docs']),
          meta: '2 h',
          dependsOn: ['r-4'],
        },
        {
          id: 'S-52',
          title: 'Check the colours on a phone',
          projectMark: '📡',
          projectLabel: 'Relay',
          meta: '1 h',
          owner: true,
        },
      ],
    },
    {
      id: 'g-2',
      label: 'tomorrow ~01:00',
      day: 'Fri 12 Dec',
      // F-033-T16: a cross-queue line from Queue B into the pool
      steps: [
        { id: 'S-53', title: 'Ship the river', projectMark: '🛰', meta: '3 h', dependsOn: ['r-6'] },
      ],
    },
    { id: 'g-3', label: 'next week', day: 'Mon 15 Dec', count: 6 },
  ];
  protected readonly riverParked: readonly RiverBlocker[] = [
    { id: 'S-61', title: 'Old idea', text: 'parked until January' },
  ];
}
