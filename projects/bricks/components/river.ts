import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  type DoCheck,
  ElementRef,
  afterEveryRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { IconName } from '@voidbrain/bricks/foundations';
import { BxBadge } from './badge';
import { BxDisclosure } from './disclosure';
import { BxIcon } from './icon';
import { BxLevelBars, type BxLevel } from './level-bars';
import { BxMeter, type MeterSegment } from './meter';
import { BxPopover } from './popover';
import { projectPrefix } from './project-prefix';
import { AREA_COLOR_TOKEN, BxStepCard, type StepCardItem } from './step-card';
import type { WorkGraphAreaStyle } from './work-graph-layout';
import {
  type BatchBandReturn,
  BxBatchBand,
  type BatchBandItem,
  type BatchBandLabels,
  type BatchBandStatus,
  type OwnerKind,
  OWNER_KIND_FACE,
} from './batch-band';
import { BxDependencyLines, type DependencyLine } from './dependency-lines';
import { lineSelection } from './line-selection';
import { BxRiverSigns, signPlace, type RiverSign } from './river-sign';
import { RIVER_LINE_STYLES } from './river-line-styles';
import { routeLines, type LineBox, type PoolLane } from './river-lines';
import { impliedNeeds, routeNeeds, throughNeeds, TIGHT, type RiverNeed } from './river-needs';
import {
  lineNodes,
  linePath,
  planReturns,
  RETURN_LANE,
  routeReturns,
  type LinePoint,
  type RiverReturn,
} from './river-returns';
import { BxTabPanel, BxTabs } from './tabs';
import {
  BxRiverPool,
  RIVER_GROUPS,
  type RiverGroupBy,
  type RiverPoolRow,
  type RiverPoolView,
} from './river-pool';

/** Tells the rivers on one page apart in the ids of their queue panels. */
let rivers = 0;

export const RIVER_ZONES = ['past', 'running', 'queued', 'future'] as const;
export type RiverZone = (typeof RIVER_ZONES)[number];

/** F-033-T44: how a queue does: it works, waits on something that ends by itself, is stuck, or needs the owner. */
export type RiverQueueTone = 'ok' | 'waiting' | 'stuck' | 'owner';

/**
 * F-033-T44: a queue's state in the host's words; `detail` says why and what happens next, one press away. So `text`
 * and `tone` alone say when the reader must act: "stuck since 10:08" (`stuck`) for a limit, "needs you since 10:08"
 * (`owner`) for their decision.
 */
export interface RiverQueueStatus {
  readonly text: string;
  readonly tone: RiverQueueTone;
  readonly detail?: string;
}

/** The mark of each tone, so it is never colour alone. */
const QUEUE_TONE_ICON: Readonly<Record<RiverQueueTone, IconName>> = {
  ok: 'dot',
  waiting: 'clock',
  stuck: 'warning',
  owner: 'owner-check',
};

/**
 * F-033-T63: a queue that starts nothing now (paused, stopped, over a limit), in the host's words: `text` in its head
 * and as the name of the pause sign on its lines ("Paused"), `card` on each batch that waits in it ("paused").
 */
export interface RiverQueueQuiet {
  readonly text: string;
  readonly card: string;
}

/** A queue that starts later (F-033-T11): its head is dashed with the host's words ("starts tomorrow 01:00"). */
export interface RiverQueue {
  readonly name: string;
  readonly start?: string;
  /** F-033-T21: the queue's runner ("claude"), muted beside its name. */
  readonly meta?: string;
  /**
   * B-106: the queue's own number, from 1: the colour of the lines that wait for its batches, and of the mark at its
   * name. It stays the queue's when others go or move; its place in the list by default. After four the colours come
   * again with a longer dash.
   */
  readonly number?: number;
  /** F-033-T44: its state, on a line under its name; a press opens the runner, the words and the detail in full. */
  readonly status?: RiverQueueStatus;
  /**
   * F-033-T63: its waiting batches and the lines between them are muted, with a pause sign and no arrow; what runs in
   * it, the past and the lines of other work that waits on it keep their look. Its `start` is then nowhere, and on a
   * phone `text` stands under the queue tabs.
   *
   * In a river that places its batches by time, give a held batch its `start` and no `time`: a `time` is still shown,
   * and with one batch without a `start` every queue falls back from its times to the zones.
   */
  readonly quiet?: RiverQueueQuiet;
}

/** A batch on the river: a band in its queue's column, in one zone, with the batches it needs. */
export interface RiverBatch extends BatchBandItem {
  readonly zone: RiverZone;
  readonly dependsOn?: readonly string[];
  /** A past batch's train (a `RiverTrain` id, F-033-T07): it is drawn under that train once the train landed. */
  readonly train?: string;
  /**
   * A running batch's words for its train (F-033-T18), such as "lands with the next train": an arrow up to the
   * Landing zone with these words above its band, drawn only while a train lands.
   */
  readonly lands?: string;
  /**
   * F-033-T20: when the batch starts (epoch ms). With one on every queued and future band they sit at their times
   * beside a time rail; any start draws the rail, with the band's `time` as its words.
   */
  readonly start?: number;
  /** F-033-T20: the day it starts, in the host's words ("Fri 12"): a day line across the queues where it changes. */
  readonly day?: string;
  /** B-106-T03: why it waits on each batch or step of `dependsOn`, by id, in the host's words: shown at the line. */
  readonly needReasons?: Readonly<Record<string, string>>;
  /** B-106-T03: what its start waits for ("starts when Q-01·14 ends"): shown at the line from its queue's batch before. */
  readonly startReason?: string;
}

/** A check's state, said in words (F-033-T07). */
export const RIVER_CHECK_STATES = ['passed', 'running', 'failed', 'waiting'] as const;
export type RiverCheckState = (typeof RIVER_CHECK_STATES)[number];

/** A CI job's state on a train, always shown in words (F-033-T17). */
export const RIVER_JOB_STATES = [
  'queued',
  'running',
  'passed',
  'failed',
  'rerun',
  'cancelled',
] as const;
export type RiverJobState = (typeof RIVER_JOB_STATES)[number];

/** One CI job of a train (F-033-T17): its name, its state in words, optional detail and run link when failed. */
export interface RiverTrainJob {
  readonly name: string;
  readonly state: RiverJobState;
  /** Optional detail in words (such as the failed test name). */
  readonly detail?: string;
  /** Run URL; a failed job renders a link that opens its run. */
  readonly href?: string;
}

/** One PR of a train: its label ("#1446"), optional project and title (F-033-T17), its checks' state and an optional link. */
export interface RiverPrCell {
  readonly label: string;
  readonly state: RiverCheckState;
  readonly href?: string;
  /** Merged into main: counted by the train's meter. */
  readonly merged?: boolean;
  /** Project icon (for example "📡"), decorative beside `projectLabel` (F-033-T17). */
  readonly projectMark?: string;
  /** Project name (for example "Relay", F-033-T17). */
  readonly projectLabel?: string;
  /** PR title (F-033-T17). */
  readonly title?: string;
  /** F-033-T36: a running PR's checks done and in all; with both it says `labels.checksOf` in place of "running". */
  readonly checksDone?: number;
  readonly checksTotal?: number;
}

/**
 * A merge train (F-033-T07): in the Landing zone while it lands; once `landed`, a group of the past holding the
 * batches it carried, under a day line for its `day` (the host's words, "Wed 10 Dec").
 */
export interface RiverTrain {
  readonly id: string;
  readonly label: string;
  /** F-033-T54: its project's mark, drawn before the label, and the project's name, for a screen reader and the title. */
  readonly mark?: string;
  readonly project?: string;
  readonly state: RiverCheckState;
  readonly prs: readonly RiverPrCell[];
  readonly landed?: boolean;
  readonly day?: string;
  /** CI jobs on the train, each shown by name with its state in words (F-033-T17). */
  readonly jobs?: readonly RiverTrainJob[];
  /** Reruns on the train so far, shown in words from `labels.rerun` / `labels.reruns` (F-033-T17). */
  readonly reruns?: number;
  /** Expected merge time in the host's words (F-033-T17). */
  readonly expectedMerge?: string;
  /** F-033-T27: when the train started, in the host's words ("22:10"), after `labels.started`. */
  readonly started?: string;
  /** F-033-T28: when it landed (epoch ms): a past batch with no train sits before the first train landed after it. */
  readonly at?: number;
  /**
   * F-033-T32: the Landing zone head's words for this train, in the host's words ("treno #1478"); without it the
   * label with its first letter lowercased, as NERV's mock ("train #1478").
   */
  readonly zoneLabel?: string;
}

/** F-033-T36: each PR state's icon, a shape of its own. */
const PR_ICON: Record<RiverCheckState, IconName> = {
  passed: 'check',
  running: 'circle',
  waiting: 'clock',
  failed: 'error',
};

/** F-033-T36: a PR cell's state icon: check, circle, clock, or a crossed circle when failed (bx-river, bx-train-panel). */
export function riverPrIcon(state: RiverCheckState): IconName {
  return PR_ICON[state];
}

/**
 * F-033-T36: a PR cell's state in words, from the host's `states` words; a running PR with its job counts says
 * `checksOf` with `{done}` and `{total}` filled in ("checks 4 of 6").
 */
export function riverPrWord(
  pr: RiverPrCell,
  states: Partial<Record<RiverCheckState, string>>,
  checksOf: string,
): string {
  if (pr.state !== 'running' || pr.checksDone === undefined || pr.checksTotal === undefined)
    return states[pr.state] ?? pr.state;
  return checksOf
    .replace('{done}', String(pr.checksDone))
    .replace('{total}', String(pr.checksTotal));
}

/** A job state's default word (F-033-T17): a cancelled job had no runner. */
const JOB_WORD: Record<RiverJobState, string> = {
  queued: 'queued',
  running: 'running',
  passed: 'passed',
  failed: 'failed',
  rerun: 'rerun',
  cancelled: 'cancelled with no runner',
};
export function riverJobWord(
  state: RiverJobState,
  states: Partial<Record<RiverJobState, string>>,
): string {
  return states[state] ?? JOB_WORD[state];
}

/** A step in no batch yet (F-033-T08): a chip of the pool under the queues. */
export interface RiverPoolStep {
  readonly id: string;
  readonly title: string;
  readonly projectMark?: string;
  readonly projectLabel?: string;
  readonly area?: string;
  /** Draws the area's square before the id. */
  readonly areaStyle?: WorkGraphAreaStyle | null;
  /** The hours, in the host's words ("2 h"). */
  readonly meta?: string;
  /** F-102-T01: a level as small bars after the hours. */
  readonly level?: BxLevel;
  /** The owner's step: drawn 🧑, and said in words. F-074-T01: a kind draws 🧑‍🔧 to do or 🤔 to decide. */
  readonly owner?: boolean | OwnerKind;
  /** Batches or pool steps it needs: a line to it ends at its chip. */
  readonly dependsOn?: readonly string[];
  /** B-106-T03: as a batch's. */
  readonly needReasons?: Readonly<Record<string, string>>;
}

/**
 * A group of the pool under one estimate label ("~22:00 today", "next week"), less precise further down. A `day`
 * (the host's words) draws a day line before the group when it differs from the one before. A group given with a
 * `count` folds to its label and the count, and expands on click into its `steps`; every group with steps folds
 * (F-033-T15).
 */
export interface RiverPoolGroup {
  readonly id: string;
  readonly label: string;
  readonly day?: string;
  readonly steps?: readonly RiverPoolStep[];
  readonly count?: number;
  /** F-033-T22: a counted group's hours, when its steps are not given ("about 40 h"). */
  readonly hours?: number;
}

/**
 * A milestone, in words, drawn under the pool group (`group`, an id) where the forecast places it. With `steps` (the
 * pool step ids it waits on, F-033-T15) it folds to their count and hours and unfolds into their chips.
 */
export interface RiverMilestone {
  readonly id: string;
  readonly label: string;
  readonly group: string;
  readonly steps?: readonly string[];
}

