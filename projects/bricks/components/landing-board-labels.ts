import type { RiverCheckState } from './river';

/** The board's own words (English by default); every other word comes from the host's data. */
export interface LandingBoardLabels {
  readonly board: string;
  readonly landers: string;
  readonly trains: string;
  /** Before a lander's queues: "fed by". */
  readonly fedBy: string;
  /** Names a lander's list of PRs. */
  readonly waitingOn: string;
  /** How many PRs a lander waits on, `{count}` filled in. */
  readonly waitingCount: string;
  /** The button under a long list: how many more there are (`{count}` filled in), and once open. */
  readonly more: string;
  readonly less: string;
  /** After it, how many of the hidden PRs failed or were sent back (`{count}` filled in): one, or more. */
  readonly needsWork: string;
  readonly needWork: string;
  /** On a phone, the folded PRs of a second train: how many, then where from. */
  readonly prCount: string;
  readonly prsCount: string;
  readonly from: string;
  readonly states: Partial<Record<RiverCheckState, string>>;
  readonly checksOf: string;
  /** Before the names of failed checks; on a PR's row said to a screen reader only. */
  readonly failedChecks: string;
  /** How many checks of a train failed, `{count}` filled in: one, or more. */
  readonly checkFailed: string;
  readonly checksFailed: string;
  /** Said after a PR's or a run's link, which opens in a new tab. */
  readonly newTab: string;
  /** Said after a train's label on the button that opens its details. */
  readonly details: string;
  /** F-033-T54: names a card's Stack button, before the card's name. */
  readonly stack: string;
  /** F-033-T55: on the card a PR was sent back or failed on: the batch that fixes it, or none has it. */
  readonly fixedIn: string;
  /** B-121: neither: somebody fixes it, but no batch the river draws. */
  readonly outside: string;
  readonly nobody: string;
}

export const LANDING_BOARD_LABELS: LandingBoardLabels = {
  board: 'Landing board',
  landers: 'Landers',
  trains: 'Trains',
  fedBy: 'fed by',
  waitingOn: 'Waiting on',
  waitingCount: '{count} waiting',
  more: '+{count} more',
  less: 'show fewer',
  needsWork: '{count} needs work',
  needWork: '{count} need work',
  prCount: '{count} PR',
  prsCount: '{count} PRs',
  from: 'from',
  states: { passed: 'passed', running: 'running', waiting: 'waiting', failed: 'failed' },
  checksOf: 'checks {done} of {total}',
  failedChecks: 'failed checks:',
  checkFailed: '{count} check failed',
  checksFailed: '{count} checks failed',
  newTab: 'opens in a new tab',
  details: 'details',
  stack: 'Stack',
  fixedIn: '{what} fixed in {batch}',
  outside: '{what} fixed outside the queues',
  nobody: '{what} sent back · not in a queue',
};
