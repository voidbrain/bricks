import { Component, inject } from '@angular/core';
import {
  BxLandingBoard,
  BxRiver,
  type LandingLander,
  type LandingTrain,
  type RiverPoolGroup,
  type RiverTrain,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** `passed` of `total` CI jobs passed, the rest running. */
function jobs(passed: number, total: number): NonNullable<LandingTrain['jobs']> {
  return Array.from({ length: total }, (_, i) => ({
    name: `job ${i + 1}`,
    state: i < passed ? 'passed' : 'running',
  }));
}

const RED: LandingLander = {
  id: 'red',
  repository: 'Red lander',
  mark: '🍎',
  queues: ['Queue A', 'Queue B', 'Queue C', 'Queue D'],
  waiting: [
    { label: '#941', from: 'Queue A', why: 'checks 9 of 14', state: 'running' },
    { label: '#965', from: 'Queue C', why: 'sent back', state: 'failed' },
    { label: '#967', from: 'Queue D', why: 'in review' },
  ],
  trains: [
    {
      id: 'lb-969',
      label: 'Train #969',
      state: 'passed',
      expectedMerge: '~11:20',
      jobs: jobs(12, 14),
      prs: [
        { label: '#964', from: 'Queue A', state: 'passed' },
        { label: '#968', from: 'records', state: 'passed' },
      ],
    },
    {
      id: 'lb-970',
      label: 'Train #970',
      state: 'running',
      expectedMerge: '~11:45',
      jobs: jobs(3, 14),
      prs: [
        { label: '#907', from: 'Queue B', state: 'running' },
        { label: '#944', from: 'Queue D', state: 'running' },
        { label: '#948', from: 'Queue C', state: 'running' },
      ],
    },
  ],
  noTrain: 'No train yet',
};

const BLUE: LandingLander = {
  id: 'blue',
  repository: 'Blue lander',
  mark: '🫐',
  queues: ['Queue B'],
  waiting: [
    { label: '#511', from: 'Queue B', why: 'checks 5 of 11', state: 'running' },
    { label: '#513', from: 'Queue B', why: 'in review' },
  ],
  trains: [
    {
      id: 'lb-512',
      label: 'Train #512',
      state: 'failed',
      jobs: jobs(7, 11),
      prs: [
        { label: '#506', from: 'Queue B', state: 'passed' },
        { label: '#507', from: 'Queue B', state: 'failed' },
      ],
    },
  ],
  noTrain: 'No train yet',
};

const GREEN: LandingLander = {
  id: 'green',
  repository: 'Green lander',
  mark: '🍏',
  queues: ['Queue A', 'Queue C'],
  waiting: [
    { label: '#668', from: 'Queue C', why: 'checks 2 of 4', state: 'running' },
    { label: '#670', from: 'Queue A', why: 'checks 1 of 4', state: 'running' },
  ],
  trains: [],
  noTrain: 'No train yet',
  noTrainReason: '2 PRs wait for their checks',
};

/** The catalogue's "River with a landing board" section (F-033-T49), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-landing-board-section',
  imports: [BxLandingBoard, BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River with a landing board</h3>
    <!-- F-033-T49: from the bottom up the queues, the now line, one lander per repository, its trains, the past. -->
    <bx-river
      data-testid="river-landing-board"
      [queues]="queues"
      [batches]="s.landingBatches"
      [trains]="trains"
      [pool]="pool"
      nowLabel="now 11:00"
      nowTime="11:00"
      [stacked]="true"
      [labels]="{ done: '' }"
    >
      <bx-landing-board bx-river-landing [landers]="landers" />
    </bx-river>
    <h4>One repository</h4>
    <!-- Its card stays as wide as a queue's column. -->
    <bx-river
      data-testid="river-landing-board-one"
      [queues]="queues"
      [batches]="s.landingBatches"
      nowLabel="now 11:00"
    >
      <bx-landing-board bx-river-landing [landers]="one" [headingLevel]="5" />
    </bx-river>
  `,
})
export class CatRiverLandingBoardSection {
  protected readonly s = inject(CatalogueState);
  protected readonly queues = [
    { name: 'Queue A', meta: 'runner 1' },
    { name: 'Queue B', meta: 'runner 2' },
    { name: 'Queue C', meta: 'runner 3' },
    { name: 'Queue D', meta: 'runner 4' },
  ];
  protected readonly landers = [RED, BLUE, GREEN];
  protected readonly one = [BLUE];
  /** The river's own trains: the landed one is the past; the others show in its Landing zone on a phone. */
  protected readonly trains: readonly RiverTrain[] = [
    {
      id: 'lb-963',
      label: 'Train #963',
      state: 'passed',
      landed: true,
      prs: [{ label: '#961', state: 'passed', merged: true }],
    },
    ...RED.trains,
    ...BLUE.trains,
  ];
  protected readonly pool: readonly RiverPoolGroup[] = [
    {
      id: 'lb-g',
      label: '~16:00',
      steps: [
        { id: 'S-91', title: 'Paint the bracket', meta: '1 h', dependsOn: ['lb-a'] },
        { id: 'S-92', title: 'Label the shelf', meta: '1 h' },
      ],
    },
  ];
}