/** A chip's request for its menu (the host's Assign to…): the step id and the point to open it at. */
export interface RiverStepMenu {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

/** Incoming work in the future zone, such as a night run or an owner session: dashed when planned, dotted when not. */
export interface RiverLane {
  readonly id: string;
  readonly label: string;
  readonly planned: boolean;
}

/** Blocked work (F-033-T06): one row of the river's folded Blocked group. */
export interface RiverBlocker {
  readonly id: string;
  /** What it waits on, in words ("waits on an owner step"). */
  readonly text: string;
  readonly title?: string;
  /** Something is wrong (an unknown prerequisite, say): the row keeps the danger tone. */
  readonly kind?: 'wait' | 'problem';
}

/** What a what-if moved (F-033-T12): a band, pool step or milestone id, and the host's words ("starts 2 h earlier"). */
export interface RiverChange {
  readonly id: string;
  readonly text: string;
}

/** The plan without the what-if: the queues, batches, pool and milestones the A/B split draws on its left. */
export interface RiverPlan {
  readonly queues: readonly string[];
  readonly batches: readonly RiverBatch[];
  readonly pool?: readonly RiverPoolGroup[];
  readonly milestones?: readonly RiverMilestone[];
}

/**
 * A what-if being previewed (F-033-T12): one summary line in the host's words above the queues; the queue names and
 * batch ids it `added`, drawn dashed in the accent; with a `baseline`, a toggle to the A/B split.
 */
export interface RiverWhatIf {
  readonly summary: string;
  readonly added?: readonly string[];
  readonly baseline?: RiverPlan;
}

/** A what-if in place over the river, or the A/B split: the plan on the left, the what-if on the right. */
export type RiverWhatIfView = 'inplace' | 'split';

export interface RiverLabels {
  readonly past: string;
  readonly running: string;
  readonly queued: string;
  readonly future: string;
  /** Names the queue tabs on a phone. */
  readonly queues: string;
  readonly blocked: string;
  readonly planned: string;
  readonly unplanned: string;
  /** Names the river's own scroll area (F-041-T01). */
  readonly river: string;
  /** F-033-T56: names the grouping of the steps in no batch, and each of its choices (Day, Week, Month and All). */
  readonly groupBy: string;
  readonly groupLevels: Partial<Record<RiverGroupBy, string>>;
  /** A band's Stack toggle (F-033-T11; on each band since F-033-T31), passed on as the band's `labels.stack`. */
  readonly stack: string;
  /** F-033-T21: names a queue head's ⋯ button, before the queue's name. */
  readonly more: string;
  /** The button that scrolls back to the now line. */
  readonly now: string;
  /** The bands' words (F-033-T04): each status word, the done count's word and the hours left's word. */
  readonly status: Partial<Record<BatchBandStatus, string>>;
  readonly done: string;
  readonly hoursLeft: string;
  /** Names the Landing zone (F-033-T07). */
  readonly landing: string;
  /** B-096: in the past's head, how many trains landed (`{count}` filled in). */
  readonly pastCount: string;
  /** F-033-T55: on a batch: what it fixes, and the step it took from another batch or left to one. */
  readonly fixing: string;
  readonly carriedFrom: string;
  readonly carriedTo: string;
  /** B-106: on a batch whose line to what it waits on has no room. */
  readonly waitsOnBatch: string;
  /** F-033-T28: the heading of a day's past batches that no train carried. */
  readonly pastLoose: string;
  /** F-033-T19: a landed train's row: its PR count's word (`pr` for one) and its checks, `{state}` filled in. */
  readonly prs: string;
  readonly pr: string;
  readonly trainChecks: string;
  /** B-055-T01: said after a PR link, which opens in a new tab. */
  readonly newTab: string;
  /** F-033-T36: a running PR cell's checks, `{done}` and `{total}` filled in ("checks 4 of 6"). */
  readonly checksOf: string;
  /** A train's meter in words, `{merged}` and `{total}` filled in (owner 2026-12-11). */
  readonly merged: string;
  /** F-033-T40: the CI jobs meter in words: "{done}/{total} done", then "running: {job}" or "failed: {job}". */
  readonly jobsDone: string;
  readonly jobsRunning: string;
  readonly jobsFailed: string;
  /** F-033-T27: before a landing train's `started` time, "started 22:10". */
  readonly started: string;
  /** Names the pool under the queues (F-033-T08). */
  readonly pool: string;
  /**
   * F-033-T22: the pool's Flow | List switch (`poolView` names its group), a folded flow row's "about" and "click to
   * open", and a row's "+ {n} more" chip.
   */
  readonly poolView: string;
  readonly flow: string;
  readonly list: string;
  readonly about: string;
  readonly clickOpen: string;
  readonly moreSteps: string;
  /** The folded Parked group's word. */
  readonly parked: string;
  /** Follows a folded group's count ("6 steps"); `step` follows a count of one (F-033-T15). */
  readonly steps: string;
  readonly step: string;
  /** Follows a folded group's or milestone's hours, the sum of its chips' ("7 h", F-033-T15). */
  readonly hours: string;
  /** Said for an owner step's 🧑. */
  readonly owner: string;
  /** F-074-T01: said for an owner step's 🧑‍🔧 (to do) and 🤔 (to decide). */
  readonly ownerDo: string;
  readonly ownerDecide: string;
  readonly milestone: string;
  /** Each check state's word, for trains and their PR cells. */
  readonly checks: Partial<Record<RiverCheckState, string>>;
  /** Each CI job state's word on a train (F-033-T17). */
  readonly jobs: Partial<Record<RiverJobState, string>>;
  /** Follows a train's rerun count ("2 reruns"); `rerun` follows a count of one (F-033-T17). */
  readonly reruns: string;
  readonly rerun: string;
  /** The bands' step words (F-033-T09), passed to each `bx-batch-band`. */
  readonly band: Partial<BatchBandLabels>;
  /** Names the what-if's summary line and the split's what-if side (F-033-T12). */
  readonly whatIf: string;
  readonly apply: string;
  readonly discard: string;
  /** The toggle to the A/B split. */
  readonly split: string;
  /** Names the split's plan side. */
  readonly plan: string;
  /** Each dependency line's name: "{lineFrom} {from} {lineTo} {to}" (B-040). */
  readonly lineFrom: string;
  readonly lineTo: string;
  /** B-106-T03: at a line pointed at, when the host gives no reason for it. */
  readonly noReason: string;
  /** B-106-T03: after a line's reason: batches waited for too that have no line, as `{through}` waits for them. */
  readonly alsoThrough: string;
}

const DEFAULT_LABELS: RiverLabels = {
  past: 'Past',
  running: 'Running',
  queued: 'Queued',
  future: 'Future',
  queues: 'Queues',
  river: 'River',
  blocked: 'Blocked',
  planned: 'planned',
  unplanned: 'unplanned',
  groupBy: 'Group by',
  groupLevels: {},
  stack: 'Stack',
  more: 'More for',
  now: 'Now',
  status: {},
  done: 'done',
  hoursLeft: 'h left',
  landing: 'Landing',
  pastCount: '{count} landed',
  fixing: 'fixing {what}',
  carriedFrom: '{what} carried from {batch}',
  carriedTo: '{what} carried to {batch}',
  waitsOnBatch: 'waits on {batch}',
  pastLoose: 'Not in a train',
  prs: 'PRs',
  pr: 'PR',
  trainChecks: 'checks {state}',
  newTab: 'opens in a new tab',
  checksOf: 'checks {done} of {total}',
  merged: '{merged} of {total} merged',
  jobsDone: '{done}/{total} done',
  jobsRunning: 'running: {job}',
  jobsFailed: 'failed: {job}',
  started: 'started',
  pool: 'Not in a batch yet',
  poolView: 'View',
  flow: 'Flow',
  list: 'List',
  about: 'about',
  clickOpen: 'click to open',
  moreSteps: '+ {n} more',
  parked: 'Parked',
  steps: 'steps',
  step: 'step',
  hours: 'h',
  owner: 'yours',
  ownerDo: 'yours to do',
  ownerDecide: 'yours to decide',
  milestone: 'Milestone',
  checks: {},
  jobs: {},
  reruns: 'reruns',
  rerun: 'rerun',
  band: {},
  whatIf: 'What if',
  apply: 'Apply',
  discard: 'Discard',
  split: 'Side by side',
  plan: 'Plan',
  lineFrom: 'Line from',
  lineTo: 'to',
  noReason: 'no reason given',
  alsoThrough: 'also {batch}, through {through}',
};

/** F-033-T20: a row of bands beside the time rail: its time words, the day line before it, its bands. */
interface RiverRow {
  readonly key: string;
  readonly time?: string;
  readonly dayLine?: string;
  /** F-033-T66: a batch here comes right under one of its own queue, with no other row between them. */
  readonly follows?: boolean;
  readonly batches: readonly RiverBatch[];
}

/** Below this width the river shows one queue at a time, chosen with a tab. */
const RIVER_PHONE_WIDTH = 480;

export interface RiverLink {
  readonly from: string;
  readonly to: string;
  /**
   * `needs`: `to` needs `from` (for the selection: the selected batch needs `from`); `waits`: `to` waits on the
   * selected batch; `queue` (F-033-T05): `to` follows `from` in its queue.
   */
  readonly kind: 'needs' | 'waits' | 'queue';
}

/** The dependency lines of the selected batch: from each batch it needs, and to each batch that waits on it. */
export function riverLinks(
  batches: readonly RiverBatch[],
  selected: string | null,
  pool: readonly Pick<RiverPoolStep, 'id' | 'dependsOn'>[] = [],
): RiverLink[] {
  if (selected === null) return [];
  const known = new Set([...batches, ...pool].map((b) => b.id));
  const self = batches.find((b) => b.id === selected);
  if (!self) return [];
  const needs = (self.dependsOn ?? [])
    .filter((id) => known.has(id))
    .map((id): RiverLink => ({ from: id, to: selected, kind: 'needs' }));
  const waits = [...batches, ...pool]
    .filter((b) => b.dependsOn?.includes(selected))
    .map((b): RiverLink => ({ from: selected, to: b.id, kind: 'waits' }));
  return [...needs, ...waits];
}

/**
 * F-033-T05: every line, with no selection: each batch or pool step from what it needs, and each batch (not past)
 * from the one before it in its queue. B-105: a dependency between those two is the same line, not a second one.
 */
export function riverAllLinks(
  batches: readonly RiverBatch[],
  pool: readonly Pick<RiverPoolStep, 'id' | 'dependsOn'>[] = [],
): RiverLink[] {
  const known = new Set([...batches, ...pool].map((b) => b.id));
  const order: readonly RiverZone[] = RIVER_ZONES;
  const later = batches.filter((b) => b.zone === 'queued' || b.zone === 'future');
  // As they are drawn: by start once each later one has it (`timed`), else zone by zone.
  const timed = later.every((b) => b.start !== undefined);
  const flowing = [
    ...batches.filter((b) => b.zone === 'running'),
    ...later.sort((a, b) =>
      timed ? a.start! - b.start! : order.indexOf(a.zone) - order.indexOf(b.zone),
    ),
  ];
  const last = new Map<string, string>();
  const follows: RiverLink[] = [];
  for (const b of flowing) {
    const before = last.get(b.queue);
    if (before !== undefined) follows.push({ from: before, to: b.id, kind: 'queue' });
    last.set(b.queue, b.id);
  }
  const joined = new Set(follows.map((l) => `${l.from}>${l.to}`));
  const needs = [...batches, ...pool].flatMap((b) =>
    (b.dependsOn ?? [])
      .filter((id) => known.has(id) && !joined.has(`${id}>${b.id}`))
      .map((id): RiverLink => ({ from: id, to: b.id, kind: 'needs' })),
  );
  return [...follows, ...needs];
}

/** B-096-T03: how long, in ms, the reader has rested before the river draws again in WebKit. */
const QUIET = 200;
/** B-096-T03: how long after a drawing, in ms, WebKit may still scroll on from the place before it. */
const LATE = 300;

/**
 * The batch river (F-033-T02; NERV's batch river, layout A): time runs downward through the zones past, running,
 * queued and future, with the present as a labelled line between past and running. Each queue is a column of
 * `bx-batch-band`s; narrower than a phone, one queue shows at a time, chosen with `bx-tabs`. The future zone also
 * holds incoming work in lanes (dashed when planned, dotted when not, and the word) and blocked work as one folded
 * Blocked (N) group of step rows that say what each waits on (F-033-T06; red only for a problem). A band's click selects it (`[(selected)]`)
 * and emits `open`; a line joins each batch to the next of its queue, always (B-105); the dependency lines are thin, all of
 * them with `allLines`, else those of the card picked, focused or pointed at (F-033-T05, F-033-T55), the selection's stronger, solid to what it needs and dashed to what waits on it, and those bands are marked. Every word is an input (English by default), the bands' words too (F-033-T04).
 *
 * F-033-T08 (owner decision 2026-12-11: a flow): under the queues the future flows on as the `pool` of work in no
 * batch yet, its estimate labels as positions on a line that continues the now line, crossed by day lines; each
 * step a chip that opens it, drags its id and asks for its menu; `milestones` under their label; folded Blocked and
 * Parked groups close it. F-033-T15: every group with steps and every milestone with `steps` folds to its count and
 * hours, the open ones kept by the host (`[(openGroups)]`); a folded group's lines end at its head. The host
 * groups the steps by `[(groupBy)]` (Day, Week, Month or All, F-033-T56), chosen on the list's own head; from Month out
 * each group is its label and count; a Now button shows while the now line is out of view. F-033-T11: narrow queue columns
 * (`--bx-river-column`), a later queue's dashed head; F-033-T31: a Stack toggle per band (`stackToggle`, `stacked`).
 * F-033-T49: a `bx-landing-board` marked `bx-river-landing` stands above the now line in place of the Landing zone;
 * on a phone the queue tabs then stand under the now line (F-033-T51).
 */
@Component({
  selector: 'bx-river',
  imports: [
    NgTemplateOutlet,
    BxBadge,
    BxBatchBand,
    BxDisclosure,
    BxIcon,
    BxLevelBars,
    BxMeter,
    BxPopover,
    BxStepCard,
    BxTabs,
    BxTabPanel,
    BxRiver,
    BxDependencyLines,
    BxRiverSigns,
    BxRiverPool,
  ],
  template: `
    @if (whatIf(); as w) {
      <div class="bx-rv-whatif" role="group" [attr.aria-label]="words().whatIf">
        <span class="bx-rv-whatif-summary">{{ w.summary }}</span>
        @if (w.baseline) {
          <button
            type="button"
            class="bx-rv-whatif-btn"
            data-whatif-action="split"
            [attr.aria-pressed]="split()"
            (click)="whatIfView.set(split() ? 'inplace' : 'split')"
          >
            {{ words().split }}
          </button>
        }
        <button type="button" class="bx-rv-whatif-btn" data-whatif-action="apply" (click)="apply.emit()">
          {{ words().apply }}
        </button>
        <button type="button" class="bx-rv-whatif-btn" data-whatif-action="discard" (click)="discard.emit()">
          {{ words().discard }}
        </button>
      </div>
    }
    @if (split() && whatIf()?.baseline; as plan) {
      <div class="bx-rv-split">
        <div class="bx-rv-side" role="group" data-side="plan" [attr.aria-label]="words().plan">
          <p class="bx-rv-side-label" aria-hidden="true">{{ words().plan }}</p>
          <bx-river
            [queues]="plan.queues"
            [batches]="plan.batches"
            [pool]="plan.pool ?? []"
            [milestones]="plan.milestones ?? []"
            [nowLabel]="nowLabel()"
            [lanes]="lanes()"
            [blockers]="blockers()"
            [parked]="parked()"
            [trains]="trains()"
            [labels]="labels()"
            [allLines]="allLines()"
            [tools]="tools()"
            [(groupBy)]="groupBy"
          />
        </div>
        <div class="bx-rv-side" role="group" data-side="whatif" [attr.aria-label]="words().whatIf">
          <p class="bx-rv-side-label" aria-hidden="true">{{ words().whatIf }}</p>
          <ng-container *ngTemplateOutlet="body" />
        </div>
      </div>
    } @else {
      <ng-container *ngTemplateOutlet="body" />
    }
    <ng-template #body>
    @if (tools() && nowAway()) {
      <!-- Over the river's top edge: as it comes and goes, nothing moves. -->
      <div class="bx-rv-tools">
        <button type="button" class="bx-rv-nowbtn" (click)="nowPressed()">
          <span aria-hidden="true">↕</span>&ngsp;{{ words().now }}
        </button>
      </div>
    }
    @if (narrow() && !phoneBoard()) {
      <bx-tabs [tabs]="tabs()" [label]="words().queues" [(selected)]="tab">
        <ng-template [bxTabPanel]="tab()">
          <ng-container *ngTemplateOutlet="river" />
        </ng-template>
      </bx-tabs>
    } @else {
      <ng-container *ngTemplateOutlet="river" />
    }
    </ng-template>
    <ng-template #status let-queue let-i="index">
      <button
        type="button"
        class="bx-rv-status"
        [attr.data-tone]="queue.status.tone"
        [attr.aria-label]="queue.name + ': ' + queue.status.text"
        [attr.aria-expanded]="pop.open()"
        [attr.aria-controls]="panelId + '-status-' + i"
        (click)="pop.toggle()"
      >
        <bx-icon [name]="toneIcon[queue.status.tone]" />
        <span>{{ queue.status.text }}</span>
      </button>
      <bx-popover
        #pop
        class="bx-rv-status-pop"
        [id]="panelId + '-status-' + i"
        [label]="queue.name"
        [end]="i > 0 && i >= columns().length / 2"
      >
        @if (pop.open()) {
          <p class="bx-rv-status-who">{{ queue.meta ? queue.name + ' · ' + queue.meta : queue.name }}</p>
          <p>{{ queue.status.text }}</p>
          @if (queue.status.detail) {
            <p>{{ queue.status.detail }}</p>
          }
        }
      </bx-popover>
    </ng-template>
    <ng-template #river>
      <!-- F-041-T01: the river scrolls in its own area; a drag on empty space pans it, keys scroll it when focused. -->
      <div
        class="bx-rv-scroll"
        role="group"
        tabindex="0"
        [attr.aria-label]="words().river"
        [attr.data-panning]="panning() ? '' : null"
        [attr.data-more-left]="moreLeft() ? '' : null"
        [attr.data-more-right]="moreRight() ? '' : null"
        (scroll)="scrolled()"
        (click)="acted($event)"
        #scrollArea
        (pointerdown)="panStart($event)"
        (pointermove)="panMove($event)"
        (pointerup)="panEnd($event)"
        (pointercancel)="panEnd($event)"
        (lostpointercapture)="panEnd($event)"
      >
      <div
        class="bx-rv"
        [style.--bx-rv-columns]="columns().length"
        [attr.data-rail]="rail() && !phoneBoard() ? '' : null"
        [attr.data-returns]="goesBack() ? '' : null"
        [attr.data-needs]="joins() ? (allLines() ? 'all' : 'some') : null"
        [attr.data-phone-board]="phoneBoard() ? '' : null"
        (pointerover)="pointAt($event)"
        (pointermove)="overLines($event)"
        (pointerleave)="pointed.set(null); offLines()"
        (focusin)="focusAt($event.target)"
        (focusout)="focusAt($event.relatedTarget)"
      >
        @for (half of halves; track $index; let queues = $last) {
          @if (queues && landing().length) {
            <div class="bx-rv-zone" role="group" data-zone="landing" [attr.aria-label]="words().landing">
              <!-- F-033-T27: as NERV's mock, the landing trains and their merged counts at the right of the head. -->
              <p class="bx-rv-landing-head">
                <span class="bx-rv-zone-label" aria-hidden="true">{{ words().landing }}</span>
                <span class="bx-rv-landing-count">{{ landingText() }}</span>
              </p>
              @for (t of landing(); track t.id) {
                <ng-container *ngTemplateOutlet="train; context: { $implicit: t }" />
              }
            </div>
          }
          @if (queues) {
            <!-- F-033-T49: a host's landing board, in place of the Landing zone. -->
            <div class="bx-rv-landing-slot" [attr.data-blank]="board() === false ? '' : null" #landingSlot><ng-content select="[bx-river-landing]" /></div>
            <div class="bx-rv-now" role="separator" [attr.aria-label]="nowLabel()">
              <span>{{ nowLabel() }}</span>
            </div>
            @if (phoneBoard()) {
              <bx-tabs class="bx-rv-queue-tabs" [tablistOnly]="true" [tabs]="tabs()" [label]="words().queues" [(selected)]="tab" #queueTabs />
            }
          }
          <!-- F-033-T51: on a phone with a landing board, the panel of the queue tabs. -->
          <div
            class="bx-rv-half"
            [attr.id]="queues ? panelId : null"
            [attr.role]="queues && phoneBoard() ? 'tabpanel' : null"
            [attr.aria-labelledby]="queues && phoneBoard() ? tabList()?.tabId(tab()) : null"
          >
          @if (queues && narrow() && queueOf(tab()); as queue) {
            <!-- F-033-T44: a phone has no queue heads: the chosen queue's status, and why it is quiet, stand under the tabs. -->
            @if (queue.status || queue.quiet) {
              <div class="bx-rv-head bx-rv-head-phone" [attr.title]="queue.quiet?.text">
                @if (queue.quiet; as quiet) {
                  <bx-badge class="bx-rv-head-quiet" tone="neutral" appearance="outline" [shorten]="true">{{ quiet.text }}</bx-badge>
                }
                @if (queue.status) {
                  <ng-container *ngTemplateOutlet="status; context: { $implicit: queue, index: 0 }" />
                }
              </div>
            }
          }
            <!-- F-033-T21: the queue heads under the now line, as in the mock. -->
          @if (queues && !narrow()) {
            <div class="bx-rv-cols">
              @for (q of columns(); track q; let i = $index) {
                <div
                  class="bx-rv-head"
                  [attr.data-queue]="q"
                  [attr.data-later]="startOf(q) ? '' : null"
                  [attr.data-whatif]="isAdded(q) ? '' : null"
                  [attr.title]="headTitle(q)"
                >
                  <span class="bx-rv-head-name">@if (joins()) {
                      <span
                        class="bx-rv-head-mark"
                        aria-hidden="true"
                        [attr.data-colour]="colourOf(q).colour"
                        [attr.data-long]="colourOf(q).long ? '' : null"
                        [attr.data-shown]="needPaths().length ? '' : null"
                      ></span>
                    }{{ q }}</span>
                  @if (queueOf(q)?.quiet; as quiet) {
                    &ngsp;<bx-badge class="bx-rv-head-quiet" tone="neutral" appearance="outline" [shorten]="true">{{ quiet.text }}</bx-badge>
                  } @else if (startOf(q); as start) {
                    &ngsp;<span class="bx-rv-head-start">{{ start }}</span>
                  }
                  @if (metaOf(q); as meta) {
                    &ngsp;<span class="bx-rv-head-meta">{{ meta }}</span>
                  }
                  @if (queueMenus()) {
                    <button
                      type="button"
                      class="bx-rv-more"
                      [attr.aria-label]="words().more + ' ' + q"
                      (click)="moreAt($event, q)"
                    >
                      ⋯
                    </button>
                  }
                  @if (queueOf(q); as queue) {
                    @if (queue.status) {
                      <ng-container *ngTemplateOutlet="status; context: { $implicit: queue, index: i }" />
                    }
                  }
                </div>
              }
            </div>
          }
          @for (zone of half; track zone) {
          @if (zone !== 'queued' || !timed() || nextBand()) {
          <div
            class="bx-rv-zone"
            role="group"
            [attr.data-zone]="zone"
            [attr.aria-label]="zone === 'queued' && nextBand() ? next() : words()[zone]"
          >
            @if (zone === 'past') {
              <!-- B-096-T02 (owner 2026-12-23): at the very top of the past; it scrolls with it. -->
              <div class="bx-rv-past-head">
                <span class="bx-rv-zone-label"><span aria-hidden="true">▲</span> {{ words().past }}</span>
                @if (landed().length; as count) {
                  &ngsp;<span class="bx-rv-past-count">· {{ words().pastCount.replace('{count}', '' + count) }}</span>
                }
              </div>
            } @else if (zone === 'queued' && nextBand()) {
              <!-- F-033-T41: the timed bands after the running ones, under the host's Next words. -->
              <p class="bx-rv-next" aria-hidden="true"><span>{{ next() }}</span></p>
            } @else if ((zone !== 'running' || !timed()) && (zone !== 'future' || !pool().length)) {
              <span class="bx-rv-zone-label" aria-hidden="true">{{ words()[zone] }}</span>
            }
            @if (zone === 'past') {
              @for (g of pastGroups(); track g.key) {
                @if (g.dayLine) {
                  <p class="bx-rv-dayline">
                    <bx-icon name="calendar" /><span>{{ g.day }}</span>
                  </p>
                }
                @if (!g.train) {
                  <div class="bx-rv-past-day" role="group" [attr.data-past-day]="g.day" [attr.aria-label]="g.day">
                    <p class="bx-rv-past-loose">{{ words().pastLoose }}</p>
                    <div class="bx-rv-cols">
                      @for (q of columns(); track q) {
                        <div class="bx-rv-col">
                          @for (b of g.batches; track b.id) {
                            @if (b.queue === q) {
                              <ng-container *ngTemplateOutlet="band; context: { $implicit: b }" />
                            }
                          }
                        </div>
                      }
                    </div>
                  </div>
                } @else {
                <div
                  class="bx-rv-past"
                  role="group"
                  [attr.data-train-id]="g.train.id"
                  [attr.aria-label]="g.train.label"
                >
                  <button
                    type="button"
                    class="bx-rv-past-row"
                    [attr.aria-expanded]="g.open"
                    [attr.title]="pastTitle(g.train)"
                    (click)="togglePast(g.train); trainOpen.emit(g.train)"
                  >
                    <!-- What it opens stands above it (B-096-T02). -->
                    <bx-icon [name]="g.open ? 'chevron-up' : 'chevron-right'" />&ngsp;<ng-container *ngTemplateOutlet="project; context: { $implicit: g.train }" />{{ pastText(g.train) }}
                  </button>
                  @if (g.open) {
                    <ng-container *ngTemplateOutlet="prList; context: { $implicit: g.train }" />
                    @if (g.batches.length) {
                      <div class="bx-rv-cols">
                        @for (q of columns(); track q) {
                          <div class="bx-rv-col">
                            @for (b of g.batches; track b.id) {
                              @if (b.queue === q) {
                                <ng-container *ngTemplateOutlet="band; context: { $implicit: b }" />
                              }
                            }
                          </div>
                        }
                      </div>
                    }
                  }
                </div>
                }
              }
            }
            @if (zone === 'future') {
              @for (lane of lanes(); track lane.id) {
                <p class="bx-rv-lane" [attr.data-planned]="lane.planned">
                  {{ lane.label }}
                  <span class="bx-rv-lane-word"
                    >({{ lane.planned ? words().planned : words().unplanned }})</span
                  >
                </p>
              }
            }
            @for (row of rows()[zone]; track row.key) {
              @if (row.dayLine) {
                <p class="bx-rv-axisday" [attr.data-follows]="row.follows ? '' : null">
                  <bx-icon name="calendar" /><span>{{ row.dayLine }}</span>
                </p>
              }
              <div
                class="bx-rv-cols"
                [attr.data-follows]="row.follows && !row.dayLine ? '' : null"
                [attr.data-row]="row.key"
                [style.block-size.px]="rowSizes().get(row.key)"
              >
                @if (row.time && !phoneBoard()) {
                  <span class="bx-rv-rail">{{ row.time }}</span>
                }
                @for (q of columns(); track q) {
                  <div class="bx-rv-col">
                    @if (startRow().get(q) === row.key) {
                      <p class="bx-rv-start" [attr.data-queue-start]="q" [attr.title]="startOf(q)">
                        {{ startOf(q) }}
                      </p>
                    }
                    @for (b of row.batches; track b.id) {
                      @if (b.queue === q) {
                        <ng-container *ngTemplateOutlet="band; context: { $implicit: b }" />
                      }
                    }
                  </div>
                }
              </div>
            }
            @if (zone === 'future') {
              @if (pool().length) {
                <bx-river-pool
                  [rows]="poolRows()"
                  [words]="words()"
                  [far]="far()"
                  [group]="group()"
                  [narrow]="narrow()"
                  (groupChange)="groupBy.set($event)"
                  [limit]="poolRowLimit()"
                  [chip]="chip"
                  [change]="change"
                  [ends]="poolEnds()"
                  [(view)]="poolView"
                  (fold)="toggle($event)"
                />
              }
              <!-- F-033-T22: Blocked and Parked close the pool on one line. -->
              @if (blockers().length || parked().length) {
              <div class="bx-rv-closing">
                @if (blockers().length) {
                  <bx-disclosure
                    class="bx-rv-blocked"
                    [summary]="words().blocked + ' (' + blockers().length + ')'"
                  >
                    @for (k of blockerItems(); track k.id) {
                      <bx-step-card size="row" [item]="k" (open)="blockerOpen.emit($event)" />
                    }
                  </bx-disclosure>
                }
                @if (parked().length) {
                  <bx-disclosure
                    class="bx-rv-parked"
                    [summary]="words().parked + ' (' + parked().length + ')'"
                  >
                    @for (k of parkedItems(); track k.id) {
                      <bx-step-card size="row" [item]="k" (open)="stepOpen.emit($event)" />
                    }
                  </bx-disclosure>
                }
              </div>
              }
            }
          </div>
          }
          }
          </div>
        }
        <svg class="bx-rv-lines">
          <svg:g
            bxDependencyLines
            [stops]="false"
            [lines]="shownPaths()"
            [lineFrom]="words().lineFrom"
            [lineTo]="words().lineTo"
            (lineSelect)="lineSelect.emit($event)"
          />
          <!-- B-106: one line for each batch waited for: a ring at its start, a dot where it splits. -->
          @for (n of shownNeeds(); track n.key) {
            <svg:g
              class="bx-rv-need"
              [attr.data-from]="n.key"
              [attr.data-colour]="n.colour"
              [attr.data-long]="n.long ? '' : null"
              [attr.data-quiet]="n.quiet ? '' : null"
            >
              @for (l of n.lines; track l.to) {
                <svg:path class="bx-rv-return-edge" fill="none" [attr.d]="l.d" />
              }
              <svg:g
                bxDependencyLines
                [stops]="false"
                [lines]="n.lines"
                [lineFrom]="words().lineFrom"
                [lineTo]="words().lineTo"
                (lineSelect)="lineSelect.emit($event)"
              />
              <svg:circle class="bx-rv-return-start" r="4.5" [attr.cx]="n.start[0]" [attr.cy]="n.start[1]" />
              @for (p of n.nodes; track $index) {
                <svg:circle class="bx-rv-return-node" r="3" [attr.cx]="p[0]" [attr.cy]="p[1]" />
              }
            </svg:g>
          }
        </svg>
        @if (returnPaths().length) {
          <!-- F-098: each line is a button, as a dependency line is; B-105-T02: no keyboard stop, its cards say it. -->
          <svg class="bx-rv-lines bx-rv-returns">
            @for (l of returnPaths(); track l.key) {
              <svg:g class="bx-rv-return" role="button" tabindex="-1" [attr.aria-label]="returnName(l)" [attr.aria-pressed]="lineSelected.has(lineId(l))" (keydown.space)="$event.preventDefault()" [attr.data-line]="lineId(l)" [attr.data-lit]="backLit(l) ? '' : null" [attr.data-quiet]="backQuiet(l) ? '' : null" [attr.data-kind]="l.kind" [attr.data-from]="l.from" [attr.data-to]="l.to">
                <svg:path class="bx-rv-return-edge" [attr.d]="l.d" />
                <svg:path class="bx-rv-return-line" [attr.d]="l.d" />
                <svg:path class="bx-rv-return-hit" [attr.d]="l.d" />
              </svg:g>
            }
            @for (l of returnPaths(); track l.key) {
              <svg:g class="bx-rv-return-ends" aria-hidden="true" [attr.data-quiet]="backQuiet(l) ? '' : null" [attr.data-kind]="l.kind">
                <svg:polygon [attr.points]="l.head" />
                <svg:circle class="bx-rv-return-start" r="4.5" [attr.cx]="l.start[0]" [attr.cy]="l.start[1]" />
                @for (n of l.nodes; track $index) {
                  <svg:circle class="bx-rv-return-node" r="3" [attr.cx]="n[0]" [attr.cy]="n[1]" />
                }
              </svg:g>
            }
          </svg>
        }
        @if (signs().length) {
          <!-- F-033-T63: over every line, so none runs through a sign. -->
          <svg class="bx-rv-lines" bxRiverSigns [signs]="signs()"></svg>
        }
        <!-- B-105-T02: what a card's button is described by. -->
        @for (c of cardWords(); track c.id) {
          <p hidden [attr.id]="c.id">{{ c.text }}</p>
        }
        @if (tipRows().length) {
          <!-- B-106-T03: a line's name says its reason to a screen reader. -->
          <div class="bx-rv-tip" popover="manual" aria-hidden="true" #tip>
            @for (why of tipRows(); track why) {
              <span>{{ why }}</span>
            }
          </div>
        }
      </div>
      </div>
    </ng-template>
    <ng-template #project let-t>
      @if (t.mark) {
        <span aria-hidden="true">{{ t.mark }}</span>&ngsp;
      }
      @if (t.project) {
        <span class="bx-sr-only">{{ t.project }}</span>&ngsp;
      }
    </ng-template>
    <ng-template #train let-t>
      <div class="bx-rv-train" role="group" [attr.data-train-id]="t.id" [attr.aria-label]="t.label">
        <p class="bx-rv-train-head">
          <!-- B-055-T01: the head is one button, named by the label and the checks; it emits trainOpen.
               F-033-T32: as NERV's mock, the name in plain bold; the checks are said, not drawn. -->
          <button
            type="button"
            class="bx-rv-train-open"
            [attr.title]="t.project ? t.project + ' · ' + t.label : null"
            (click)="trainOpen.emit(t)"
          >
            <ng-container *ngTemplateOutlet="project; context: { $implicit: t }" /><span class="bx-rv-train-label">{{ t.label }}</span
            ><span class="bx-sr-only"> {{ checkWord(t.state) }}</span>
          </button>&ngsp;
          @if (t.reruns !== undefined) {
            <span class="bx-rv-train-sep" aria-hidden="true">·</span>&ngsp;
            <span class="bx-rv-train-reruns">{{ rerunText(t.reruns) }}</span>&ngsp;
          }
          @if (t.started || t.expectedMerge) {
            <span class="bx-rv-train-sep" aria-hidden="true">·</span>&ngsp;
            <span class="bx-rv-train-eta">{{ etaText(t) }}</span>
          }
        </p>
        @if (t.prs.length && trainMeter()) {
          <!-- Owner 2026-12-11: a train's progress bar, its PRs merged out of its PRs; the words are in the zone head. -->
          <bx-meter class="bx-rv-train-progress" [label]="mergedText(t)" [value]="mergedCount(t)" [max]="t.prs.length" tone="ok" />
        }
        @if (t.jobs?.length && trainMeter()) {
          <!-- F-033-T40: beside the merged meter, not instead: merged PRs and CI jobs answer different questions. -->
          <bx-meter class="bx-rv-train-jobs" [label]="jobsText(t)" [segments]="jobSegments(t)" />
        }
        <ng-container *ngTemplateOutlet="prList; context: { $implicit: t }" />
        @if (t.jobs?.length) {
          <!-- F-033-T17: each CI job by name with its state in words; a failed job links to its run. -->
          <ul class="bx-rv-jobs">
            @for (job of t.jobs; track $index) {
              <li class="bx-rv-job" [attr.data-state]="job.state">
                @if (job.state === 'failed' && job.href) {
                  <a [href]="job.href">{{ job.name }}</a>&ngsp;
                } @else {
                  <span>{{ job.name }}</span>&ngsp;
                }
                <span class="bx-rv-job-word">{{ jobWord(job.state) }}</span>
                @if (job.detail) {
                  &ngsp;<span class="bx-rv-job-detail">{{ job.detail }}</span>
                }
              </li>
            }
          </ul>
        }
      </div>
    </ng-template>
    <ng-template #prList let-t>
      <ul class="bx-rv-prs">
        @for (pr of t.prs; track $index) {
          <li class="bx-rv-pr" [attr.data-state]="pr.state" [attr.title]="prTitle(pr)">
            <!-- F-033-T36: the state icon first, each state its own shape (a failed PR never by colour alone). -->
            <bx-icon class="bx-rv-pr-state" [name]="prIcon(pr.state)" />&ngsp;
            @if (pr.projectMark) {
              <span class="bx-rv-pr-mark" aria-hidden="true">{{ pr.projectMark }}</span>&ngsp;
            }
            @if (pr.projectLabel) {
              <span class="bx-rv-pr-project">{{ pr.projectLabel }}</span>&ngsp;
            }
            @if (pr.href) {
              <a [href]="pr.href" target="_blank" rel="noopener"
                >{{ pr.label }}<span class="bx-sr-only"> {{ words().newTab }}</span></a
              >&ngsp;
            } @else {
              <span>{{ pr.label }}</span>&ngsp;
            }
            @if (pr.title) {
              <span class="bx-rv-pr-title">{{ pr.title }}</span>&ngsp;
            }
            <span class="bx-rv-pr-sep" aria-hidden="true">·</span>&ngsp;<span class="bx-rv-pr-word">{{
              prWord(pr)
            }}</span>
          </li>
        }
      </ul>
    </ng-template>
    <ng-template #band let-b>
      @if (b.lands && b.zone === 'running' && inFlight().length) {
        <p class="bx-rv-lands" [attr.data-lands-for]="b.id" [attr.title]="b.lands">
          <span class="bx-rv-lands-arrow" aria-hidden="true">↑</span>&ngsp;<span>{{ b.lands }}</span>
        </p>
      }
      <bx-batch-band
        [attr.data-batch-id]="b.id"
        [attr.data-link]="linkOf(b.id)"
        [batch]="b"
        [describedBy]="wordsId(b.id)"
        [statusLabels]="words().status"
        [doneLabel]="words().done"
        [hoursLeftLabel]="words().hoursLeft"
        [labels]="bandWords()"
        [showQueue]="false"
        [returns]="bandReturns().get(b.id) ?? []"
        [queued]="b.zone === 'queued'"
        [quiet]="quietOf(b)?.card ?? ''"
        [stacked]="isStacked(b.id)"
        [stackedNote]="stackedNote()"
        [stackable]="true"
        (stackToggle)="stackToggle.emit($event)"
        [attr.data-changed]="changeOf(b.id) !== undefined ? '' : null"
        [attr.data-whatif]="isAdded(b.id) ? '' : null"
        (open)="choose(b)"
        (stepOpen)="stepOpen.emit($event)"
        (noteLinkOpen)="noteLinkOpen.emit(b)"
      />
      <ng-container *ngTemplateOutlet="change; context: { $implicit: b.id }" />
    </ng-template>
    <ng-template #chip let-s let-pooled="pooled" let-flow="flow">
      <button
        type="button"
        class="bx-rv-chip"
        draggable="true"
        [attr.data-pool-step]="pooled ? s.id : null"
        [attr.data-owner]="s.owner ? '' : null"
        [attr.aria-describedby]="pooled ? wordsId(s.id) : null"
        [attr.title]="chipTitle(s)"
        (click)="stepOpen.emit(s.id)"
        (dragstart)="dragStart($event, s.id)"
        (contextmenu)="menuAt($event, s.id)"
        (keydown)="menuKey($event, s.id)"
      >
        @if (s.projectMark) {
          <span aria-hidden="true">{{ s.projectMark }}</span>&ngsp;
        }
        @if (s.areaStyle) {
          <span
            class="bx-rv-chip-area"
            aria-hidden="true"
            [style.--bx-rv-area]="areaToken(s.areaStyle)"
          ></span>
        }
        @let prefix = s.projectMark ? prefixOf(s.id) : '';
        <span class="bx-rv-chip-id"
          >@if (prefix) {<span class="bx-rv-chip-prefix">{{ prefix }}</span>}{{ s.id.slice(prefix.length) }}</span
        >&ngsp;
        <span class="bx-rv-chip-title" [class.bx-sr-only]="flow">{{ s.title }}</span>
        @if (s.meta) {
          &ngsp;<span class="bx-rv-chip-meta">{{ s.meta }}</span>
        }
        @if (s.level) {
          &ngsp;<bx-level-bars class="bx-rv-chip-meta" [level]="s.level" />
        }
        @if (ownerMark(s); as mark) {
          &ngsp;<span class="bx-rv-chip-owner" aria-hidden="true">{{ mark.face }}</span>
          <span class="bx-sr-only">{{ mark.words }}</span>
        }
      </button>
      @if (pooled) {
        <ng-container *ngTemplateOutlet="change; context: { $implicit: s.id }" />
      }
    </ng-template>
    <ng-template #change let-id>
      @if (changeOf(id); as moved) {
        <bx-badge class="bx-rv-change" tone="warn" [attr.data-change-for]="id">{{ moved }}</bx-badge>
      }
    </ng-template>
  `,
  // B-060-T01: two sheets in order (layout and lanes; past rows, trains, PRs and jobs), each under the 8 kB budget.
  styles: [
    `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-rv-tools {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      block-size: 0;
      font-size: var(--bx-font-size-sm);
      white-space: nowrap;
    }
    .bx-rv-nowbtn,
    .bx-rv-more {
      min-block-size: 24px;
      padding: 0 var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
    }
    .bx-rv-nowbtn {
      min-block-size: 36px;
      color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    /* F-033-T32: the train's name as plain bold text, as NERV's mock; still a 24 px target. */
    .bx-rv-train-open {
      display: inline-flex;
      align-items: center;
      min-block-size: 24px;
      padding: 0;
      border: none;
      background: none;
      color: var(--bx-text);
      font: inherit;
      cursor: pointer;
    }
    .bx-rv-train-open:hover .bx-rv-train-label {
      text-decoration: underline;
    }
    /* F-098: Chromium draws its own box around a clicked line too; the mark is for the keyboard. */
    [data-line]:focus:not(:focus-visible) {
      outline: none;
    }
    .bx-rv-train-open:focus-visible,
    .bx-rv-past-row:focus-visible,
    .bx-rv-nowbtn:focus-visible,
    .bx-rv-more:focus-visible,
    .bx-rv-chip:focus-visible,
    .bx-rv-whatif-btn:focus-visible,
    .bx-rv-scroll:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-rv-axisday,
    .bx-rv-dayline {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-axisday,
    .bx-rv-dayline {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding-block-start: var(--bx-space-1);
      border-block-start: var(--bx-line-width) dashed var(--bx-border);
      white-space: nowrap;
    }
    .bx-rv-prs {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
      min-inline-size: 0;
    }
    .bx-rv-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      max-inline-size: 100%;
      min-block-size: 24px;
      padding: 0 var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      white-space: nowrap;
      cursor: grab;
    }
    .bx-rv-chip[data-owner] {
      border-color: var(--bx-series-violet);
    }
    .bx-rv-closing {
      display: flex;
      flex-wrap: wrap;
      align-items: start;
      gap: var(--bx-space-3);
    }
    .bx-rv-chip:hover {
      border-color: var(--bx-accent);
    }
    .bx-rv-chip-meta,
    .bx-rv-pr-word,
    .bx-rv-lane-word {
      color: var(--bx-text-muted);
    }
    .bx-rv-chip-area {
      flex: none;
      inline-size: 10px;
      block-size: 10px;
      border-radius: 2px;
      background: var(--bx-rv-area);
    }
    .bx-rv-whatif {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
      margin-block-end: var(--bx-space-2);
      padding: var(--bx-space-2);
      border: var(--bx-line-width) dashed var(--bx-accent);
      border-radius: var(--bx-radius);
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-whatif-summary {
      flex: 1 1 12em;
      min-inline-size: 0;
      overflow-wrap: anywhere;
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-whatif-btn {
      min-block-size: 36px;
      padding-inline: var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
      font: inherit;
      cursor: pointer;
    }
    .bx-rv-whatif-btn[aria-pressed='true'] {
      border-color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-split {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
      gap: var(--bx-space-3);
    }
    .bx-rv-side {
      min-inline-size: 0;
    }
    .bx-rv-side-label {
      margin: 0 0 var(--bx-space-1);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-change {
      margin-inline-start: var(--bx-space-1);
      overflow-wrap: anywhere;
    }
    /* B-106: on lines of its own left of the card's middle, where the line to the queue's next batch leaves. */
    bx-batch-band + .bx-rv-change {
      display: inline-block;
      max-inline-size: calc(50% - var(--bx-space-3));
    }
    bx-batch-band[data-changed] {
      outline: var(--bx-line-width) dashed var(--bx-warn);
      outline-offset: 2px;
    }
    bx-batch-band[data-whatif],
    .bx-rv-head[data-whatif] {
      outline: var(--bx-line-width) dashed var(--bx-accent);
      outline-offset: 2px;
    }
    .bx-rv-past-head {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      min-block-size: 24px;
      min-inline-size: 0;
      white-space: nowrap;
    }
    .bx-rv-past-head > .bx-rv-zone-label {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-rv-past-count {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-past-loose {
      margin: 0;
      padding-block-start: var(--bx-space-1);
      border-block-start: var(--bx-line-width) dashed var(--bx-border);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-past-row {
      box-sizing: border-box;
      margin: 0;
      inline-size: 100%;
      min-block-size: 32px;
      padding-inline: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      text-align: start;
      cursor: pointer;
    }
  `,
    `
    .bx-rv-past,
    .bx-rv-past-day,
    .bx-rv-train {
      display: grid;
      gap: var(--bx-space-1);
    }
    /*
     * B-096-T02: an open train's PRs and batches stand above its row, into the past: neither the row under the pointer
     * nor the now line moves. The frame says which row they belong to.
     */
    .bx-rv-past > :not(.bx-rv-past-row) {
      order: -1;
      margin-inline: var(--bx-space-2);
    }
    .bx-rv-past:has(> [aria-expanded='true']) {
      padding-block-start: var(--bx-space-2);
      /* Inside, where the area does not cut it. */
      box-shadow: inset 0 0 0 var(--bx-line-width) var(--bx-border);
      border-radius: var(--bx-radius);
    }
    .bx-rv-train-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1);
      margin: 0;
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-train-label {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-train-progress,
    .bx-rv-train-jobs {
      max-inline-size: 12rem;
    }
    .bx-rv-train-jobs {
      inline-size: 100%;
    }
    /* F-033-T27: the train as one compact box, as NERV's mock. */
    .bx-rv-train {
      padding: var(--bx-space-2) var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
    }
    .bx-rv-landing-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--bx-space-2);
      margin: 0;
    }
    .bx-rv-landing-count {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-prs {
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-pr {
      padding: 0 var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      white-space: nowrap;
    }
    .bx-rv-pr[data-state='passed'] {
      border-color: var(--bx-ok);
    }
    .bx-rv-pr[data-state='running'] {
      border-color: var(--bx-accent);
    }
    .bx-rv-pr[data-state='failed'] {
      border: calc(var(--bx-line-width) * 2) solid var(--bx-danger);
    }
    .bx-rv-pr[data-state='waiting'] {
      border-style: dashed;
    }
    .bx-rv-pr a {
      color: var(--bx-link, var(--bx-accent));
      font-weight: var(--bx-font-weight-bold);
      text-decoration: none;
    }
    .bx-rv-pr a:hover,
    .bx-rv-pr a:focus-visible {
      text-decoration: underline;
    }
    .bx-rv-pr-state {
      --bx-icon-size: 1em;
    }
    .bx-rv-pr[data-state='passed'] .bx-rv-pr-state {
      color: var(--bx-ok);
    }
    .bx-rv-pr[data-state='failed'] .bx-rv-pr-state {
      color: var(--bx-danger);
    }
    .bx-rv-pr,
    .bx-rv-job {
      max-inline-size: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-rv-pr-project,
    .bx-rv-train-sep,
    .bx-rv-train-reruns,
    .bx-rv-train-eta,
    .bx-rv-job-detail {
      color: var(--bx-text-muted);
    }
    .bx-rv-jobs {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-job {
      padding: 0 var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      white-space: nowrap;
    }
    .bx-rv-job[data-state='passed'] {
      border-color: var(--bx-ok);
    }
    .bx-rv-job[data-state='running'],
    .bx-rv-job[data-state='rerun'] {
      border-color: var(--bx-accent);
    }
    .bx-rv-job[data-state='failed'] {
      border: calc(var(--bx-line-width) * 2) solid var(--bx-danger);
    }
    .bx-rv-job[data-state='queued'],
    .bx-rv-job[data-state='cancelled'] {
      border-style: dashed;
    }
    .bx-rv-job a {
      color: var(--bx-link, var(--bx-accent));
    }
    .bx-rv-scroll {
      box-sizing: border-box;
      max-block-size: var(--bx-river-max-height);
      overflow: auto;
      /* B-096: the river keeps the place itself, in every browser. */
      overflow-anchor: none;
      overscroll-behavior: contain;
      cursor: grab;    }
    .bx-rv-scroll[data-panning] {
      cursor: grabbing;
      user-select: none;
    }
    /* F-033-T52: with less room the gaps shrink first, then the columns; past both leasts the river scrolls sideways. */
    .bx-rv {
      --bx-rv-gaps: max(var(--bx-rv-columns, 1) - 1, 1);
      --bx-rv-column-min: var(--bx-river-column-min);
      --bx-rv-gap-fit: var(--bx-river-gap-min);
      --bx-rv-gap-least: var(--bx-rv-gap-fit);
      --bx-rv-gap-wish: var(--bx-rv-gap-least);
      /* B-106: as wide as the lines want it, while the columns leave the room; it never makes the river scroll. */
      --bx-rv-gap-min: max(
        var(--bx-rv-gap-least),
        min(
          var(--bx-rv-gap-wish),
          calc((100% - var(--bx-rv-columns, 1) * var(--bx-rv-column-min)) / var(--bx-rv-gaps))
        )
      );
      --bx-rv-gap: clamp(
        var(--bx-rv-gap-min),
        calc((100% - var(--bx-rv-columns, 1) * var(--bx-river-column)) / var(--bx-rv-gaps)),
        var(--bx-river-gap)
      );
      --bx-rv-column: clamp(
        var(--bx-rv-column-min),
        calc((100% - (var(--bx-rv-columns, 1) - 1) * var(--bx-rv-gap)) / var(--bx-rv-columns, 1)),
        var(--bx-river-column)
      );
      position: relative;
      display: grid;
      /* No zone wider than the river: a long word is cut, not the columns moved. */
      grid-template-columns: minmax(0, 1fr);
      gap: var(--bx-space-3);
      min-inline-size: calc(
        var(--bx-rv-rail, 0px) + var(--bx-rv-columns, 1) * var(--bx-rv-column-min) +
          (var(--bx-rv-columns, 1) - 1) * var(--bx-rv-gap-least)
      );
    }
    .bx-rv[data-returns] {
      --bx-rv-gap-fit: max(var(--bx-river-gap-min), var(--bx-river-gap-return));
    }
    .bx-rv[data-needs='some'] {
      --bx-rv-gap-wish: max(var(--bx-rv-gap-least), var(--bx-river-gap-return));
    }
    .bx-rv[data-needs='all'] {
      --bx-rv-gap-wish: max(var(--bx-rv-gap-least), var(--bx-river-gap-needs));
      /* Four queues beside a panel at 1440 px: 2 px of each card give the gaps a second track. */
      --bx-rv-column-min: calc(var(--bx-river-column-min) - 0.125rem);
    }
    .bx-rv[data-rail] {
      --bx-rv-rail: 3.5rem;
    }
    /* F-033-T51: on a phone the board's cards and the batches take the whole width. */
    .bx-rv[data-phone-board] {
      --bx-river-column: 100%;
    }
    .bx-rv-rail {
      position: absolute;
      inset-inline-end: calc(100% + var(--bx-space-2));
      inset-block-start: var(--bx-space-2);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      white-space: nowrap;
    }
    .bx-rv-cols {
      position: relative;
      margin-inline-start: var(--bx-rv-rail, 0);
      display: grid;
      grid-template-columns: repeat(var(--bx-rv-columns, 1), var(--bx-rv-column));
      column-gap: var(--bx-rv-gap);
      row-gap: var(--bx-river-gap);
    }
    /* F-033-T66: rows are close, as another queue's card is between most; two of one queue keep the river's gap. */
    .bx-rv-cols[data-follows] {
      margin-block-start: calc(var(--bx-river-gap) - var(--bx-space-2));
    }
    .bx-rv-axisday[data-follows] {
      padding-block: var(--bx-space-2);
    }
    .bx-rv-head,
    .bx-rv-zone-label {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-head {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      min-inline-size: 0;
      padding-block-end: var(--bx-space-1);
      border-block-end: var(--bx-line-width) solid transparent;
      white-space: nowrap;
    }
    .bx-rv-head .bx-rv-more {
      flex: none;
      margin-inline-start: auto;
    }
    /* F-033-T44: as the approved drawing, the runner stands at the right end, right before the ⋯. */
    .bx-rv-head-meta {
      max-inline-size: 100%;
      margin-inline-start: auto;
    }
    .bx-rv-head .bx-rv-head-meta ~ .bx-rv-more {
      margin-inline-start: 0;
    }
    /* F-033-T44: the status is a second line of the head. It stands in the room already under the head, so a head
       with a status is as tall as one without and no card moves; the ⋯ keeps its own place on the first line. */
    .bx-rv-head:has(.bx-rv-status) {
      position: relative;
      display: grid;
      grid-template-columns: fit-content(60%) fit-content(40%) minmax(0, 1fr) auto;
      row-gap: 0;
    }
    .bx-rv-head:has(.bx-rv-status) > .bx-rv-head-name {
      max-inline-size: none;
    }
    .bx-rv-head:has(.bx-rv-status) > .bx-rv-head-meta {
      grid-column: 3;
    }
    .bx-rv-head:has(.bx-rv-status) > .bx-rv-more {
      grid-column: 4;
    }
    .bx-rv-status {
      position: relative;
      grid-column: 1 / 4;
      justify-self: start;
      max-inline-size: 100%;
      margin-block: -6px -18px;
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      min-inline-size: 0;
      block-size: 24px;
      padding: 0;
      border: 0;
      background: none;
      color: var(--bx-text-muted);
      font: inherit;
      font-size: var(--bx-font-size-xs);
      font-weight: normal;
      cursor: pointer;
    }
    /* The ring goes round the words, not round the 24 px target, which reaches into the line above. */
    .bx-rv-status:focus-visible::after {
      content: '';
      position: absolute;
      inset: 5px -2px 4px 0;
      outline: var(--bx-focus-width) solid var(--bx-focus);
    }
    .bx-rv-status:focus-visible {
      outline: none;
    }
    /* A later queue's dashed line goes under its status, in the same room. */
    .bx-rv-head[data-later]:has(.bx-rv-status) {
      border-block-end: var(--bx-line-width) solid transparent;
    }
    .bx-rv-head[data-later]:has(.bx-rv-status)::after {
      content: '';
      position: absolute;
      inset: auto 0 -10px;
      border-block-end: var(--bx-line-width) dashed var(--bx-text-muted);
    }
    /* A phone has no head: the status takes its own room. */
    .bx-rv-head-phone .bx-rv-status {
      margin-block: -6px -8px;
    }
    .bx-rv-head-phone {
      margin-block-end: calc(-1 * var(--bx-space-2));
    }
    .bx-rv-status > span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-rv-status:hover > span {
      text-decoration: underline;
    }
    .bx-rv-status[data-tone='ok'] bx-icon {
      color: var(--bx-ok);
    }
    .bx-rv-status[data-tone='waiting'] bx-icon {
      color: var(--bx-warn);
    }
    .bx-rv-status[data-tone='stuck'] bx-icon {
      color: var(--bx-danger);
    }
    .bx-rv-status[data-tone='owner'] bx-icon {
      color: var(--bx-series-violet);
    }
    .bx-rv-status-pop {
      inset-block-start: calc(100% + 14px);
      inline-size: max-content;
      max-inline-size: min(20rem, 100vw - 2 * var(--bx-space-4));
      color: var(--bx-text);
      font-weight: normal;
      white-space: normal;
    }
    .bx-rv-status-pop > p {
      margin: 0;
    }
    .bx-rv-status-pop > .bx-rv-status-who {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-head[data-later] {
      border-block-end: var(--bx-line-width) dashed var(--bx-text-muted);
    }
    .bx-rv-head-name,
    .bx-rv-head-start,
    .bx-rv-head-meta,
    .bx-rv-past-row,
    .bx-rv-start,
    .bx-rv-lands,
    .bx-rv-chip-title {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* F-033-T58: beside its project's mark an ID does not say the project again; the name and a copy keep it. */
    .bx-rv-chip-prefix {
      font-size: 0;
    }
    .bx-rv-head-name {
      flex: none;
      max-inline-size: 60%;
    }
    .bx-rv-head-start,
    .bx-rv-head-meta {
      font-weight: normal;
    }
    .bx-rv-start {
      margin: 0;
      padding-block-start: var(--bx-space-1);
      border-block-start: var(--bx-line-width) dashed var(--bx-text-muted);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    /* F-033-T31: as NERV's mock, a small muted line at the column's end under the queue head. */
    .bx-rv-lands {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
      text-align: end;
    }
    .bx-rv-half {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--bx-space-3);
    }
    .bx-rv-zone {
      display: grid;
      gap: var(--bx-space-2);
      padding-block-start: var(--bx-space-2);
      border-block-start: var(--bx-line-width) solid var(--bx-border);
    }
    /* Above the dependency lines and the now line, which the board's arrows cross. */
    .bx-rv-landing-slot {
      position: relative;
      z-index: 1;
      min-inline-size: 0;
    }
    .bx-rv-landing-slot:empty,
    .bx-rv-landing-slot[data-blank] {
      display: none;
    }
    .bx-rv-col {
      display: grid;
      align-content: start;
      gap: var(--bx-space-2);
    }
    .bx-rv-now {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      color: var(--bx-accent);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-now::after {
      content: '';
      flex: 1;
      border-block-start: calc(var(--bx-line-width) * 2) solid var(--bx-accent);
    }
    .bx-rv-next {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-next::after {
      content: '';
      flex: 1;
      border-block-start: calc(var(--bx-line-width) * 2) dashed var(--bx-border);
    }
    .bx-rv-lane {
      margin: 0;
      padding-inline-start: var(--bx-space-2);
      border-inline-start: calc(var(--bx-line-width) * 2) dashed var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-lane[data-planned='false'] {
      border-inline-start-style: dotted;
    }
    bx-batch-band[data-link='selected'] {
      outline: calc(var(--bx-line-width) * 2) solid var(--bx-accent);
      outline-offset: 2px;
      border-radius: var(--bx-radius);
    }
    bx-batch-band[data-link='needs'],
    bx-batch-band[data-link='waits'] {
      outline: var(--bx-line-width) solid var(--bx-text-muted);
      outline-offset: 2px;
      border-radius: var(--bx-radius);
    }
    bx-batch-band[data-link='waits'] {
      outline-style: dashed;
    }
    /* F-033-T16: as wide as their words, the box a line never crosses */
    .bx-rv-zone-label,
    .bx-rv-dayline,
    .bx-rv-train-head,
    .bx-rv-lane {
      inline-size: fit-content;
    }
  `,
    RIVER_LINE_STYLES,
  ],
})
export class BxRiver implements DoCheck {
  /** The queues, one column each, left to right; a batch's `queue` picks its column by name. */
  readonly queues = input.required<readonly (string | RiverQueue)[]>();
  /** F-033-T31: the bands drawn stacked (`bx-batch-band`'s stacked look): every band, or the batch ids listed. */
  readonly stacked = input<boolean | readonly string[]>(false);
  /** F-033-T45: every stacked band keeps its note line (`bx-batch-band`'s `stackedNote`). */
  readonly stackedNote = input(false);
  readonly batches = input.required<readonly RiverBatch[]>();
  /** The present, for example "now 16:40". */
  readonly nowLabel = input.required<string>();
  /** F-033-T20: the present on the time rail ("22:30"), beside the running bands. */
  readonly nowTime = input('');
  /**
   * F-033-T41: the words of a Next band ("Next"). Given, and with the bands timed, the running zone holds only the
   * running bands and every later band sits under this heading; empty, they follow the running bands in one flow.
   */
  readonly next = input('');
  readonly lanes = input<readonly RiverLane[]>([]);
  readonly blockers = input<readonly RiverBlocker[]>([]);
  /** The work in no batch yet (F-033-T08), in order, drawn under the queues as a flow. */
  readonly pool = input<readonly RiverPoolGroup[]>([]);
  readonly milestones = input<readonly RiverMilestone[]>([]);
  /** F-033-T22: the pool as the mock's flow rows, or the grouped list (the default); its switch emits the change. */
  readonly poolView = model<RiverPoolView>('list');
  /** F-033-T22: at most this many chips in a flow row before a "+ N more" chip; 0 shows them all. */
  readonly poolRowLimit = input(0);
  /** Parked work: one folded Parked (N) group after Blocked; a row emits `stepOpen`. */
  readonly parked = input<readonly RiverBlocker[]>([]);
  /** Merge trains (F-033-T07), oldest first: the landed ones group the past, the others fill the Landing zone. */
  readonly trains = input<readonly RiverTrain[]>([]);
  /** F-033-T27: a landing train's meter of PRs merged under its head; off, the zone head's words alone say it. */
  readonly trainMeter = input(true);
  /** What a what-if moved (F-033-T12): a change label in the warning tone, with the words, on each. */
  readonly changes = input<readonly RiverChange[]>([]);
  /** The what-if being previewed: its summary line with Apply and Discard, and the A/B split with a baseline. */
  readonly whatIf = input<RiverWhatIf | null>(null);
  /** In place (the default) or the A/B split; the split needs `whatIf.baseline`. */
  readonly whatIfView = model<RiverWhatIfView>('inplace');
  readonly apply = output<void>();
  readonly discard = output<void>();
  protected readonly split = computed(
    () => this.whatIfView() === 'split' && !!this.whatIf()?.baseline,
  );
  private readonly changeTexts = computed(() => new Map(this.changes().map((c) => [c.id, c.text])));
  private readonly addedIds = computed(() => new Set(this.whatIf()?.added ?? []));
  protected changeOf(id: string): string | undefined {
    return this.changeTexts().get(id);
  }
  protected isAdded(id: string): boolean {
    return this.addedIds().has(id);
  }
  /** F-033-T56: the grouping of `pool`, chosen on its head: the host groups the steps. An older or unknown value is All. */
  readonly groupBy = model<RiverGroupBy>('day');
  /** B-054-T01: false leaves the Now button out; the host draws it with `nowAway` and `toNow()`. */
  readonly tools = input(true);
  readonly labels = input<Partial<RiverLabels>>({});
  /** The selected batch's id. */
  readonly selected = model<string | null>(null);

