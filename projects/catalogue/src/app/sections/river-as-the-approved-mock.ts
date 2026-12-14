import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxRiver,
  type RiverBatch,
  type RiverBlocker,
  type RiverPoolGroup,
  type RiverPoolStep,
  type RiverTrain,
  workGraphAreaStyle,
} from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-river-as-the-approved-mock-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>River as the approved mock</h3>
  <bx-river
    data-testid="river-mock"
    [queues]="[
      { name: 'Queue A', meta: 'claude' },
      { name: 'Queue B', meta: 'antigravity' },
      { name: 'Queue C', start: 'starts tomorrow 01:00' },
    ]"
    [queueMenus]="true"
    (queueMenu)="riverMockEvent.set('queue menu: ' + $event.id)"
    [stacked]="['Queue B']"
    [batches]="mockBatches"
    [trains]="mockTrains"
    [trainMeter]="false"
    nowLabel="now 22:30"
    nowTime="22:30"
    [pool]="mockPool"
    [poolRowLimit]="6"
    [(poolView)]="mockPoolView"
    (poolViewChange)="riverMockEvent.set('view: ' + $event)"
    [milestones]="[
      { id: 'ms-1', label: '~18 Dec · area workshop-and-planning complete', group: 'p-week' },
      { id: 'ms-2', label: '~8 Jan · River v2 complete', group: 'p-later' },
    ]"
    [blockers]="[
      { id: 'F-172-T02', text: 'waits for a date' },
      { id: 'F-173-T01', text: 'waits for a decision' },
    ]"
    [parked]="riverParked"
    [labels]="{
      past: 'Past: scroll up for earlier trains',
      pool: 'Not in a batch yet · Workshop order · each queue picks from the top',
    }"
  />
  <p class="hint" data-testid="river-mock-events">{{ riverMockEvent() || 'no event yet' }}</p>
  `,
})
export class CatRiverAsTheApprovedMockSection {
  protected readonly riverMockEvent = signal('');
  protected readonly mockPoolView = signal<'flow' | 'list'>('flow');
  /** F-033-T19 to F-033-T22: the river as NERV's approved mock draws it (NERV docs/design/river-v2/mock2-1440.png). */
  protected readonly mockTrains: readonly RiverTrain[] = [
    {
      id: 'mt-1471',
      label: 'Train #1471 · landed 19:40',
      state: 'passed',
      landed: true,
      day: 'Thu 11 Dec',
      prs: [
        { label: '#1469', state: 'passed', merged: true, title: 'Queue A batch 12' },
        { label: '#1470', state: 'passed', merged: true, title: 'Records' },
      ],
    },
    {
      id: 'mt-1478',
      label: 'Train #1478',
      state: 'running',
      started: '22:10',
      expectedMerge: 'about 22:40',
      prs: [
        {
          projectMark: '𖣂',
          label: '#1473',
          title: 'Queue B batch 6',
          state: 'passed',
          merged: true,
        },
        { projectMark: '𖣂', label: '#1476', title: 'Records', state: 'running' },
        { projectMark: '𖣂', label: '#1477', title: 'Queue A batch 13', state: 'waiting' },
      ],
    },
  ];
  protected readonly mockBatches: readonly RiverBatch[] = [
    {
      id: 'm-a14',
      label: 'A·14',
      time: '21:30',
      day: 'Thu 11',
      queue: 'Queue A',
      zone: 'running',
      done: 3,
      total: 10,
      hoursLeft: 9,
      status: 'running',
      lands: 'lands with the next train',
      note: 'F-181-T13 now · F-170-T16 ~00:40',
      steps: (
        ['done', 'done', 'done', 'running', 'todo', 'todo', 'todo', 'todo', 'todo', 'todo'] as const
      ).map((state, i) => ({
        id: `F-181-T${10 + i}`,
        state,
        owner: i === 5,
        waitsOnOwner: i === 6,
      })),
    },
    {
      id: 'm-b7',
      label: 'B·7',
      time: '20:40',
      day: 'Thu 11',
      queue: 'Queue B',
      zone: 'running',
      done: 6,
      total: 10,
      hoursLeft: 5,
      status: 'running',
      lands: 'lands with the next train',
      steps: (
        [
          ['F-185-T01', 'done', 'Queue order'],
          ['F-185-T02', 'done', 'Queue names'],
          ['F-185-T03', 'done', 'Queue tabs'],
          ['F-185-T04', 'done', 'Queue runner'],
          ['F-185-T05', 'done', 'Queue limits'],
          ['F-185-T07', 'done', 'Queue colours'],
          [
            'F-185-T06',
            'running',
            'Queue heads read their runner',
            'code · runs now',
            '1.5 h · ~00:00',
          ],
          ['F-033-T07', 'todo', 'Landing zone with trains', 'docs · to do', '1 h · ~01:00'],
          ['F-171-T05', 'todo', 'Check the phone layout', 'owner check · to do', '0.5 h · ~01:30'],
          [
            'B-297-T02',
            'todo',
            'Index keeps the trains',
            'code · to do · waits on you',
            '1 h · ~03:00',
          ],
        ] as const
      ).map(([id, state, title, stateWord, meta]) => ({
        id,
        state,
        owner: id === 'F-171-T05',
        card: {
          id,
          title,
          projectMark: '𖣂',
          projectLabel: 'NERV',
          // As the mock: the step now outlined in the accent, the others plain.
          state:
            state === 'done'
              ? ('done' as const)
              : state === 'running'
                ? ('available' as const)
                : undefined,
          stateWord: stateWord ?? 'done',
          meta: meta ?? '',
        },
      })),
    },
    {
      id: 'm-c1',
      label: 'C·1',
      start: Date.UTC(2026, 11, 12, 1),
      time: '01:00',
      day: 'Fri 12',
      queue: 'Queue C',
      zone: 'queued',
      done: 0,
      total: 8,
      hoursLeft: 12,
      status: 'waiting',
      steps: Array.from({ length: 8 }, (_, i) => ({
        id: `F-190-T0${i + 1}`,
        state: 'todo' as const,
      })),
    },
    {
      id: 'm-a15',
      label: 'A·15',
      start: Date.UTC(2026, 11, 12, 7, 30),
      time: '07:30',
      day: 'Fri 12',
      queue: 'Queue A',
      zone: 'queued',
      done: 0,
      total: 10,
      hoursLeft: 18,
      status: 'waiting',
      dependsOn: ['m-a14'],
      steps: Array.from({ length: 10 }, (_, i) => ({
        id: `F-191-T${10 + i}`,
        state: 'todo' as const,
      })),
    },
    {
      id: 'm-b8',
      label: 'B·8',
      start: Date.UTC(2026, 11, 12, 7, 30),
      time: '07:30',
      day: 'Fri 12',
      queue: 'Queue B',
      zone: 'queued',
      done: 0,
      total: 8,
      hoursLeft: 16,
      status: 'waiting',
      dependsOn: ['m-a14'],
      // F-033-T26: a queued band of a stacked queue folds its cards into "8 steps · 16 h".
      steps: Array.from({ length: 8 }, (_, i) => ({
        id: `F-192-T0${i + 1}`,
        state: 'todo' as const,
        card: {
          id: `F-192-T0${i + 1}`,
          title: `Queued step ${i + 1}`,
          projectMark: '𖣂',
          projectLabel: 'NERV',
          stateWord: 'code · to do',
          meta: '2 h',
        },
      })),
    },
  ];
  /** F-033-T22: the mock's pool: groups under estimate labels, a busy row, folded groups, owner steps. */
  protected readonly mockPool: readonly RiverPoolGroup[] = (() => {
    const areas = ['core', 'web', 'docs'];
    const chip = (id: string, meta: string, i: number, owner = false): RiverPoolStep => ({
      id,
      title: `Step ${id}`,
      projectMark: ['𖣂', '🧱', '🚦'][i % 3],
      projectLabel: ['NERV', 'Bricks', 'Coordinator'][i % 3],
      areaStyle: workGraphAreaStyle(areas[i % 3]!, areas),
      meta,
      owner,
    });
    return [
      {
        id: 'p-0330',
        label: '~03:30',
        steps: [
          chip('F-170-T10', '2 h', 0),
          chip('F-033-T08', '2.5 h', 1),
          chip('B-297-T01', '0.75 h', 2),
        ],
      },
      {
        id: 'p-0730',
        label: '~07:30',
        steps: [
          chip('F-170-T15', '2.75 h', 0),
          chip('F-185-T02', '1 h', 1),
          chip('F-171-T03', 'your check', 2, true),
        ],
      },
      {
        id: 'p-1400',
        label: '~14:00',
        steps: Array.from({ length: 12 }, (_, i) => chip(`F-164-T${50 + i}`, '1 h', i)),
      },
      {
        id: 'p-1000',
        label: '~10:00',
        day: 'Sat 13 Dec',
        steps: [
          chip('F-181-T14', '1 h', 0),
          chip('F-181-T16', '1 h', 1),
          chip('F-033-T11', '1 h', 2),
          chip('F-032-T06', '1 h', 0),
          chip('F-186-T05', 'your decision', 1, true),
          chip('B-160-T01', '1 h', 2),
        ],
      },
      { id: 'p-week', label: 'next week', count: 21, hours: 40 },
      { id: 'p-later', label: 'later', count: 64 },
    ];
  })();
  protected readonly riverParked: readonly RiverBlocker[] = [
    { id: 'S-61', title: 'Old idea', text: 'parked until January' },
  ];
}
