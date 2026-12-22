import { Component, signal } from '@angular/core';
import {
  BxLandingBoard,
  BxTrainPanel,
  type LandingLander,
  type LandingTrain,
  type RiverTrain,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

function train(id: string, label: string, first: number): RiverTrain {
  return {
    id,
    label,
    state: 'running',
    prs: [
      { label: `#${first}`, state: 'passed' },
      { label: `#${first + 1}`, state: 'running', checksDone: 2, checksTotal: 5 },
    ],
    jobs: [
      { name: 'check', state: 'running' },
      { name: 'build', state: 'passed' },
    ],
  };
}

const QUEUES = ['Queue A', 'Queue B', 'Queue C'];

const NO_TRAIN: LandingLander = {
  id: 'none',
  repository: 'repo-green',
  queues: ['Queue A'],
  waiting: [
    { label: '#201', why: 'checks running' },
    { label: '#202', why: 'checks running' },
  ],
  trains: [],
  noTrain: 'no train yet: 2 PRs waiting on checks',
};

const ONE_TRAIN: LandingLander = {
  id: 'one',
  repository: 'repo-blue',
  queues: ['Queue B'],
  waiting: [{ label: '#310', why: 'next train' }],
  trains: [train('t-one', 'train #31', 305)],
  noTrain: 'no train yet',
};

const TWO_TRAINS: LandingLander = {
  id: 'two',
  repository: 'repo-red',
  queues: ['Queue A', 'Queue C'],
  waiting: [],
  trains: [train('t-two-a', 'train #41', 401), train('t-two-b', 'train #42', 405)],
  noTrain: 'no train yet',
};

/** F-033-T50: PR links, failed checks by name, and trains that open their details. */
const DETAILED: LandingLander = {
  id: 'detailed',
  repository: 'repo-amber',
  queues: ['Queue A', 'Queue B'],
  waiting: [
    { label: '#501', why: 'checks running', href: 'https://git.example.test/pull/501' },
    {
      label: '#502',
      why: 'sent back',
      href: 'https://git.example.test/pull/502',
      failedChecks: ['lint'],
    },
  ],
  trains: [
    {
      id: 't-failed',
      label: 'train #51',
      state: 'failed',
      started: '22:10',
      failedChecks: ['browser tests'],
      prs: [
        { label: '#503', state: 'passed', href: 'https://git.example.test/pull/503' },
        {
          label: '#504',
          state: 'failed',
          href: 'https://git.example.test/pull/504',
          failedChecks: ['unit tests', 'build'],
        },
      ],
    },
    train('t-next', 'train #52', 505),
  ],
  noTrain: 'no train yet',
};

/** The catalogue's "Landing board" section (F-033-T43): 0, 1 and 2 trains, and two repositories. */
@Component({
  selector: 'cat-landing-board-section',
  imports: [BxLandingBoard, BxTrainPanel],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Landing board</h3>
    <div class="bx-stack bx-gap-2" data-testid="landing-board">
      <!-- Two repositories: one with no train yet, one with two trains. -->
      <bx-landing-board [queues]="queues" [landers]="twoRepos" />
      <!-- One repository with one train. -->
      <bx-landing-board [queues]="queues" [landers]="oneTrain" />
      <!-- B-093: under a deeper heading the host sets the names' level. -->
      <h4>Under a heading of its own</h4>
      <bx-landing-board [queues]="queues" [landers]="oneTrain" [headingLevel]="5" />
    </div>
    <h4>With PR links, failed checks and train details</h4>
    <p class="hint">A train's name opens its panel; Close and Escape put focus back on the name.</p>
    <div class="bx-stack bx-gap-2" data-testid="landing-board-details">
      <bx-landing-board
        #detailed
        [queues]="queues"
        [landers]="withDetails"
        trainDetails
        (trainOpen)="openTrain.set($event)"
      />
      @if (openTrain(); as t) {
        <bx-train-panel
          [train]="t"
          project="repo-amber"
          (closed)="openTrain.set(null); detailed.focusTrain(t.id)"
        />
      }
    </div>
  `,
})
export class CatLandingBoardSection {
  protected readonly queues = QUEUES;
  protected readonly twoRepos: readonly LandingLander[] = [NO_TRAIN, TWO_TRAINS];
  protected readonly withDetails: readonly LandingLander[] = [DETAILED];
  protected readonly openTrain = signal<LandingTrain | null>(null);
  protected readonly oneTrain: readonly LandingLander[] = [ONE_TRAIN];
}