  readonly open = output<RiverBatch>();
  /** F-086-T01: the link of a batch's second line (`noteLink`), when it has no `href`. */
  readonly noteLinkOpen = output<RiverBatch>();
  /** B-055-T01: a train's head (landing) or past row (landed), with the train, as a band's click emits `open`. */
  readonly trainOpen = output<RiverTrain>();
  /** A Blocked row's id (F-033-T06). */
  readonly blockerOpen = output<string>();
  /** A pool chip's, a Parked row's (F-033-T08) or a stacked band's step card's step id (B-041). */
  readonly stepOpen = output<string>();
  /** A pool chip's menu: right-click, the context-menu key or Shift+F10 (the host's Assign to…). */
  readonly stepMenu = output<RiverStepMenu>();
  /** A folded group opened with no steps: the host may give them. */
  readonly groupExpand = output<string>();
  /**
   * F-033-T31 (owner 2026-12-14, "remove col stack, add button each card"): a band's Stack toggle, with the batch's id;
   * the host changes `stacked`.
   */
  readonly stackToggle = output<string>();
  /** F-033-T21: a ⋯ button on every queue head, which emits `queueMenu`. */
  readonly queueMenus = input(false);
  /** F-033-T21: a queue head's ⋯: the queue's name and the point to open the host's menu at. */
  readonly queueMenu = output<RiverStepMenu>();
  /** B-040: a dependency line clicked, or Enter or Space on it: its two ends. */
  readonly lineSelect = output<{ from: string; to: string }>();

