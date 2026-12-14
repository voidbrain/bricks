import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  type BatchBandItem,
  BxRiver,
  type RiverBatch,
  type RiverPoolGroup,
  workGraphAreaStyle,
} from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-river-what-if-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>River what-if</h3>
  <bx-river
    data-testid="river-whatif"
    [queues]="['Queue A', 'Queue B', 'Queue C']"
    [batches]="riverWhatIfBatches"
    nowLabel="now 16:40"
    [pool]="riverPool"
    [milestones]="[{ id: 'm-1', label: '~12 Dec · Docs complete', group: 'g-2' }]"
    [changes]="[
      { id: 'r-4', text: 'starts 2 h earlier' },
      { id: 'S-51', text: 'ready tomorrow 07:00, was 11:00' },
      { id: 'm-1', text: 'was 14 Dec' },
    ]"
    [whatIf]="{
      summary: '+1 agent now: Queue C takes 3 steps, Docs complete 2 days earlier',
      added: ['Queue C', 'r-9'],
      baseline: { queues: ['Queue A', 'Queue B'], batches: riverBatches, pool: riverPool },
    }"
    (apply)="riverWhatIfEvent.set('apply')"
    (discard)="riverWhatIfEvent.set('discard')"
  />
  <p class="hint" data-testid="river-whatif-events">{{ riverWhatIfEvent() || 'no event yet' }}</p>
  `,
})
export class CatRiverWhatIfSection {
  protected readonly riverWhatIfEvent = signal('');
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
  /** F-033-T12: the river with a what-if: one batch more, in a new Queue C. */
  protected readonly riverWhatIfBatches: readonly RiverBatch[] = [
    ...this.riverBatches,
    { ...this.batchBands[1]!, id: 'r-9', queue: 'Queue C', label: 'C·1', zone: 'running' },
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
}