  /** The zones above the now line, and those under it. */
  protected readonly halves = [RIVER_ZONES.slice(0, 1), RIVER_ZONES.slice(1)];
  protected readonly panelId = `bx-river-queues-${rivers++}`;
  protected readonly tabList = viewChild<BxTabs>('queueTabs');
  protected readonly group = computed<RiverGroupBy>(() =>
    RIVER_GROUPS.some(([g]) => g === this.groupBy()) ? this.groupBy() : 'all',
  );
  /** From Month out the pool folds each group to its label and count. */
  protected readonly far = computed(() => this.group() === 'month' || this.group() === 'all');
  protected readonly words = computed(() => ({ ...DEFAULT_LABELS, ...this.labels() }));
  /** F-074-T01: an owner chip's face and words: 🧑‍🔧 to do, 🤔 to decide, 🧑 for `true`; none for another step. */
  protected ownerMark(step: RiverPoolStep): { face: string; words: string } | null {
    const w = this.words();
    if (step.owner === 'do') return { face: OWNER_KIND_FACE.do, words: w.ownerDo };
    if (step.owner === 'decide') return { face: OWNER_KIND_FACE.decide, words: w.ownerDecide };
    return step.owner ? { face: '🧑', words: w.owner } : null;
  }
  private readonly queueItems = computed(() =>
    this.queues().map((q): RiverQueue => (typeof q === 'string' ? { name: q } : q)),
  );
  protected readonly toneIcon: Readonly<Record<string, IconName>> = QUEUE_TONE_ICON;
  protected queueOf(queue: string): RiverQueue | undefined {
    return this.queueItems().find((q) => q.name === queue);
  }
  /** F-033-T64: a quiet queue starts nothing, so it says no time. */
  protected startOf(queue: string): string | undefined {
    const q = this.queueOf(queue);
    return q?.quiet ? undefined : q?.start;
  }
  /** F-033-T63: why a batch is held: it waits in a quiet queue. */
  protected quietOf(batch: RiverBatch | undefined): RiverQueueQuiet | undefined {
    return batch && batch.zone !== 'past' && batch.status === 'waiting'
      ? this.queueOf(batch.queue)?.quiet
      : undefined;
  }
  protected metaOf(queue: string): string | undefined {
    return this.queueOf(queue)?.meta;
  }
  /** F-033-T44: all a head may cut, in its tooltip. */
  protected headTitle(queue: string): string {
    const q = this.queueOf(queue);
    return [queue, q?.quiet?.text, this.startOf(queue), q?.meta, q?.status?.text, q?.status?.detail]
      .filter((part) => part)
      .join(' · ');
  }
  protected moreAt(event: MouseEvent, queue: string): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.queueMenu.emit({ id: queue, x: box.left, y: box.bottom });
  }
  /** The row where a later queue's first band (not past) sits, where its start line goes. */
  protected readonly startRow = computed(() => {
    const out = new Map<string, string>();
    const rows = (['running', 'queued', 'future'] as const).flatMap((z) => this.rows()[z]);
    for (const q of this.queueItems()) {
      if (!this.startOf(q.name)) continue;
      const row = rows.find((r) => r.batches.some((b) => b.queue === q.name));
      if (row) out.set(q.name, row.key);
    }
    return out;
  });
  /** F-033-T20: a time rail once any band (not past) has a start. */
  protected readonly rail = computed(() =>
    this.batches().some((b) => b.zone !== 'past' && b.start !== undefined),
  );
  /** F-033-T20: every queued and future band has a start: they sit at their times, after the running bands. */
  protected readonly timed = computed(() => {
    const later = [...this.byZone().queued, ...this.byZone().future];
    return later.length > 0 && later.every((b) => b.start !== undefined);
  });
  /** F-033-T41: the timed bands after the running ones sit in their own Next band. */
  protected readonly nextBand = computed(() => this.timed() && this.next() !== '');
  /**
   * F-033-T20: each zone's rows. Timed, the running zone holds the running bands at the now time, then one row per
   * start (rows with no band in the shown queues left out); else one row per zone, its earliest start on the rail.
   * With the rail, a day line goes before a row whose day differs from the one before.
   */
  protected readonly rows = computed((): Record<RiverZone, RiverRow[]> => {
    const z = this.byZone();
    const rail = this.rail();
    const now = rail ? this.nowTime() || undefined : undefined;
    const earliest = (bs: readonly RiverBatch[]) =>
      bs.filter((b) => b.start !== undefined).sort((a, b) => a.start! - b.start!)[0]?.time;
    const out: Record<RiverZone, RiverRow[]> = {
      past: z.past.length ? [{ key: 'past', batches: z.past }] : [],
      running: [{ key: 'running', time: now, batches: z.running }],
      queued: [],
      future: [],
    };
    if (this.timed()) {
      const shown = new Set(this.columns());
      const later = [...z.queued, ...z.future]
        .filter((b) => shown.has(b.queue))
        .sort((a, b) => a.start! - b.start!);
      const into = this.nextBand() ? out.queued : out.running;
      for (const b of later) {
        const last = into.at(-1);
        if (last?.key === `t${b.start}`) (last.batches as RiverBatch[]).push(b);
        else into.push({ key: `t${b.start}`, time: b.time, batches: [b] });
      }
      // B-061: the now time and the next row's start at the same time are one label on the rail. With running bands
      // their day must match too; with none the river knows no day for now, and a start at now's clock is now.
      const [first, next] = out.running;
      const nowDay = first!.batches.find((b) => b.day)?.day;
      const nextDay = next?.batches.find((b) => b.day)?.day;
      if (
        next &&
        first!.time !== undefined &&
        first!.time === next.time &&
        (!first!.batches.length || nowDay === nextDay)
      )
        out.running[0] = { ...first!, time: undefined };
    } else {
      for (const zone of ['queued', 'future'] as const)
        out[zone] = [{ key: zone, time: rail ? earliest(z[zone]) : undefined, batches: z[zone] }];
    }
    for (const zone of ['running', 'queued', 'future'] as const)
      out[zone] = out[zone].map((row, i, all) => {
        const above = new Set(all[i - 1]?.batches.map((b) => b.queue));
        return { ...row, follows: row.batches.some((b) => above.has(b.queue)) };
      });
    if (!rail) return out;
    let day: string | undefined;
    for (const zone of ['running', 'queued', 'future'] as const)
      out[zone] = out[zone].map((row) => {
        const d = row.batches.find((b) => b.day)?.day;
        const dayLine = d !== undefined && day !== undefined && d !== day ? d : undefined;
        day = d ?? day;
        return { ...row, dayLine };
      });
    return out;
  });
  /** F-033-T31, F-086-T01: the band words with the river's words for the Stack toggle and a new tab. */
  protected readonly bandWords = computed(() => ({
    stack: this.words().stack,
    newTab: this.words().newTab,
    ...this.words().band,
  }));
  protected isStacked(batch: string): boolean {
    const stacked = this.stacked();
    return stacked === true || (Array.isArray(stacked) && stacked.includes(batch));
  }
  protected checkWord(state: RiverCheckState): string {
    return this.words().checks[state] ?? state;
  }
  protected jobWord(state: RiverJobState): string {
    return riverJobWord(state, this.words().jobs);
  }
  protected rerunText(reruns: number): string {
    return `${reruns} ${reruns === 1 ? this.words().rerun : this.words().reruns}`;
  }
  protected readonly prIcon = riverPrIcon;
  protected prWord(pr: RiverPrCell): string {
    return riverPrWord(pr, this.words().checks, this.words().checksOf);
  }
  /**
   * F-033-T37: puts focus back on a train's head (a landing train's button, a landed train's row), as the host's
   * train panel closes.
   */
  focusTrain(id: string): void {
    this.host
      .querySelector<HTMLElement>(
        `[data-train-id="${CSS.escape(id)}"] :is(button.bx-rv-train-open, button.bx-rv-past-row)`,
      )
      ?.focus();
  }
  protected prTitle(pr: RiverPrCell): string | null {
    if (!pr.projectLabel && !pr.title) return null;
    return [pr.projectLabel, pr.label, pr.title, this.prWord(pr)]
      .filter((part) => part)
      .join(' · ');
  }
  protected mergedCount(t: RiverTrain): number {
    return t.prs.filter((p) => p.merged).length;
  }
  protected mergedText(t: RiverTrain): string {
    return this.words()
      .merged.replace('{merged}', String(this.mergedCount(t)))
      .replace('{total}', String(t.prs.length));
  }
  /** F-033-T40: one segment per CI job: passed ok, failed danger, running (or rerun) running, the rest neutral. */
  protected jobSegments(t: RiverTrain): MeterSegment[] {
    return (t.jobs ?? []).map((j) => ({
      state:
        j.state === 'passed'
          ? 'ok'
          : j.state === 'failed'
            ? 'danger'
            : j.state === 'running' || j.state === 'rerun'
              ? 'running'
              : 'neutral',
    }));
  }
  /** F-033-T40: "2/4 done · running: e2e" or "· failed: unit" (a failed job is named before a running one). */
  protected jobsText(t: RiverTrain): string {
    const jobs = t.jobs ?? [];
    const w = this.words();
    const done = w.jobsDone
      .replace('{done}', String(jobs.filter((j) => j.state === 'passed').length))
      .replace('{total}', String(jobs.length));
    const failed = jobs.find((j) => j.state === 'failed');
    const running = jobs.find((j) => j.state === 'running' || j.state === 'rerun');
    const tail = failed
      ? w.jobsFailed.replace('{job}', failed.name)
      : running
        ? w.jobsRunning.replace('{job}', running.name)
        : null;
    return tail ? `${done} · ${tail}` : done;
  }
  private readonly inFlight = computed(() => this.trains().filter((t) => !t.landed));
  /** The trains in flight that no lander of a landing board has. */
  protected readonly landing = computed(() =>
    this.inFlight().filter((t) => !this.boardTrains().has(t.id)),
  );
  /** F-033-T27: the zone head's right end, "train #1478 · 1 of 3 merged" for each landing train (F-033-T32). */
  protected readonly landingText = computed(() =>
    this.landing()
      .map((t) => {
        const name = t.zoneLabel ?? t.label.charAt(0).toLocaleLowerCase() + t.label.slice(1);
        return t.prs.length ? `${name} · ${this.mergedText(t)}` : name;
      })
      .join(' · '),
  );
  /** F-033-T27: "started 22:10 · about 22:40". */
  protected etaText(t: RiverTrain): string {
    const started = t.started ? `${this.words().started} ${t.started}` : null;
    return [started, t.expectedMerge].filter(Boolean).join(' · ');
  }
  /** F-033-T19: the landed trains opened by a click on their row. */
  private readonly pastOpen = signal<ReadonlySet<string>>(new Set());
  protected togglePast(t: RiverTrain): void {
    const next = new Set(this.pastOpen());
    if (!next.delete(t.id)) next.add(t.id);
    this.pastOpen.set(next);
  }
  /** F-033-T19: a landed train's row: "Train #1471 · landed 19:40 · 2 PRs · checks passed". */
  protected pastText(t: RiverTrain): string {
    const w = this.words();
    const n = t.prs.length;
    const checks = w.trainChecks.replace('{state}', this.checkWord(t.state));
    return [t.label, n ? `${n} ${n === 1 ? w.pr : w.prs}` : '', checks].filter(Boolean).join(' · ');
  }
  protected pastTitle(t: RiverTrain): string | null {
    const prs = t.prs.map((pr) =>
      [pr.label, pr.title, this.checkWord(pr.state)].filter(Boolean).join(' '),
    );
    return [t.project, ...prs].filter(Boolean).join(' · ') || null;
  }
  protected readonly landed = computed(() => this.trains().filter((t) => t.landed));
  /** F-033-T28: the past batches with no landed train but a day, one group per day, in time order. */
  private readonly pastDays = computed(() => {
    const out = new Map<string, RiverBatch[]>();
    const loose = this.batches()
      .filter((b) => b.zone === 'past' && b.day !== undefined && !this.isCarried(b))
      .sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
    for (const b of loose) out.set(b.day!, [...(out.get(b.day!) ?? []), b]);
    return out;
  });
  private isCarried(b: RiverBatch): boolean {
    return b.train !== undefined && this.landed().some((t) => t.id === b.train);
  }
  /**
   * The landed trains in order, each with its past batches, a day line when its day differs from the one before, and
   * whether its row is open (F-033-T19). F-033-T28: each day's past batches with no train come before the first train
   * that landed after them (by `at` and `start`), else after the last train of their day, else last.
   */
  protected readonly pastGroups = computed(() => {
    const open = this.pastOpen();
    const trains = this.landed();
    // slots[i]: the day groups before train i; slots[trains.length]: after the last train.
    const slots = [...trains, null].map(() => [] as { day: string; batches: RiverBatch[] }[]);
    for (const [day, batches] of this.pastDays()) {
      const start = batches[0]!.start;
      let i = trains.findIndex((t) => t.at !== undefined && start !== undefined && t.at > start);
      if (i < 0) i = trains.map((t) => t.day).lastIndexOf(day) + 1 || trains.length;
      slots[i]!.push({ day, batches });
    }
    const dayGroup = (g: { day: string; batches: RiverBatch[] }) => ({
      key: `day:${g.day}`,
      day: g.day as string | undefined,
      train: null,
      batches: g.batches,
      open: false,
    });
    const groups = [
      ...trains.flatMap((train, i) => [
        ...slots[i]!.map(dayGroup),
        {
          key: train.id,
          day: train.day,
          train,
          batches: this.batches().filter((b) => b.zone === 'past' && b.train === train.id),
          open: open.has(train.id),
        },
      ]),
      ...slots[trains.length]!.map(dayGroup),
    ];
    let day: string | undefined;
    return groups.map((g) => {
      const dayLine = g.day !== undefined && g.day !== day;
      day = g.day ?? day;
      return { ...g, dayLine };
    });
  });
  protected readonly blockerItems = computed(() => this.blockers().map(blockerItem));
  protected readonly parkedItems = computed(() => this.parked().map(blockerItem));
  /**
   * F-033-T15: the open pool groups and milestones, by id, kept by the host (`[(openGroups)]`); null until the host
   * or a toggle gives them, when the groups without a `count` are open and the rest folded.
   */
  readonly openGroups = model<readonly string[] | null>(null);
  private readonly openIds = computed(
    () =>
      new Set(
        this.openGroups() ?? this.pool().flatMap((g) => (g.count === undefined ? [g.id] : [])),
      ),
  );
  /**
   * A fold's count and hours, "6 steps · 7 h" (the hours the sum of its chips' hours, else the group's `hours`);
   * `about` puts the word before the hours (the flow's fold, F-033-T22).
   */
  private foldCount(count: number, steps: readonly RiverPoolStep[], given = 0, about = false) {
    const hours = steps.reduce((sum, s) => sum + hoursOf(s.meta), 0) || given;
    const words = this.words();
    const h = `${about ? `${words.about} ` : ''}${Math.round(hours * 10) / 10} ${words.hours}`;
    return `${count} ${count === 1 ? words.step : words.steps}${hours ? ` · ${h}` : ''}`;
  }
  /**
   * Each pool group with its day line (when its day differs from the one before), whether its steps show, its fold's
   * words for the list and the flow, and its milestones.
   */
  protected readonly poolRows = computed((): RiverPoolRow[] => {
    let day: string | undefined;
    const open = this.openIds();
    const byId = new Map(this.poolSteps().map((s) => [s.id, s]));
    return this.pool().map((group) => {
      const dayLine = group.day !== undefined && group.day !== day;
      day = group.day ?? day;
      const steps = group.steps ?? [];
      const count = group.count ?? steps.length;
      const milestones = this.milestones()
        .filter((m) => m.group === group.id)
        .map((milestone) => {
          if (!milestone.steps?.length) return { milestone, open: false, name: '', chips: null };
          const chips = milestone.steps.flatMap((id) => byId.get(id) ?? []);
          const name = `${milestone.label} · ${this.foldCount(milestone.steps.length, chips)}`;
          return { milestone, open: open.has(milestone.id), name, chips };
        });
      return {
        group,
        dayLine,
        open: open.has(group.id),
        name: `${group.label} · ${this.foldCount(count, steps, group.hours)}`,
        summary: this.foldCount(count, steps, group.hours, true),
        milestones,
      };
    });
  });
  private readonly poolSteps = computed(() => this.pool().flatMap((g) => g.steps ?? []));
  protected readonly prefixOf = projectPrefix;
  protected chipTitle(s: RiverPoolStep): string {
    return [s.projectLabel, s.area, `${s.id} ${s.title}`, s.meta, s.level?.label]
      .filter(Boolean)
      .join(' · ');
  }
  protected areaToken(style: WorkGraphAreaStyle): string {
    return AREA_COLOR_TOKEN[style.colorSlot];
  }
  /** F-033-T15: folds or unfolds a pool group or a milestone (by id); the host keeps the open ones. */
  protected toggle(id: string): void {
    const next = new Set(this.openIds());
    const opening = !next.delete(id);
    if (opening) next.add(id);
    this.openGroups.set([...next]);
    const group = this.pool().find((g) => g.id === id);
    if (opening && group && !group.steps?.length) this.groupExpand.emit(group.id);
  }
  protected dragStart(event: DragEvent, id: string): void {
    if (!event.dataTransfer) return;
    event.dataTransfer.setData('text/plain', id);
    event.dataTransfer.effectAllowed = 'move';
  }
  protected menuAt(event: MouseEvent, id: string): void {
    event.preventDefault();
    this.stepMenu.emit({ id, x: event.clientX, y: event.clientY });
  }
  protected menuKey(event: KeyboardEvent, id: string): void {
    if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) return;
    event.preventDefault();
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.stepMenu.emit({ id, x: box.left, y: box.bottom });
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly width = signal(0);
  readonly narrow = computed(() => this.width() > 0 && this.width() < RIVER_PHONE_WIDTH);
  private readonly names = computed(() => this.queueItems().map((q) => q.name));
  protected readonly tab = linkedSignal(() => this.names()[0] ?? '');
  protected readonly tabs = computed(() =>
    this.queueItems().map(({ name, status }) => ({
      id: name,
      label: name,
      controls: this.panelId,
      ...(status ? { icon: QUEUE_TONE_ICON[status.tone], note: status.text } : {}),
    })),
  );
  protected readonly columns = computed(() => (this.narrow() ? [this.tab()] : this.names()));

  protected readonly byZone = computed(() => {
    const out: Record<RiverZone, RiverBatch[]> = { past: [], running: [], queued: [], future: [] };
    const landed = new Set(
      this.trains()
        .filter((t) => t.landed)
        .map((t) => t.id),
    );
    for (const b of this.batches()) {
      if (b.zone === 'past' && b.train !== undefined && landed.has(b.train)) continue;
      if (b.zone === 'past' && b.day !== undefined) continue;
      out[b.zone].push(b);
    }
    return out;
  });

  private readonly links = computed(() =>
    riverLinks(this.batches(), this.selected(), this.poolSteps()),
  );
  /**
   * F-033-T55: every dependency line, for a host with a switch; else only those of the card picked, focused or under
   * the pointer. B-105: the line between a queue's batches always shows.
   */
  readonly allLines = input(false);
  protected readonly pointed = signal<string | null>(null);
  private readonly focused = signal<string | null>(null);
  /** The card an event is on, null beside every card; undefined on a line, which keeps the card it is drawn for. */
  private cardAt(target: EventTarget | null): string | null | undefined {
    const at = target instanceof Element && this.host.contains(target) ? target : null;
    if (at?.closest('[data-line]')) return undefined;
    const card = at?.closest('[data-batch-id], [data-pool-step]');
    return card?.getAttribute('data-batch-id') ?? card?.getAttribute('data-pool-step') ?? null;
  }
  protected pointAt(event: PointerEvent): void {
    const id = event.pointerType === 'touch' ? null : this.cardAt(event.target);
    if (id !== undefined) this.pointed.set(id);
  }
  protected focusAt(target: EventTarget | null): void {
    const id = this.cardAt(target);
    if (id !== undefined) this.focused.set(id);
    const line = target instanceof Element ? target.closest('[data-line]') : null;
    this.lineFocused.set(line?.getAttribute('data-line') ?? '');
    // A press focuses a line too, but there the pointer has the tip.
    const byKey = target instanceof Element && target.matches(':focus-visible');
    this.keyLine = byKey ? line : null;
    this.keyCard = byKey && !line && id && this.isCard(target) ? target : null;
    this.cardFocused.set(this.keyCard ? id! : '');
    if (this.keyLine || this.keyCard) {
      // The latest input has the words, the place and the light: the pointer resting elsewhere gives way.
      this.lineAt.set('');
      this.pointed.set(null);
    }
    if (!this.lineAt()) this.tipAt.set(this.keyPlace());
  }
  /** B-106-T03: the line the keyboard is on, until Escape puts its words away. */
  private keyLine: Element | null = null;
  /** B-105-T02: the card's own button that the keyboard is on, until Escape puts the words of its lines away. */
  private keyCard: Element | null = null;
  private readonly cardFocused = signal('');
  /** Whether it is a pool step, or the first button of a band, and not another control in it. */
  private isCard(target: Element): boolean {
    const band = target.closest('[data-batch-id]');
    return band ? band.querySelector('button') === target : target.matches('[data-pool-step]');
  }
  /** Beside that card: under it, or under what of it is in view. */
  private cardPlace(button: Element): TipPlace {
    const card = (button.closest('[data-batch-id]') ?? button).getBoundingClientRect();
    const view = this.scrollArea()?.nativeElement.getBoundingClientRect();
    const end = Math.min(innerHeight, view?.bottom || innerHeight);
    const y = card.top < end ? Math.min(card.bottom, end) : card.bottom;
    return { x: card.left, y, top: card.top, under: button.getBoundingClientRect().bottom };
  }
  /** The middle of that line; else, of the line selected, the place in view that is nearest to its middle. */
  private keyPlace(): TipPlace | null {
    const selected = this.lineSelected.at().split('\n')[0];
    if (this.keyCard && !selected) return this.cardPlace(this.keyCard);
    const line =
      this.keyLine ??
      (selected ? this.host.querySelector(`[data-line="${CSS.escape(selected)}"]`) : null);
    const way = line?.querySelector<SVGPathElement>(
      '.bx-wg-edge, .bx-rv-return-line, [data-arrow]',
    );
    const at = way?.getScreenCTM?.();
    if (!way || !at) return null;
    if (!this.keyLine) {
      const all = way.getTotalLength();
      const view = this.scrollArea()?.nativeElement.getBoundingClientRect();
      for (const part of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9, 0.02, 0.98]) {
        const { x, y } = way.getPointAtLength(all * part).matrixTransform(at);
        if (y >= Math.max(0, view?.top ?? 0) && y <= Math.min(innerHeight, view?.bottom ?? y))
          return { x, y };
      }
    }
    const { x, y } = way.getPointAtLength(way.getTotalLength() / 2).matrixTransform(at);
    return { x, y };
  }
  /** B-106-T03: the page or the river scrolled: the pointer is on another place, the keyboard's line has moved. */
  private readonly moved = ({ target }: Event) => {
    // Another panel that scrolls by itself moves nothing here.
    if (!(target instanceof Node && (target.contains(this.host) || this.host.contains(target))))
      return;
    // In WebKit the river's drawing waits: the words go at once.
    if (this.waits) this.tip()?.nativeElement.hidePopover?.();
    if (this.lineAt()) this.offLines();
    else if (this.tipAt()) this.tipAt.set(this.keyPlace());
  };
  private readonly pressed = (event: PointerEvent) => {
    const inside = event.target instanceof Node && this.host.contains(event.target);
    if (!inside || event.pointerType === 'touch') this.offLines();
  };
  private readonly escaped = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    // F-098: a line a press selected has the focus too, and goes back to its own look.
    if (!this.keyLine) this.lineFocused.set('');
    this.keyLine = null;
    this.keyCard = null;
    this.cardFocused.set('');
    this.tipAt.set(null);
  };
  /** B-106: the lines under the pointer, one per row: where they share a way, all of them. */
  private readonly lineAt = signal('');
  private readonly lineFocused = signal('');
  /** Where two lines cross, the one on top. */
  protected overLines(event: PointerEvent): void {
    // A finger has no hover: a tap selects the line (F-098).
    if (event.pointerType === 'touch') return;
    if (!(event.target instanceof Element && event.target.closest('[data-line]'))) {
      this.offLines();
      return;
    }
    this.lineAt.set(this.linesAt(event.clientX, event.clientY));
    this.tipAt.set({ x: event.clientX, y: event.clientY });
  }
  /** The ids of the lines at a point that go one way there. */
  private linesAt(x: number, y: number): string {
    const lines = document
      .elementsFromPoint(x, y)
      .flatMap((e) => (this.host.contains(e) ? (e.closest('[data-line]') ?? []) : []))
      .map((l) => l.getAttribute('data-line')!);
    const whys = this.lineWhys();
    const way = whys.get(lines[0] ?? '')?.way;
    return [...new Set(lines.filter((l) => whys.get(l)?.way === way))].join('\n');
  }
  /** F-098: the line the reader selected: it keeps the look and the words a pointer gives it. */
  protected readonly lineSelected = lineSelection(this.host, (x, y) => this.linesAt(x, y));
  protected offLines(): void {
    if (!this.lineAt()) return;
    this.lineAt.set('');
    this.tipAt.set(this.keyPlace());
  }
  protected lineId(l: LineEnds): string {
    if (l.key === undefined) return `${l.from}->${l.to}`;
    // By what it is, not by its place in the list: a refresh may move it.
    const r = this.returns()[l.key];
    return `back ${r?.kind} ${r?.what} ${l.from}->${l.to}`;
  }
  /** F-098: a line that goes back, named as a dependency line is. */
  protected returnName(l: LineEnds): string {
    const r = this.returns()[l.key!];
    return this.lineName(
      r?.from.label ?? l.from,
      `${r?.to?.label ?? l.to}, ${r?.what}`,
      this.lineId(l),
    );
  }
  /** F-098: a line that is no dependency line, named as one; the landing board's arrows too. */
  lineName(from: string, to: string, id: string): string {
    return this.lineWords(from, to, this.lineWhys().get(id)?.reason);
  }
  private lineWords(from: string, to: string, reason?: string): string {
    const name = `${this.words().lineFrom} ${from} ${this.words().lineTo} ${to}`;
    return reason ? `${name}: ${reason}` : name;
  }
  /** B-106-T03: set by the `bx-landing-board` in the slot: its arrows, by the id each has as `data-line`. */
  readonly boardLines = signal<ReadonlyMap<string, LineWhy>>(new Map());
  /** B-106-T03: each line's reason, and the way it shares with others until they split. */
  private readonly lineWhys = computed(() => {
    const out = new Map<string, LineWhy>(this.boardLines());
    for (const l of [...this.paths(), ...this.needPaths().flatMap((n) => n.lines)])
      out.set(this.lineId(l), {
        way: l.from,
        reason: this.reasonOf(l),
        also: this.alsoWaits().get(this.lineId(l)),
      });
    for (const l of this.returnPaths()) {
      const r = this.returns()[l.key];
      out.set(this.lineId(l), { way: `back>${l.from}>${r?.what}`, reason: r?.reason });
    }
    return out;
  });
  /** B-106-T03: where the tip stands: at the pointer, or on the line that has the keyboard's focus. */
  protected readonly tipAt = signal<TipPlace | null>(null);
  protected readonly tipRows = computed(() => {
    if (!this.tipAt()) return [];
    const whys = this.lineWhys();
    const lines = this.lineAt() || this.lineFocused() || this.lineSelected.at();
    if (!lines) {
      const its = this.cardLines().get(this.cardFocused()) ?? [];
      return [...new Set(its.filter((l) => whys.has(l.id)).map((l) => l.words))];
    }
    const at = lines.split('\n').flatMap((id) => whys.get(id) ?? []);
    const none = this.words().noReason;
    return [...new Set(at.flatMap((w) => [w.reason?.trim() || none, w.also ?? []].flat()))];
  });
  /** B-106-T03: by line, the batches waited for too that have no line of their own, in words. */
  private readonly alsoWaits = computed(() => {
    const label = new Map(this.batches().map((b) => [b.id, b.label]));
    const names = new Map<string, string[]>();
    for (const { from, to, through } of this.plan().through) {
      const id = `${through}->${to}`;
      names.set(id, [...(names.get(id) ?? []), label.get(from) ?? from]);
    }
    return new Map(
      [...names].map(([id, batches]) => {
        const through = id.split('->')[0]!;
        const words = this.words()
          .alsoThrough.replace('{batch}', batches.join(', '))
          .replace('{through}', label.get(through) ?? through);
        return [id, words] as const;
      }),
    );
  });
  private readonly tip = viewChild<ElementRef<HTMLElement>>('tip');
  /** Beside the pointer, below it where there is room, inside the window. */
  private placeTip(): void {
    const at = this.tipAt();
    const tip = this.tip()?.nativeElement;
    if (!at || !tip) return;
    // Without the top layer (a test's page) it stands where it is.
    if (tip.showPopover && !tip.matches(':popover-open')) tip.showPopover();
    // The keyboard's line may be scrolled out of view: its words wait there.
    const view = this.scrollArea()?.nativeElement.getBoundingClientRect();
    const out =
      !!view && (at.y < Math.max(0, view.top) || at.y > Math.min(innerHeight, view.bottom));
    tip.style.visibility = out ? 'hidden' : '';
    const [w, h] = [tip.offsetWidth, tip.offsetHeight];
    const below = at.y + 16;
    const above = (at.top ?? at.y) - h - 8;
    // A card as high as the window: over its lower part, never over the button that has the focus.
    const over = above < 4 && at.under !== undefined ? at.under + 8 : Math.max(4, above);
    tip.style.left = `${Math.max(4, Math.min(at.x + 12, innerWidth - w - 4))}px`;
    tip.style.top = `${below + h > innerHeight - 4 ? over : below}px`;
  }
  /**
   * B-105-T02: by card, each line from or to it: where it goes and why, the same to see and to hear. From the plan,
   * not from what is drawn: a card's lines may be drawn only once it has the focus, too late to be read out.
   */
  private readonly cardLines = computed(() => {
    const { follows, needs, toPool } = this.plan();
    const labels = new Map(this.batches().map((b) => [b.id, b.label]));
    const name = (id: string) => labels.get(id) ?? id;
    const out = new Map<string, { readonly id: string; readonly words: string }[]>();
    const add = (l: LineEnds, words: string) => {
      for (const card of [l.from, l.to])
        out.set(card, [...(out.get(card) ?? []), { id: this.lineId(l), words }]);
    };
    for (const l of [...follows, ...needs, ...toPool]) {
      // B-120: an order line goes to the batch before.
      const [from, to] = l.kind === 'queue' ? [l.to, l.from] : [l.from, l.to];
      add(l, this.lineWords(name(from), name(to), this.saidAt(l)));
    }
    for (const [key, r] of this.returns().entries())
      if (r.to)
        add(
          { key, from: r.from.id, to: r.to.id },
          this.lineWords(r.from.label, `${r.to.label}, ${r.what}`, r.reason),
        );
    return out;
  });
  protected readonly cardWords = computed(() =>
    [...this.cardLines()].map(([card, lines], i) => ({
      card,
      id: `${this.panelId}-lines-${i}`,
      text: lines.map((l) => l.words).join('. '),
    })),
  );
  private readonly wordsIds = computed(() => new Map(this.cardWords().map((c) => [c.card, c.id])));
  protected wordsId(card: string): string | null {
    return this.wordsIds().get(card) ?? null;
  }
  /**
   * B-106: the lines looked at: those under the pointer, of the card under it, then the same for the focus, then the
   * picked card's. Null with none: no line steps back.
   */
  private readonly lookedAt = computed((): ((l: LineEnds) => boolean) | null => {
    const all: LineEnds[] = [
      ...this.paths(),
      ...this.needPaths().flatMap((n) => n.lines),
      ...this.returnPaths(),
    ];
    const lines = (keys: string) => {
      const set = new Set(keys.split('\n'));
      return (l: LineEnds) => set.has(this.lineId(l));
    };
    const card = (id: string | null) => (l: LineEnds) => l.from === id || l.to === id;
    for (const look of [
      this.lineAt(),
      card(this.pointed()),
      this.lineFocused(),
      this.lineSelected.at(),
      card(this.focused()),
      card(this.selected()),
    ]) {
      // An arrow of the landing board: every line of the river steps back.
      if (typeof look === 'string' && this.onBoard(look)) return () => false;
      const its = typeof look === 'string' ? lines(look) : look;
      if (all.some(its)) return its;
    }
    return null;
  });
  private onBoard(lines: string): boolean {
    return lines.split('\n').some((id) => this.boardLines().has(id));
  }
  /** A selected line stays lit while another is looked at. */
  private looked<T extends LineEnds>(
    l: T,
  ): T & { lit: boolean; quiet: boolean; selected: boolean } {
    const look = this.lookedAt();
    const selected = this.lineSelected.has(this.lineId(l));
    return { ...l, selected, lit: selected || !!look?.(l), quiet: !!look && !look(l) && !selected };
  }
  protected readonly shownPaths = computed(() => this.paths().map((l) => this.looked(l)));
  protected readonly shownNeeds = computed(() =>
    this.needPaths().map((n) => {
      const lines = n.lines.map((l) => this.looked(l));
      return { ...n, lines, quiet: lines.every((l) => l.quiet) };
    }),
  );
  protected backQuiet(l: LineEnds): boolean {
    return this.looked(l).quiet;
  }
  /** Only the line itself, not every line of a card: all are as thick else (F-033-T55). */
  protected backLit(l: LineEnds): boolean {
    const id = this.lineId(l);
    return this.lineLooked().split('\n').includes(id) || this.lineSelected.has(id);
  }
  /** B-106-T03: a line of the river is pointed at or has the focus: every arrow of the landing board steps back. */
  readonly arrowsQuiet = computed(() => {
    const at = this.lineLooked();
    return !!at && !this.onBoard(at) && !this.onBoard(this.lineSelected.at());
  });
  /** B-106-T03: for the landing board's arrows: whether this one is pointed at, or another line is. */
  arrowLook(id: string): 'lit' | 'quiet' | null {
    const at = this.lineLooked();
    if (!at) return null;
    return at.split('\n').includes(id) || this.lineSelected.has(id) ? 'lit' : 'quiet';
  }
  /** F-098: for the landing board's arrows. */
  arrowSelected(id: string): boolean {
    return this.lineSelected.has(id);
  }
  /** The line pointed at, the one with the focus, else the selected one. */
  private readonly lineLooked = computed(
    () => this.lineAt() || this.lineFocused() || this.lineSelected.at(),
  );
  /** B-106: a queue's colour, 1 to 4, and whether its dash is the longer one. */
  protected colourOf(queue: string): { readonly colour: number; readonly long: boolean } {
    const n = this.queueOf(queue)?.number ?? this.names().indexOf(queue) + 1;
    return { colour: ((n - 1) % 4) + 1, long: Math.floor((n - 1) / 4) % 2 === 1 };
  }

  /** Every line there may be, whatever is picked or looked at. */
  private readonly plan = computed(() => {
    const shown = new Set(this.batches().flatMap((b) => (b.zone === 'past' ? [] : [b.id])));
    const all = riverAllLinks(this.batches(), this.poolSteps());
    const follows = all.filter((l) => l.kind === 'queue');
    const between = all.filter((l) => l.kind === 'needs' && shown.has(l.from) && shown.has(l.to));
    const needs = impliedNeeds(between, follows) as RiverLink[];
    const steps = new Set(this.poolSteps().map((s) => s.id));
    return {
      follows,
      needs,
      toPool: all.filter((l) => steps.has(l.from) || steps.has(l.to)),
      through: throughNeeds(between, needs, follows),
    };
  });
  /**
   * B-105: the lines between a queue's batches; B-106: what each batch waits on, but for what those lines and other
   * needs say already; the lines to the pool's steps, only of the card picked, focused or pointed at. The selection's
   * are strong (F-033-T05).
   */
  private readonly drawn = computed(() => {
    const picked = this.selected();
    const looked = new Set([picked, this.focused(), this.pointed()]);
    // F-098: a selected line stays when the pointer leaves the card it was drawn for.
    const at = (l: RiverLink) =>
      looked.has(l.from) || looked.has(l.to) || this.lineSelected.has(this.lineId(l));
    const plan = this.plan();
    const toPool = plan.toPool
      .filter(at)
      .map((l): RiverLink => (l.from === picked ? { ...l, kind: 'waits' } : l));
    return {
      links: [...plan.follows, ...toPool],
      needs: plan.needs.filter((l) => this.allLines() || at(l)),
    };
  });
  /** F-033-T60: the steps in no batch that a line shown now starts or ends at. */
  protected readonly poolEnds = computed(
    () => new Set(this.drawn().links.flatMap((l) => (l.kind === 'queue' ? [] : [l.from, l.to]))),
  );
  protected readonly paths = signal<readonly DependencyLine[]>([]);
  protected readonly needPaths = signal<readonly NeedPath[]>([]);
  protected readonly signs = signal<readonly RiverSign[]>([]);
  /** B-106: the needs with no room for a line (`allLines`, or the picked card's), a row each: words on the card that waits. */
  private readonly needWords = signal('');
  /** B-106: the words where a line has no room; off for a host whose cards say what they wait on themselves. */
  readonly waitsWords = input(true);

  /** F-033-T55: work sent back, failed or skipped, and the batch that has it now; see `RiverReturn`. */
  readonly returns = input<readonly RiverReturn[]>([]);
  /** Set by the `bx-landing-board` in the slot: the column of each lander and train it draws, by id. */
  readonly boardColumns = signal<ReadonlyMap<string, number>>(new Map());
  private readonly returnPlan = computed(() => {
    const columns = this.columns();
    const batches = new Map(
      this.batches()
        .filter((b) => b.zone !== 'past' && columns.includes(b.queue))
        .map((b) => [b.id, columns.indexOf(b.queue)] as const),
    );
    const board = this.boardColumns();
    return this.narrow()
      ? { lines: this.returns().map(() => null), lanes: 0 }
      : planReturns(this.returns(), board, batches, columns.length, board.size > 0);
  });
  /** Whether a line goes back through the gaps: they are then wide enough for it. */
  protected readonly goesBack = computed(() => this.returnPlan().lines.some((l) => l));
  /** B-106: whether a batch waits on another: the gaps then have room for the line, with every line on for two. */
  protected readonly joins = computed(
    () => !this.narrow() && this.batches().some((b) => b.zone !== 'past' && b.dependsOn?.length),
  );
  /** The lanes the board keeps free above the now line. */
  readonly returnLanes = computed(() => this.returnPlan().lanes);
  /** The lines with no room left in their gap: words only. */
  private readonly unrouted = signal('');
  protected readonly returnPaths = signal<readonly ReturnPath[]>([]);
  private isDrawn(r: RiverReturn): boolean {
    const i = this.returns().indexOf(r);
    return !!this.returnPlan().lines[i] && !this.unrouted().split(' ').includes(String(i));
  }
  /** What goes back from a lander or a train, and whether its line says so too. */
  returnsFrom(id: string): { readonly of: RiverReturn; readonly drawn: boolean }[] {
    return this.returns()
      .filter((r) => r.kind === 'fix' && r.from.id === id)
      .map((of) => ({ of, drawn: this.isDrawn(of) }));
  }
  protected readonly bandReturns = computed(() => {
    const out = new Map<string, BatchBandReturn[]>();
    const { fixing, carriedFrom, carriedTo } = this.words();
    const add = (id: string, r: RiverReturn, words: string, batch: string, quiet: boolean) => {
      const [before = '', after = ''] = words.replace('{batch}', batch).split('{what}');
      const note = { kind: r.kind, before, after, what: r.what, title: before + r.what + after };
      out.set(id, [
        ...(out.get(id) ?? []),
        // B-121: a carried step without its mark, as drawn.
        { ...note, quiet, ...(r.mark && r.kind === 'fix' ? { mark: r.mark } : {}) },
      ]);
    };
    for (const r of this.returns()) {
      if (!r.to) continue;
      if (r.kind === 'fix') add(r.to.id, r, fixing, '', false);
      else {
        add(r.from.id, r, carriedTo, r.to.label, this.isDrawn(r));
        add(r.to.id, r, carriedFrom, r.from.label, false);
      }
    }
    // B-106: what a batch waits on, where its line has no room.
    const label = new Map(this.batches().map((b) => [b.id, b.label]));
    const waits = new Map<string, string[]>();
    for (const need of this.needWords().split('\n').filter(Boolean)) {
      const [from = '', to = ''] = need.split('\t');
      waits.set(to, [...(waits.get(to) ?? []), label.get(from) ?? from]);
    }
    for (const [id, names] of waits) {
      const [before = '', after = ''] = this.words().waitsOnBatch.split('{batch}');
      const what = names.join(', ');
      out.set(id, [
        ...(out.get(id) ?? []),
        { kind: 'waits', before, what, after, title: before + what + after },
      ]);
    }
    return out;
  });
  /** F-033-T49: the host's landing board grows and shrinks by itself; the lines follow the rows it moves. */
  private readonly landingSlot = viewChild<ElementRef<HTMLElement>>('landingSlot');
  private readonly slotHeight = signal(0);
  /** Set by the `bx-landing-board` in the slot: whether it has a lander to draw; null with no board. */
  readonly board = signal<boolean | null>(null);
  /** F-033-T49: set with `board`: the ids of the trains it draws; the Landing zone keeps the others. */
  readonly boardTrains = signal<ReadonlySet<string>>(new Set());
  /**
   * F-033-T51: a landing board on a phone, with a lander or not: the queue tabs then stand under the now line, and
   * stay there as the last lander leaves, with the focus.
   */
  protected readonly phoneBoard = computed(() => this.narrow() && this.board() !== null);

  /**
   * F-033-T67: in a river with start times and more than one queue, each row's height: enough for its cards when
   * closed, then what the next card of an opened one's own queue needs. An opened card hangs over the rows below, in
   * its own column, so the other queues stay where they are. A row not listed keeps its cards' height.
   */
  protected readonly rowSizes = signal<ReadonlyMap<string, number>>(new Map());
  /** Each card's height when it was last drawn closed. */
  private readonly closed = new Map<string, number>();
  private readRowSizes(): Map<string, number> {
    const out = new Map<string, number>();
    const phone = this.columns().length < 2;
    for (const zone of this.host.querySelectorAll('.bx-rv-zone')) {
      const rows = [...zone.querySelectorAll<HTMLElement>(':scope > .bx-rv-cols[data-row]')];
      let run: {
        key: string;
        gap: number;
        cols: { size: number; open: boolean; own: number }[];
      }[] = [];
      const settle = () => {
        if (run.length && !phone && run.some((r) => r.cols.some((c) => c.open))) {
          // How far down each queue's last card ends, from the top of the row at hand.
          const ends = run[0]!.cols.map(() => -Infinity);
          for (const [i, row] of run.entries()) {
            row.cols.forEach((c, q) => {
              if (c.size) ends[q] = c.size;
            });
            const next = run[i + 1];
            let height = Math.max(0, ...row.cols.map((c) => c.own));
            if (next)
              next.cols.forEach((c, q) => {
                if (c.size) height = Math.max(height, ends[q]! + this.ownGap(zone) - next.gap);
              });
            else height = Math.max(height, ...ends);
            out.set(row.key, height);
            if (next) ends.forEach((e, q) => (ends[q] = e - height - next.gap));
          }
        }
        run = [];
      };
      const between = parseFloat(getComputedStyle(zone).rowGap) || 0;
      for (const el of rows) {
        // A day line goes across all the queues: what is above it ends above it.
        if (el.previousElementSibling?.classList.contains('bx-rv-axisday')) settle();
        const cols = [...el.querySelectorAll(':scope > .bx-rv-col')].map((col) => {
          let [size, own, open] = [0, 0, false];
          const top = col.getBoundingClientRect().top;
          for (const card of col.querySelectorAll('[data-batch-id]')) {
            const id = card.getAttribute('data-batch-id')!;
            const r = card.getBoundingClientRect();
            const list = card.querySelector('.bx-bb-stack');
            if (!list) this.closed.set(id, r.height);
            const less = list
              ? r.height - (this.closed.get(id) ?? r.height - list.getBoundingClientRect().height)
              : 0;
            open ||= !!list;
            // The cards of one column of a row stand one under the other.
            size = Math.max(size, r.bottom - top);
            own = Math.max(own, r.bottom - top - Math.max(0, less));
          }
          return { size, own, open };
        });
        const margin = parseFloat(getComputedStyle(el).marginBlockStart) || 0;
        run.push({ key: el.dataset['row']!, gap: between + margin, cols });
      }
      settle();
    }
    return out;
  }
  /** The river's gap in pixels, between two batches of one queue. */
  private ownGap(zone: Element): number {
    const cols = zone.querySelector('.bx-rv-cols');
    return cols ? parseFloat(getComputedStyle(cols).rowGap) || 0 : 0;
  }

  /** B-106: the cards whose size is watched, and a count of their changes: the lines are then drawn anew. */
  private cards: ResizeObserver | null = null;
  private readonly watched = new Set<Element>();
  private readonly cardSizes = signal(0);
  private watchCards(): void {
    const cards = new Set(this.host.querySelectorAll('[data-batch-id]'));
    for (const card of this.watched)
      if (!cards.has(card)) {
        this.cards?.unobserve(card);
        this.watched.delete(card);
      }
    for (const card of cards)
      if (this.cards && !this.watched.has(card)) {
        this.watched.add(card);
        this.cards.observe(card, { box: 'border-box' });
      }
  }

  constructor() {
    effect((onCleanup) => {
      // Wherever the page scrolls, and whatever has the focus.
      document.addEventListener('scroll', this.moved, { capture: true, passive: true });
      document.addEventListener('pointerdown', this.pressed, { capture: true, passive: true });
      document.addEventListener('keydown', this.escaped);
      // A window left in a drag may never hear of its release.
      const left = () => this.panEnd();
      window.addEventListener('blur', left);
      onCleanup(() => {
        document.removeEventListener('scroll', this.moved, { capture: true });
        document.removeEventListener('pointerdown', this.pressed, { capture: true });
        document.removeEventListener('keydown', this.escaped);
        window.removeEventListener('blur', left);
      });
    });
    effect((onCleanup) => {
      const area = this.scrollArea()?.nativeElement;
      if (!area || !this.waits) return;
      const kinds = ['wheel', 'touchstart', 'touchend', 'touchcancel'];
      const own = ['keydown', 'pointerdown'];
      const meant = () => (this.stepTaken = null);
      for (const kind of kinds) area.addEventListener(kind, this.reading, { passive: true });
      for (const kind of own) area.addEventListener(kind, meant, { passive: true });
      onCleanup(() => {
        for (const kind of kinds) area.removeEventListener(kind, this.reading);
        for (const kind of own) area.removeEventListener(kind, meant);
        this.stopWait();
      });
    });
    effect((onCleanup) => {
      if (typeof ResizeObserver === 'undefined') return;
      const slot = this.landingSlot()?.nativeElement;
      const content = this.scrollArea()?.nativeElement.querySelector('.bx-rv');
      const observer = new ResizeObserver((entries) => {
        for (const { target, contentRect } of entries)
          if (this.watched.has(target)) this.cardSizes.update((n) => n + 1);
          else if (content && target === content) {
            this.keepPlace();
            this.checkSides();
          } else if (slot && target === slot) this.slotHeight.set(Math.round(contentRect.height));
          else this.width.set(Math.round(contentRect.width));
      });
      observer.observe(this.host);
      if (slot) observer.observe(slot);
      if (content) observer.observe(content);
      this.cards = observer;
      this.watched.clear();
      this.cardSizes.update((n) => n + 1);
      onCleanup(() => observer.disconnect());
    });
    // F-033-T67: before the lines, which are drawn again on the rows as they then are.
    afterRenderEffect({
      earlyRead: () => {
        this.width();
        this.columns();
        this.rows();
        this.stacked();
        this.needWords();
        this.cardSizes();
        return this.readRowSizes();
      },
      write: (read) => {
        const next = read();
        const now = untracked(this.rowSizes);
        const same =
          next.size === now.size &&
          [...next].every(([key, h]) => Math.abs((now.get(key) ?? Infinity) - h) < 0.5);
        if (!same) this.rowSizes.set(next);
      },
    });
    afterRenderEffect({
      earlyRead: () => {
        this.width();
        this.slotHeight();
        this.rowSizes();
        this.columns();
        // F-033-T44: on a phone a status is a line of its own, above the cards.
        this.queueItems();
        this.groupBy();
        // B-052: every input that moves a card routes the lines again on the new boxes.
        this.stacked();
        this.poolRows();
        this.poolView();
        this.milestones();
        this.trains();
        this.pastGroups();
        this.rows();
        this.blockers();
        this.parked();
        this.lanes();
        this.split();
        this.returnPlan();
        // B-106: words on a card move the cards below it: the lines follow.
        this.needWords();
        // And a card that grows or shrinks by itself: opened, stacked, or a font that comes late.
        this.cardSizes();
        this.watchCards();
        // B-053: no route before the width is known: the width's first report would route again at once.
        if (!this.width() && typeof ResizeObserver !== 'undefined') return null;
        return this.measure(this.drawn());
      },
      write: (drawn) => {
        const d = drawn();
        this.paths.set(d?.lines ?? []);
        this.needPaths.set(d?.needs ?? []);
        this.signs.set(d?.signs ?? []);
        this.needWords.set(d?.words ?? '');
        this.returnPaths.set(d?.returns ?? []);
        this.unrouted.set(d?.unrouted ?? '');
      },
    });
    // F-098: a line that is gone is no longer selected; the words of one that stays follow it.
    afterRenderEffect(() => {
      const whys = this.lineWhys();
      const selected = this.lineSelected.at();
      untracked(() => {
        if (selected) this.lineSelected.keep((id) => whys.has(id));
        if (!this.lineAt()) this.tipAt.set(this.keyPlace());
      });
    });
    afterRenderEffect(() => {
      this.tipRows();
      this.placeTip();
    });
    // B-096: each render, before it is painted.
    afterEveryRender({ mixedReadWrite: () => this.keepPlace() });
    // F-033-T11: new content or width may move the now line out of view (or back).
    afterRenderEffect(() => {
      this.batches();
      this.width();
      this.checkNow();
      this.checkSides();
    });
  }

  /**
   * B-096: what the reader looks at, with its place in the river: the now line while it is in view, else what they just
   * pressed, else the cards in view, from the top; the first still there is kept. `held`: the scroll position after the
   * last render or scroll; `rest`: the part of a pixel the last step could not scroll.
   */
  private readonly scrollArea = viewChild<ElementRef<HTMLElement>>('scrollArea');
  private place: {
    readonly marks: readonly (readonly [Element, number])[];
    readonly height: number;
    /** The area was scrolled to its end. */
    readonly end: boolean;
  } | null = null;
  private held = 0;
  private rest = 0;
  /**
   * B-096-T04: the scroll position as a render begins, until it has ended: a script runs in one go, so what is missing
   * then is what WebKit cut, never the reader's own scroll.
   */
  private before: number | null = null;
  /**
   * B-096-T05: the now line came back into view while the river's own drawing still waits for the reader to rest (a
   * host's landing board goes at once, the room it stood in only then): what that drawing takes away is one step with it.
   */
  private back = false;

  ngDoCheck(): void {
    if (this.waits) this.before = this.scrollArea()?.nativeElement.scrollTop ?? null;
  }

  private lookAt(pressed: Element | null = null): void {
    const area = this.scrollArea()?.nativeElement;
    const river = area?.querySelector('.bx-rv');
    const now = area?.querySelector('.bx-rv-now');
    if (!area || !river || !now) return;
    const frame = area.getBoundingClientRect();
    const { top: origin, height } = river.getBoundingClientRect();
    // Not shown, in a host's closed tab: the place it had holds.
    if (!height) return;
    const seen = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.bottom > frame.top && r.top < frame.bottom;
    };
    const marks = [
      ...(seen(now) ? [now] : []),
      ...(pressed ? [pressed] : []),
      ...[...area.querySelectorAll(RIVER_CARDS)].filter(seen),
      now,
    ];
    this.place = {
      marks: marks.map((el) => [el, el.getBoundingClientRect().top - origin]),
      height,
      end: this.waits && area.scrollTop + area.clientHeight >= area.scrollHeight - 1,
    };
    this.held = area.scrollTop;
    this.starting = null;
  }

  /**
   * B-096: what arrived or grew above moved the reader's place in the river: the area scrolls by as much, at once. The
   * step is relative, so it never undoes a scroll under way, and a drag goes on from where the pointer is. A river drawn
   * for the first time starts with its now line where it would be with no past (B-096-T02).
   */
  private keepPlace(): void {
    const area = this.scrollArea()?.nativeElement;
    const river = area?.querySelector('.bx-rv');
    if (!area || !river) return;
    this.keep(area, river);
    this.before = null;
  }

  private keep(area: HTMLElement, river: Element): void {
    const { top: origin, height } = river.getBoundingClientRect();
    if (!height) return;
    const mark = this.place?.marks.find(([el]) => river.contains(el));
    if (!mark) {
      this.settle(this.pastAbove(river), true);
      this.held = area.scrollTop;
      if (this.starting !== river) this.whenStill((this.starting = river));
      return;
    }
    const by = mark[0].getBoundingClientRect().top - origin - mark[1] + this.rest;
    const moved = Math.abs(by) >= 0.5;
    const { paddingBlockStart, paddingBlockEnd, blockSize } = area.style;
    // Content that got shorter: the browser has already scrolled back by what was missing.
    // B-096-T03: WebKit also does so when it is shorter only while a render swaps its rows; no scroll of the reader's.
    const from = this.before ?? this.held;
    const cut =
      area.scrollTop < from - 0.5 &&
      (height < this.place!.height - 0.5 ||
        (!this.still && (this.before !== null || this.place!.end)));
    if (moved || cut || paddingBlockStart || paddingBlockEnd || blockSize) {
      let to = (cut ? from : area.scrollTop) - this.spareAbove(area) + (moved ? by : 0);
      // All the reader looked at has gone, and too little is left above to hold their place: the now line comes back
      // into view, never an empty river.
      const lost = to < 0 && (this.back || mark === this.place!.marks.at(-1));
      this.back = this.still && (this.back || lost);
      if (lost)
        to = Math.max(0, mark[0].getBoundingClientRect().top - origin - area.clientHeight / 2);
      this.settle(to, moved || !!blockSize);
      if (moved) this.rest = to - (area.scrollTop - this.spareAbove(area));
      if (moved && this.pan) Object.assign(this.pan, { y: this.pan.at, top: area.scrollTop });
    } else {
      this.rest = by;
      this.back &&= this.still;
    }
    this.lookAt();
    // Landers or a past that changed may have brought the now line back, with nothing scrolled.
    this.checkNow();
  }

  /**
   * The first draw takes some frames: the widths are read, and a phone's layout replaces the wide one. Until its height
   * has held for two frames (or for ten in all), or the reader scrolls, each render finds that start anew.
   */
  private starting: Element | null = null;
  private whenStill(river: Element, height = 0, still = 0, frames = 0): void {
    requestAnimationFrame(() => {
      if (this.starting !== river) return;
      const now = river.getBoundingClientRect().height;
      const held = now === height ? still + 1 : 0;
      if (now && held < 2 && frames < 10) return this.whenStill(river, now, held, frames + 1);
      this.starting = null;
      if (now) this.lookAt();
    });
  }

  /** The height of the past under its head line: how much higher the river is than one with no past. */
  private pastAbove(river: Element): number {
    const head = river.querySelector('.bx-rv-past-head');
    const last = head?.parentElement?.lastElementChild;
    return head && last
      ? last.getBoundingClientRect().bottom - head.getBoundingClientRect().bottom
      : 0;
  }

  private spareAbove(area: HTMLElement): number {
    return parseFloat(area.style.paddingBlockStart) || 0;
  }

  /**
   * B-096-T03: WebKit (Safari, and every browser on an iPhone) scrolls on a thread of its own: a scroll position set
   * while the reader scrolls loses their step, or is lost itself and throws them far up. There the river draws nothing
   * new while the reader scrolls, drags or touches it, and draws all of it once they have rested.
   */
  // A property only WebKit knows, on Linux too, where CI tests it.
  private readonly waits = !!globalThis.CSS?.supports?.('-webkit-nbsp-mode', 'space');
  private readonly view = inject(ChangeDetectorRef);
  private still = false;
  /** Where the fingers on the river began: one that rests beside it is not the reader's. */
  private readonly fingers = new Set<EventTarget>();
  private hasScrolled = false;
  private quiet: ReturnType<typeof setTimeout> | undefined;
  private frame = 0;
  /** The scroll step of the last drawing, until the reader's first scroll after it. */
  private stepTaken: { readonly from: number; readonly to: number; readonly at: number } | null =
    null;
  /** How far the wheel has turned since. */
  private wheeled = 0;

  private stopWait(): void {
    clearTimeout(this.quiet);
    cancelAnimationFrame(this.frame);
  }

  private touching({ type, target, touches }: TouchEvent): void {
    for (const began of this.fingers)
      if (!Array.prototype.some.call(touches, (t: Touch) => t.target === began))
        this.fingers.delete(began);
    if (type !== 'touchstart') return;
    this.fingers.add(target!);
    // A row drawn away under the finger takes the touch's end with it: the area never hears it.
    for (const end of ['touchend', 'touchcancel'])
      target!.addEventListener(end, this.reading, { passive: true });
  }

  private readonly reading = (event?: Event): void => {
    if (event?.type.startsWith('touch')) this.touching(event as TouchEvent);
    else this.hasScrolled = true;
    if (event?.type === 'wheel') this.wheeled += (event as WheelEvent).deltaY;
    if (!this.still) this.view.detach();
    this.still = true;
    this.stopWait();
    if (this.fingers.size || this.panning()) return;
    // A tap scrolls nothing: what it opens shows at once.
    if (!this.hasScrolled) return this.drawAgain();
    // In a frame: WebKit tells of what has scrolled meanwhile just before it, and that waits anew.
    this.quiet = setTimeout(() => {
      this.frame = requestAnimationFrame(() => this.drawAgain());
    }, QUIET);
  };

  private drawAgain(): void {
    this.still = this.hasScrolled = false;
    this.takeRoom();
    this.lookAt();
    this.view.reattach();
    this.view.markForCheck();
  }

  /**
   * A wheel step in the very moment of a drawing: Safari 18 scrolls on from the place before it, and stays there. The
   * drawing's step is taken again, once. Only the wheel's own distance tells: the Home key, the scroll bar and a jump
   * to a date turn no wheel, and go where they mean to.
   */
  private stepAgain(area: HTMLElement): void {
    const { stepTaken: drawn, wheeled } = this;
    // The drawing's own step tells of itself first.
    if (!drawn || Math.abs(area.scrollTop - drawn.to) < 1) return;
    this.stepTaken = null;
    if (!wheeled || performance.now() - drawn.at > LATE) return;
    const by = area.scrollTop - drawn.from;
    if (by < Math.min(0, wheeled) - 1 || by > Math.max(0, wheeled) + 1) return;
    if (Math.abs(area.scrollTop - drawn.to - wheeled) <= Math.abs(by - wheeled)) return;
    area.scrollTop = drawn.to + by;
  }

  /** The empty room above goes once the reader has scrolled past it. */
  private takeRoom(): void {
    const area = this.scrollArea()?.nativeElement;
    if (!area?.clientHeight) return;
    const { paddingBlockStart, paddingBlockEnd, blockSize } = area.style;
    const to = area.scrollTop - this.spareAbove(area);
    if (to < 0 || !(paddingBlockStart || paddingBlockEnd || blockSize)) return;
    this.settle(to, !!blockSize);
  }

  /**
   * B-096: draws the river from `to` down, whatever its height. Less above than the reader's place needs (landers that
   * go with no past): the missing room stands empty above. An area with room to spare (`fit`) would grow by what is
   * above, with nothing left to scroll: it ends where the river ends, and takes its room back as the reader scrolls up;
   * its `max-block-size` still caps it, whatever the host sets, `none` too. F-033-T56: content that got shorter leaves
   * the area too little to scroll: the missing room is kept under the river until the reader scrolls up.
   */
  private settle(to: number, fit: boolean): void {
    const area = this.scrollArea()?.nativeElement;
    const river = area?.querySelector('.bx-rv');
    if (!area || !river) return;
    const above = Math.max(0, -to);
    const top = Math.max(0, to);
    const height = river.getBoundingClientRect().height + above;
    area.style.paddingBlockStart = above ? `${above}px` : '';
    if (fit) {
      const frame = area.offsetHeight - area.clientHeight;
      // B-096-T04: rounded as the browser rounds the height it scrolls, or the area gets lower at each step at the end.
      const rest = Math.round(height - top) + frame;
      area.style.blockSize = top > 0 && rest > frame ? `${rest}px` : '';
    }
    const below = Math.ceil(top + area.clientHeight - height - 0.5);
    area.style.paddingBlockEnd = below > 0 ? `${below}px` : '';
    if (area.scrollTop === top) return;
    if (this.waits && !this.panning() && Math.abs(area.scrollTop - top) >= 1) {
      const at = performance.now();
      const again = this.stepTaken && at - this.stepTaken.at < LATE;
      this.stepTaken = { from: again ? this.stepTaken!.from : area.scrollTop, to: top, at };
      if (!again) this.wheeled = 0;
    }
    area.scrollTop = top;
  }

  protected acted(event: Event): void {
    const pressed = (event.target as Element).closest('button, summary');
    if (!pressed) return;
    this.back = false;
    this.lookAt(pressed);
  }

  protected scrolled(): void {
    const area = this.scrollArea()?.nativeElement;
    // Before the comparison: a render between the wheel and this event has taken the old place for the reader's.
    if (area) this.stepAgain(area);
    if (area && Math.abs(area.scrollTop - this.held) >= 1) {
      this.rest = 0;
      this.back = false;
      if (this.waits) this.reading();
      // Room taken from above is a scroll step: in WebKit it waits too.
      if (!this.waits || !area.style.paddingBlockStart) this.takeRoom();
      this.lookAt();
    }
    this.checkNow();
    this.checkSides();
  }

  /** F-033-T69: whether more of the river lies to a side of its view. */
  protected readonly moreLeft = signal(false);
  protected readonly moreRight = signal(false);
  private checkSides(): void {
    const area = this.scrollArea()?.nativeElement;
    if (!area) return;
    const view = area.getBoundingClientRect();
    const all = area.querySelector('.bx-rv')!.getBoundingClientRect();
    this.moreLeft.set(all.left < view.left - 1);
    this.moreRight.set(all.right > view.left + area.clientWidth + 1);
  }

  /** F-033-T11: whether the now line is out of the river's view, after a scroll or a render. */
  readonly nowAway = model(false);
  protected checkNow(): void {
    const area = this.host.querySelector('.bx-rv-scroll');
    const now = this.host.querySelector('.bx-rv-now');
    if (!area || !now) return;
    const a = area.getBoundingClientRect();
    const n = now.getBoundingClientRect();
    this.nowAway.set(n.bottom < a.top || n.top > a.bottom);
  }
  /** The button goes once the now line is back: the river takes its focus. */
  protected nowPressed(): void {
    this.toNow();
    this.scrollArea()?.nativeElement.focus({ preventScroll: true });
  }
  /** B-054-T01: scrolls the now line into view; a host with its own Now button calls it. */
  toNow(): void {
    this.stepTaken = null;
    this.host.querySelector('.bx-rv-now')?.scrollIntoView?.({ block: 'center' });
  }

  /** A press that moves 4 px or more on empty river space (not a band or control) pans the area; touch scrolls natively. */
  private pan: {
    id: number;
    x: number;
    y: number;
    /** The buttons held at the press. */
    buttons: number;
    /** Where the pointer is now. */
    at: number;
    left: number;
    top: number;
  } | null = null;
  protected readonly panning = signal(false);

  protected panStart(event: PointerEvent): void {
    if (event.button !== 0 || event.pointerType === 'touch') return;
    if (
      (event.target as Element).closest(
        'bx-batch-band, bx-popover, button, a, input, select, textarea',
      )
    )
      return;
    const area = event.currentTarget as HTMLElement;
    // The area holds the pointer from the press, so a drag that leaves it at once still pans (CI, F-041-T01).
    area.setPointerCapture?.(event.pointerId);
    this.pan = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      buttons: event.buttons,
      at: event.clientY,
      left: area.scrollLeft,
      top: area.scrollTop,
    };
  }

  protected panMove(event: PointerEvent): void {
    const pan = this.pan;
    if (!pan || pan.id !== event.pointerId) return;
    // The release was lost: no button is down any more.
    if (pan.buttons && !event.buttons) return this.panEnd();
    pan.at = event.clientY;
    const dx = event.clientX - pan.x;
    const dy = event.clientY - pan.y;
    if (!this.panning()) {
      if (Math.hypot(dx, dy) < 4) return;
      this.panning.set(true);
      if (this.waits) {
        // The drag's own look is drawn first.
        if (!this.still) this.view.detectChanges();
        this.reading();
      }
    }
    const area = event.currentTarget as HTMLElement;
    area.scrollLeft = pan.left - dx;
    area.scrollTop = pan.top - dy;
  }

  /** Without an event the drag ends whatever its pointer. */
  protected panEnd(event?: PointerEvent): void {
    if (!this.pan || (event && this.pan.id !== event.pointerId)) return;
    this.pan = null;
    const dragged = this.panning();
    this.panning.set(false);
    if (dragged && this.waits) this.reading();
  }

  protected linkOf(id: string): string | null {
    if (id === this.selected()) return 'selected';
    return this.links().find((l) => l.from === id || l.to === id)?.kind ?? null;
  }

  protected choose(batch: RiverBatch): void {
    this.selected.set(batch.id);
    this.open.emit(batch);
  }

  /**
   * B-040, B-049, F-033-T16: side rails: each dependency line leaves its row (a band, or a line of pool chips) at the
   * left or right edge and enters the target's row from the side, through the rail lanes beside the queue columns
   * and the gaps between rows, or to a step in no batch through the lane beside those rows (F-033-T60), never over a
   * card, a text or the pool's time axis; order lines up from the top edge of
   * a band to the bottom edge of the one before (`routeLines`); inside the river's own box; the selection's lines lit
   * (F-033-T05).
   */
  private measure({
    links,
    needs,
  }: {
    readonly links: readonly RiverLink[];
    readonly needs: readonly RiverLink[];
  }): RiverLines | null {
    const river = this.host.querySelector('.bx-rv');
    if (!river) return null;
    const origin = river.getBoundingClientRect();
    const local = (r: DOMRect): LineBox => ({
      left: r.left - origin.left,
      top: r.top - origin.top,
      right: r.right - origin.left,
      bottom: r.bottom - origin.top,
    });
    const boxes = new Map<string, LineBox>();
    for (const card of this.host.querySelectorAll('[data-batch-id], [data-pool-step]')) {
      const id = card.getAttribute('data-batch-id') ?? card.getAttribute('data-pool-step')!;
      boxes.set(id, local(card.getBoundingClientRect()));
    }
    // F-033-T15: a folded group's lines end at its head: its hidden chips take the head's box.
    const foldOf = new Map<string, string>();
    // F-033-T22: a flow row's hidden chips take its "+ N more" chip's box.
    for (const head of this.host.querySelectorAll('[data-pool-fold], [data-pool-more]')) {
      const id = head.getAttribute('data-pool-fold') ?? head.getAttribute('data-pool-more')!;
      const box = local(head.getBoundingClientRect());
      for (const step of this.pool().find((g) => g.id === id)?.steps ?? []) {
        if (boxes.has(step.id)) continue;
        boxes.set(step.id, box);
        foldOf.set(step.id, id);
      }
    }
    const cols = [...this.host.querySelectorAll('.bx-rv-zone > .bx-rv-cols > .bx-rv-col')]
      .slice(0, this.columns().length)
      .map((c) => local(c.getBoundingClientRect()));
    const texts = [...this.host.querySelectorAll(RIVER_TEXTS)]
      .filter((t) => !t.hasAttribute('data-pool-fold') && !t.hasAttribute('data-pool-more'))
      .map((t) => local(t.getBoundingClientRect()));
    const { routes, tracks } = this.routeBack(boxes, cols, local);
    const followed = new Set(links.flatMap((l) => (l.kind === 'queue' ? [l.from] : [])));
    const { ways, words } = this.routeNeeds(needs, boxes, cols, texts, routes, followed);
    for (const way of ways ?? [])
      for (const [n, p] of (way ?? []).entries())
        if (n && way![n - 1]![0] === p[0]) tracks.push(p[0]);
    const carried = new Set(
      this.returns().flatMap((r, i) =>
        r.kind === 'carry' && routes[i] ? [`${r.from.id}>${r.to!.id}`] : [],
      ),
    );
    // A line inside one folded group would start and end at its head: it is not drawn. F-033-T55: nor a dependency
    // beside the line of a step carried between the same two batches.
    const shown = links.filter(
      (l) =>
        (l.kind === 'queue' || !carried.has(`${l.from}>${l.to}`)) &&
        (!foldOf.has(l.from) || foldOf.get(l.from) !== foldOf.get(l.to)),
    );
    // The pool's time axis down its left edge, with the dots of its labels on it.
    const axes = [...this.host.querySelectorAll('.bx-rv-pool')].map((p) => {
      const r = local(p.getBoundingClientRect());
      return { ...r, left: r.left - 4, right: r.left + 6 };
    });
    // The gap as drawn; one column alone has the least one beside it.
    const gap = cols.length > 1 ? cols[1]!.left - cols[0]!.right : 12;
    // A rail lane every 4 px in the gap before, between and after the columns.
    const gutters = cols
      .flatMap((c, i) =>
        [...(i ? [] : [c.left - gap]), c.right].flatMap((from) =>
          Array.from(
            { length: Math.max(0, Math.floor(gap / 4) - 1) },
            (_, k) => from + 4 * (k + 1),
          ),
        ),
      )
      .filter((x) => tracks.every((t) => Math.abs(t - x) > 3));
    // F-033-T54: and between the title and the switches of the pool's head, for the lines on their way to a chip: a
    // lane each, while there is room.
    const head = [...this.host.querySelectorAll('.bx-rv-pool-head > *')].map((e) =>
      local(e.getBoundingClientRect()),
    );
    const steps = new Set(this.poolSteps().map((s) => s.id));
    const passing = shown.filter((l) => steps.has(l.from) !== steps.has(l.to)).length;
    for (const [i, h] of head.slice(1).entries()) {
      const from = head[i]!.right;
      const lanes = Math.min(passing, Math.floor((h.left - from) / 4) - 1);
      for (let k = 1; k <= lanes; k++) gutters.push(from + 4 * k);
    }
    const bounds = { left: 0, top: 0, right: origin.width, bottom: origin.height };
    const lane = this.poolLane(boxes, steps, head, local, cols, gap, tracks);
    const obstacles = [...texts, ...axes];
    const byId = new Map(this.batches().map((b) => [b.id, b]));
    /** F-033-T63: per line, the word of the quiet queue whose waiting batch it leads on to. */
    const held = shown.map((l) =>
      l.kind === 'queue' ? (this.quietOf(byId.get(l.to))?.text ?? null) : null,
    );
    // B-056: equal inputs from the host leave every card where it was: the lines routed for them stay.
    const key = JSON.stringify([
      shown,
      [...shown, ...needs].map((l) => this.saidAt(l)),
      [...boxes],
      gutters,
      bounds,
      lane && { ...lane, steps: 0 },
      obstacles,
      routes,
      this.returns(),
      needs,
      ways,
      words,
      held,
    ]);
    if (key === this.routed?.key) return this.routed.drawn;
    const paths = routeLines(shown, boxes, gutters, bounds, obstacles, lane);
    const lines = shown.flatMap((l, i): DependencyLine[] => {
      const d = paths[i];
      if (!d) return [];
      return [
        {
          from: l.from,
          to: l.to,
          // B-120: the name goes the way its arrow points, to the batch before.
          ...(l.kind === 'queue' ? { fromName: l.to, toName: l.from } : {}),
          d,
          kind: l.kind,
          role: l.kind === 'waits' ? 'waits' : l.kind === 'queue' ? null : 'needs',
          reason: this.saidAt(l),
          ...(held[i] === null ? {} : { held: true }),
        },
      ];
    });
    const back = this.returnsOn(routes);
    const waits = this.needsOn(needs, ways);
    const all = [...lines, ...back, ...waits.flatMap((n) => n.lines)];
    const signs = shown.flatMap((l, i): RiverSign[] => {
      const [d, text] = [paths[i], held[i]];
      if (!d || !text) return [];
      const others = all.flatMap((o) => (o.d === d ? [] : [o.d]));
      const at = signPlace(d, others, obstacles);
      return at ? [{ key: this.lineId(l), at, text }] : [];
    });
    const drawn: RiverLines = {
      signs,
      lines,
      returns: back,
      needs: waits,
      words,
      unrouted: routes.flatMap((r, i) => (r || !this.returnPlan().lines[i] ? [] : [i])).join(' '),
    };
    this.routed = { key, drawn };
    return drawn;
  }

  /** F-033-T60: the lane the pool keeps free beside its rows (`--bx-rv-lane`), with three trunks before an arrowhead. */
  private poolLane(
    boxes: ReadonlyMap<string, LineBox>,
    steps: ReadonlySet<string>,
    head: readonly LineBox[],
    local: (r: DOMRect) => LineBox,
    cols: readonly LineBox[],
    gap: number,
    tracks: readonly number[],
  ): PoolLane | null {
    const pool = this.host.querySelector('.bx-rv-flow, .bx-rv-pool');
    const lefts = [...steps].flatMap((id) => boxes.get(id)?.left ?? []);
    const { top, bottom } = pool ? local(pool.getBoundingClientRect()) : { top: 0, bottom: 0 };
    // Not laid out: no lane.
    if (bottom <= top || !lefts.length) return null;
    const edge = lefts.reduce((a, b) => Math.min(a, b));
    return {
      steps,
      trunks: [18, 22, 26].map((d) => edge - d),
      top,
      above: Math.max(0, ...head.map((h) => h.bottom)),
      // The room before and after the columns too: on a phone a line stands there, beside its own batch.
      gaps: cols.flatMap((c, i) => [
        ...(i ? [] : [{ left: c.left - gap, right: c.left }]),
        { left: c.right, right: cols[i + 1]?.left ?? c.right + gap },
      ]),
      tracks,
    };
  }

  /**
   * B-106: the ways of the needs. With every line on, one with no room is said in words on its card, which grows: it
   * then keeps its words until the needs or the columns change, so the card does not go back and forth. With the lines
   * off only the picked card says so (B-106-T05): one pointed at would grow under the pointer.
   */
  private routeNeeds(
    needs: readonly RiverLink[],
    boxes: ReadonlyMap<string, LineBox>,
    cols: readonly LineBox[],
    texts: readonly LineBox[],
    back: readonly (readonly LinePoint[] | null)[],
    followed: ReadonlySet<string>,
  ) {
    const columns = this.columns();
    const columnOf = new Map(
      this.batches()
        .filter((b) => b.zone !== 'past' && columns.includes(b.queue))
        .map((b) => [b.id, columns.indexOf(b.queue)] as const),
    );
    const [every, picked, words] = [this.allLines(), this.selected(), this.waitsWords()];
    const says = (l: RiverLink) => words && columnOf.has(l.to) && (every || l.to === picked);
    const of = JSON.stringify([
      needs.filter(says).map((l) => [l.from, l.to]),
      cols.map((c) => [c.left, c.right]),
      every,
    ]);
    if (this.worded.of !== of) this.worded = { of, needs: new Set() };
    const said = this.worded.needs;
    const open = needs.map((l) => (said.has(`${l.from}\t${l.to}`) ? { from: '', to: '' } : l));
    const key = JSON.stringify([open, [...boxes], cols, texts, back, [...followed]]);
    if (this.needsRouted?.key !== key) {
      const taken = back.flatMap((w) => (w ? [w] : []));
      const route = (some: readonly RiverNeed[], off = taken, room?: typeof TIGHT) =>
        routeNeeds(some, boxes, columnOf, cols, texts, off, room, followed);
      let ways = route(open);
      // Only a card's own lines: with no room at the usual distance they stand closer, so the card still shows them.
      if (!this.allLines() && ways.some((w) => !w)) {
        const full = new Set(open.flatMap((l, i) => (ways[i] ? [] : [l.from])));
        const [kept, left] = [false, true].map((is) =>
          open.map((l) => (full.has(l.from) === is ? l : { from: '', to: '' })),
        ) as [RiverNeed[], RiverNeed[]];
        const first = route(kept);
        const drawn = first.flatMap((w) => (w ? [w] : []));
        const rest = route(left, [...taken, ...drawn], TIGHT);
        ways = open.map((_, i) => first[i] ?? rest[i] ?? null);
      }
      this.needsRouted = { key, ways };
    }
    const ways = this.needsRouted.ways;
    needs.forEach((l, i) => {
      if (!ways[i] && says(l)) said.add(`${l.from}\t${l.to}`);
    });
    return { ways, words: [...said].join('\n') };
  }
  private worded: { readonly of: string; readonly needs: Set<string> } = {
    of: '',
    needs: new Set(),
  };
  private needsRouted: {
    readonly key: string;
    readonly ways: readonly (readonly LinePoint[] | null)[];
  } | null = null;

  /** The reason and what else the line stands for, for its name and its card. */
  private saidAt(l: RiverLink): string | undefined {
    const also = this.alsoWaits().get(this.lineId(l));
    return [this.reasonOf(l), also].filter(Boolean).join('; ') || undefined;
  }

  private reasonOf(l: LineEnds & { readonly kind?: string | null }): string | undefined {
    const to: Pick<RiverBatch, 'startReason' | 'needReasons'> | undefined =
      this.batches().find((b) => b.id === l.to) ?? this.poolSteps().find((s) => s.id === l.to);
    return l.kind === 'queue' ? to?.startReason : to?.needReasons?.[l.from];
  }

  /** B-106: the lines of one batch waited for, together: its ring, its splits, and what each reaches. */
  private needsOn(
    needs: readonly RiverLink[],
    ways: readonly (readonly LinePoint[] | null)[],
  ): NeedPath[] {
    return [...new Set(needs.map((l) => l.from))].flatMap((from): NeedPath[] => {
      const own = needs.flatMap((l, i) =>
        l.from === from && ways[i] ? [{ l, way: ways[i] }] : [],
      );
      if (!own.length) return [];
      const nodes = lineNodes(own.map((o) => o.way));
      return [
        {
          key: from,
          ...this.colourOf(this.batches().find((b) => b.id === from)!.queue),
          start: own[0]!.way[0]!,
          nodes,
          lines: own.map(({ l, way }) => ({
            from: l.from,
            to: l.to,
            d: linePath(way, nodes),
            kind: l.kind,
            role: 'waits',
            reason: this.saidAt(l),
          })),
        },
      ];
    });
  }

  /** F-033-T55: the ways of the lines that go back, on the cards as drawn, and the x of their upright runs. */
  private routeBack(
    batches: ReadonlyMap<string, LineBox>,
    cols: readonly LineBox[],
    local: (r: DOMRect) => LineBox,
  ) {
    const plan = this.returnPlan();
    if (!plan.lines.some((l) => l)) return { routes: [] as null[], tracks: [] };
    const boxes = new Map(batches);
    const slot = this.landingSlot()?.nativeElement;
    for (const card of slot?.querySelectorAll('[data-lander-id], [data-train-id]') ?? []) {
      const id = card.getAttribute('data-lander-id') ?? card.getAttribute('data-train-id')!;
      boxes.set(id, local(card.getBoundingClientRect()));
    }
    const lanes =
      (slot ? local(slot.getBoundingClientRect()).bottom : 0) - RETURN_LANE * plan.lanes;
    const routes = routeReturns(this.returns(), plan, boxes, cols, lanes);
    return { routes, tracks: routes.flatMap((r) => (r ? [r[1]![0], r.at(-2)![0]] : [])) };
  }

  private returnsOn(routes: readonly (readonly LinePoint[] | null)[]): ReturnPath[] {
    return this.returns().flatMap((r, i): ReturnPath[] => {
      const points = routes[i];
      if (!points) return [];
      // One PR or step that goes to two batches: its lines share their way until they split.
      const same = this.returns().flatMap((o, j) =>
        o.kind === r.kind && o.from.id === r.from.id && o.what === r.what && routes[j]
          ? [routes[j]]
          : [],
      );
      const nodes = lineNodes(same);
      const [x, y] = points.at(-1)!;
      const back = Math.sign(points.at(-2)![0] - x) * 8;
      // The line ends inside its arrowhead, whose tip touches the card.
      const line = [...points.slice(0, -1), [x + back * 0.75, y] as const];
      return [
        {
          key: i,
          kind: r.kind,
          from: r.from.id,
          to: r.to!.id,
          d: linePath(line, nodes),
          head: `${x},${y} ${x + back},${y - 5} ${x + back},${y + 5}`,
          start: points[0]!,
          nodes: nodes.filter((n) => points.some((p) => p[0] === n[0] && p[1] === n[1])),
        },
      ];
    });
  }
  /** B-056: the last lines routed and what they were routed on. */
  private routed: { readonly key: string; readonly drawn: RiverLines } | null = null;
}

/** Where the tip stands; beside a card, its top and the end of its button too. */
interface TipPlace {
  readonly x: number;
  readonly y: number;
  readonly top?: number;
  readonly under?: number;
}

/** `key`: only a line that goes back has one. */
type LineEnds = { readonly from: string; readonly to: string; readonly key?: number };

/** B-106-T03: what is said at a line; lines of one `way` run together until they split. */
export interface LineWhy {
  readonly way: string;
  readonly reason: string | undefined;
  readonly also?: string | undefined;
}

/** B-106: the line of one batch that is waited for, as drawn: a line for each batch that waits, one way until it splits. */
interface NeedPath {
  readonly key: string;
  readonly colour: number;
  readonly long: boolean;
  readonly start: LinePoint;
  readonly nodes: readonly LinePoint[];
  readonly lines: readonly DependencyLine[];
}

interface RiverLines {
  readonly signs: readonly RiverSign[];
  readonly needs: readonly NeedPath[];
  readonly words: string;
  readonly lines: readonly DependencyLine[];
  readonly returns: readonly ReturnPath[];
  readonly unrouted: string;
}

/** F-033-T55: a line that goes back, as drawn. */
interface ReturnPath {
  readonly key: number;
  readonly kind: RiverReturn['kind'];
  readonly from: string;
  readonly to: string;
  readonly d: string;
  readonly head: string;
  readonly start: LinePoint;
  readonly nodes: readonly LinePoint[];
}

/** B-096: the cards a reader looks at. */
const RIVER_CARDS =
  '.bx-rv-past-row, .bx-rv-train-head, .bx-lb-card, bx-batch-band, [data-pool-step]';

/** F-033-T16: the river's words a line never crosses. */
const RIVER_TEXTS =
  '.bx-rv-zone-label, .bx-rv-dayline, .bx-rv-rail, .bx-rv-axisday > span, .bx-rv-pool-head > *, .bx-rv-flow-label, ' +
  '.bx-rv-flow-day > span, .bx-rv-flow-fold, .bx-rv-mschip, .bx-rv-pool-label, .bx-rv-milestone, .bx-rv-start, .bx-rv-lane, ' +
  '.bx-rv-now > span, .bx-rv-change, .bx-rv-head, .bx-rv-status, .bx-rv-train-head, .bx-rv-lands, .bx-rv-landing-slot .bx-lb-card';

/** F-033-T15: a chip's hours from the host's words ("2 h", "1,5 h"); 0 when they name none. */
function hoursOf(meta: string | undefined): number {
  const m = /(\d+(?:[.,]\d+)?)\s*h\b/.exec(meta ?? '');
  return m ? Number(m[1]!.replace(',', '.')) : 0;
}

// F-033-T06: a wait is neutral with the waiting (locked) glyph; only a problem is red.
function blockerItem(k: RiverBlocker): StepCardItem {
  return {
    id: k.id,
    title: k.title ?? '',
    state: k.kind === 'problem' ? 'blocked' : 'locked',
    stateWord: k.text,
    tone: k.kind === 'problem' ? 'danger' : 'neutral',
  };
}
