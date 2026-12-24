import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CARD_HEADING_LEVELS, type CardHeadingLevel } from './card';
import { isLink } from './edit-table';
import type { IconName } from '@voidbrain/bricks/foundations';
import { BxDisclosure } from './disclosure';
import { BxIcon } from './icon';
import { LANE_FIRST, LANE_STEP, landingArrows, type QueuePlace } from './landing-arrows';
import { lineNodes, linePath, RETURN_LANE, type LinePoint } from './river-returns';
import { BxMeter, type MeterTone } from './meter';
import {
  BxRiver,
  riverPrIcon,
  riverPrWord,
  type LineWhy,
  type RiverCheckState,
  type RiverPrCell,
  type RiverTrain,
} from './river';
import { BxTabs } from './tabs';

/** F-033-T53: a failed check: its name, or its name and the address of its run (http or https), which links it. */
export type LandingCheck = string | { readonly name: string; readonly href?: string };

/** F-033-T49: how a waiting PR stands: as a PR's checks do, or sent back to the one who wrote it. */
export type LandingWaitingState = RiverCheckState | 'sent-back';

/** A PR a lander waits on, and why, in the host's words ("checks running"). */
export interface LandingWaiting {
  readonly label: string;
  readonly why: string;
  /** F-033-T49: picks the row's icon and the colour of `why`; without it the PR waits. */
  readonly state?: LandingWaitingState;
  /** F-033-T49: where the PR comes from, in the host's words (its queue). */
  readonly from?: string;
  /** F-033-T50: the PR's address: an http or https one makes its label a link that opens a new tab. */
  readonly href?: string;
  /** F-033-T50: the checks that failed, by name, said after `why`. */
  readonly failedChecks?: readonly LandingCheck[];
}

/** One PR of a train on the board (F-033-T49): a `RiverPrCell` that can say where it comes from. */
export interface LandingPr extends RiverPrCell {
  readonly from?: string;
  /** F-033-T50: the checks that failed, by name, said in place of the state's word. */
  readonly failedChecks?: readonly LandingCheck[];
}

/** A train on the board (F-033-T49): a `RiverTrain` whose PRs can say where they come from. */
export interface LandingTrain extends RiverTrain {
  readonly prs: readonly LandingPr[];
  /** F-033-T50: the checks that failed, by name: counted beside the train's name and named on a line of their own. */
  readonly failedChecks?: readonly LandingCheck[];
}

/**
 * One repository with a lander running (F-033-T43): the PRs it waits on, the queues its PRs came from, and the
 * trains it has in flight, the one nearest landing first. With no train, `noTrain` says so and `noTrainReason` why.
 */
export interface LandingLander {
  readonly id: string;
  readonly repository: string;
  /** F-033-T49: the repository's icon before its name. */
  readonly mark?: string;
  /** Names of the river's queues whose PRs went to this lander (many to many). */
  readonly queues: readonly string[];
  readonly waiting: readonly LandingWaiting[];
  readonly trains: readonly LandingTrain[];
  /** Said while `trains` is empty ("No train yet"). */
  readonly noTrain: string;
  /** F-033-T49: under `noTrain`, why ("2 PRs wait for their checks"). */
  readonly noTrainReason?: string;
  /** B-106-T03: what the work of each queue waits for here, by the queue's name ("#513 waits for its review"). */
  readonly queueReasons?: Readonly<Record<string, string>>;
  /** B-106-T03: what its PRs wait for on the way to the train ("#1941 waits for its checks, 9 of 14"). */
  readonly trainReason?: string;
}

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

const DEFAULT_LABELS: LandingBoardLabels = {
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

const TRAIN_TONE: Record<RiverCheckState, MeterTone> = {
  passed: 'ok',
  running: 'accent',
  waiting: 'accent',
  failed: 'danger',
};

/** One arrow drawn: its path, its head's tip, and the lander whose colour it takes. */
interface DrawnArrow {
  readonly key: string;
  readonly kind: 'queue' | 'train';
  readonly from: string | null;
  readonly to: string;
  readonly colour: number;
  readonly d: string;
  readonly head: string;
  /** The page-colour edge under a line that crosses others', and the dots where its project's lines join. */
  readonly edge?: string;
  readonly nodes?: readonly LinePoint[];
}

/** The most PRs of one list before "+N more". */
const ROWS = 5;
/** F-033-T54: the most chips of a compact lander before "+N". */
const CHIPS = 3;

/** Tells the boards on one page apart in the ids of their panels. */
let boards = 0;

/** The arrow colours, one lander after the other. */
const COLOURS = 5;

function toHeadingLevel(value: unknown): CardHeadingLevel {
  const n = numberAttribute(value, 4);
  return (CARD_HEADING_LEVELS as readonly number[]).includes(n) ? (n as CardHeadingLevel) : 4;
}

function needsWork(p: { readonly state?: LandingWaitingState }): boolean {
  return p.state === 'failed' || p.state === 'sent-back';
}

function checkName(c: LandingCheck): string {
  return typeof c === 'string' ? c : c.name;
}

function path(
  points: readonly LinePoint[],
  nodes: readonly LinePoint[] = [],
): { d: string; head: string } {
  const [x, y] = points.at(-1)!;
  return {
    d: linePath(points, nodes),
    head: `${x},${y} ${x - 5},${y + 9} ${x + 5},${y + 9}`,
  };
}

/**
 * The landing board (F-033-T43; the layout the owner approved 2026-12-22, F-033-T49): one card per repository with a
 * lander running, as wide as a queue's column, side by side, and that repository's trains stacked right above it,
 * the one nearest landing on top. It goes in a `bx-river`, marked `bx-river-landing`: it then stands between the past
 * and the now line, takes the river's columns, and draws arrows up from each queue's column to every lander the queue
 * feeds, and from each lander to its trains. A repository with no lander shows no card. Outside a river, or for a
 * queue the river has no column for, the lander says "fed by" its queues in words. F-033-T50: a PR with an http or
 * https `href` is a link, `failedChecks` are named, and with `trainDetails` each train's name opens its details.
 */
@Component({
  selector: 'bx-landing-board',
  imports: [NgTemplateOutlet, BxDisclosure, BxIcon, BxMeter, BxTabs],
  host: {
    role: 'group',
    '[attr.aria-label]': 'words().board',
    '[attr.data-phone]': 'phone() ? "" : null',
  },
  template: `
    @if (landers().length) {
      @if (phone() && landers().length > 1) {
        <bx-tabs [tablistOnly]="true" [tabs]="tabs()" [label]="words().landers" [(selected)]="tab" #landerTabs />
      }
      <div
        [id]="panelId"
        [attr.role]="phone() && landers().length > 1 ? 'tabpanel' : null"
        [attr.aria-labelledby]="phone() && landers().length > 1 ? tabList()?.tabId(tab()) : null"
      >
      <ul class="bx-lb-board" [style.--bx-lb-count]="drawn().length" [style.--bx-lb-returns]="river?.returnLanes() ?? 0">
        @for (l of drawn(); track l.id; let first = $first) {
          <li class="bx-lb-repo" [attr.data-repo]="l.id">
            <section
              class="bx-lb-trains"
              data-row="trains"
              role="group"
              [attr.aria-label]="words().trains + ' · ' + l.repository"
            >
              @if (first) {
                <span class="bx-lb-rowname" aria-hidden="true">{{ words().trains }}</span>
              }
              @for (t of l.trains; track t.id; let i = $index) {
                <div
                  class="bx-lb-card bx-lb-train"
                  [attr.data-train-id]="t.id"
                  [attr.data-state]="t.state"
                >
                  <p class="bx-lb-head">
                    @if (trainDetails()) {
                      <button
                        type="button"
                        class="bx-lb-name bx-lb-train-open"
                        [attr.title]="(t.project ?? l.repository) + ' · ' + t.label"
                        (click)="trainOpen.emit(t)"
                      >
                        <ng-container *ngTemplateOutlet="marked; context: { $implicit: t.mark ?? l.mark }" />{{ t.label }}<span class="bx-sr-only"> {{ words().details }}</span>
                      </button>&ngsp;
                    } @else {
                      <span class="bx-lb-name" [attr.title]="(t.project ?? l.repository) + ' · ' + t.label"
                        ><ng-container *ngTemplateOutlet="marked; context: { $implicit: t.mark ?? l.mark }" />{{ t.label }}</span
                      >&ngsp;
                    }
                    <span class="bx-lb-meta" [attr.title]="trainWord(t)">
                      <span class="bx-lb-checks" [attr.data-short]="checksShort(t)"
                        ><span>{{ checksOrState(t) }}</span></span
                      >
                      @if (t.expectedMerge) {
                        &ngsp;<span class="bx-lb-time"><span class="bx-lb-dot">· </span>{{ t.expectedMerge }}</span>
                      }
                    </span>
                    <ng-container *ngTemplateOutlet="stack; context: { $implicit: t.id, name: t.label }" />
                  </p>
                  @if (t.jobs?.length) {
                    <bx-meter
                      [label]="t.label"
                      [value]="passedJobs(t)"
                      [max]="t.jobs!.length"
                      [valueText]="checksWord(t)"
                      [tone]="tone[t.state]"
                    />
                  }
                  @let unnamed = unnamedChecks(t);
                  @if (unnamed.length) {
                    <p class="bx-lb-failed">{{ words().failedChecks }} <ng-container *ngTemplateOutlet="checks; context: { $implicit: unnamed }" /></p>
                  }
                  <ng-container *ngTemplateOutlet="back; context: { $implicit: t.id }" />
                  @if (t.prs.length) {
                    @if (!isStacked(t.id)) {
                      <ng-container *ngTemplateOutlet="prList; context: { $implicit: t, failed: true }" />
                    } @else if (phone() && i) {
                      <bx-disclosure [summary]="prsText(t)" [open]="t.state === 'failed'" [markerEnd]="true">
                        <ng-container *ngTemplateOutlet="prList; context: { $implicit: t }" />
                      </bx-disclosure>
                    } @else {
                      <ng-container *ngTemplateOutlet="prList; context: { $implicit: t }" />
                    }
                  }
                </div>
              } @empty {
                <div class="bx-lb-card" data-empty>
                  <p class="bx-lb-name">{{ l.noTrain }}</p>
                  @if (l.noTrainReason) {
                    &ngsp;
                    <p class="bx-lb-reason" [attr.title]="l.noTrainReason">{{ l.noTrainReason }}</p>
                  }
                </div>
              }
            </section>
            <section
              class="bx-lb-card bx-lb-lander"
              data-row="landers"
              [attr.data-lander-id]="l.id"
              role="group"
              [attr.aria-label]="words().landers + ' · ' + l.repository"
            >
              @if (first) {
                <span class="bx-lb-rowname" aria-hidden="true">{{ words().landers }}</span>
              }
              <div class="bx-lb-head">
                <p
                  class="bx-lb-name"
                  [attr.title]="l.repository"
                  role="heading" [attr.aria-level]="headingLevel()">
                  <ng-container *ngTemplateOutlet="marked; context: { $implicit: l.mark }" />
                  {{ l.repository }}
                </p>
                @if (l.waiting.length) {
                  &ngsp;<span class="bx-lb-meta">{{ waitingWord(l.waiting.length) }}</span>
                }
                <ng-container *ngTemplateOutlet="stack; context: { $implicit: l.id, name: l.repository }" />
              </div>
              @if (l.queues.length && !phone()) {
                <p class="bx-lb-from" [class.bx-sr-only]="shown(l)">
                  {{ words().fedBy }} {{ l.queues.join(', ') }}
                </p>
              }
              @if (l.waiting.length && !isStacked(l.id)) {
                <div class="bx-lb-chiprow">
                <ul class="bx-lb-chips" [attr.aria-label]="words().waitingOn">
                  @for (w of capped(l.waiting, 'l:' + l.id, chipCap); track w.label) {
                    <li class="bx-lb-chip" [attr.data-state]="w.state ?? 'waiting'" [attr.data-nobody]="nobodyOn(l.id, w.label) ? '' : null" [attr.title]="chipTitle(w)">
                      <bx-icon [name]="icon(w.state ?? 'waiting')" />&ngsp;<ng-container
                        *ngTemplateOutlet="prLabel; context: { $implicit: w, title: chipTitle(w) }"
                      />&ngsp;<span class="bx-lb-chip-words bx-sr-only">· {{ chipWords(w) }}</span>
                    </li>
                  }
                </ul>
                <ng-container
                  *ngTemplateOutlet="moreRows; context: { $implicit: l.waiting, key: 'l:' + l.id, chips: true }"
                />
                </div>
              } @else if (l.waiting.length) {
                <ul class="bx-lb-list" [attr.aria-label]="words().waitingOn">
                  @for (w of capped(l.waiting, 'l:' + l.id); track w.label) {
                    <li class="bx-lb-row" [attr.data-state]="w.state ?? 'waiting'">
                      <bx-icon [name]="icon(w.state ?? 'waiting')" />&ngsp;<ng-container
 *ngTemplateOutlet="prLabel; context: { $implicit: w }"
 />&ngsp;<span class="bx-lb-origin" [attr.title]="w.from">{{ w.from }}</span
                      >&ngsp;<span class="bx-lb-word bx-lb-split" [attr.title]="reason(w.why, w)">
                        <span class="bx-lb-why">{{ w.why }}</span>
                        @if (w.failedChecks?.length) {
                          &ngsp;<span class="bx-lb-checked"
                            >· <span class="bx-sr-only">{{ words().failedChecks }}</span>&ngsp;<ng-container
                              *ngTemplateOutlet="checks; context: { $implicit: w.failedChecks }"
                          /></span>
                        }
                      </span>
                    </li>
                  }
                </ul>
                <ng-container *ngTemplateOutlet="moreRows; context: { $implicit: l.waiting, key: 'l:' + l.id }" />
              }
              <ng-container *ngTemplateOutlet="back; context: { $implicit: l.id }" />
            </section>
            @if (l.queues.length && phone()) {
              <p class="bx-lb-from">
                <span aria-hidden="true">↑</span>&ngsp;{{ words().fedBy }} {{ l.queues.join(', ') }}
              </p>
            }
          </li>
        }
      </ul>
      </div>
      <svg class="bx-lb-arrows" [attr.data-quiet]="river?.arrowsQuiet() ? '' : null">
        @for (a of arrows(); track a.key) {
          <!-- F-098: in a river each arrow is a button, as a dependency line is. -->
          <g
            [attr.role]="river ? 'button' : null"
            [attr.tabindex]="river ? 0 : null"
            [attr.aria-hidden]="river ? null : true"
            [attr.aria-label]="river ? arrowName(a) : null"
            [attr.aria-pressed]="river ? river.arrowSelected('up ' + a.key) : null"
            (keydown.space)="$event.preventDefault()"
            [attr.data-colour]="a.colour" [attr.data-line]="'up ' + a.key" [attr.data-look]="river?.arrowLook('up ' + a.key)">
            @if (a.edge) {
              <path class="bx-lb-edge" [attr.d]="a.edge" />
            }
            <path
              [attr.data-arrow]="a.kind"
              [attr.data-from]="a.from"
              [attr.data-to]="a.to"
              [attr.d]="a.d"
            />
            <path class="bx-lb-hit" [attr.d]="a.d" />
            <polygon [attr.points]="a.head" />
            @for (n of a.nodes; track $index) {
              <circle r="3" [attr.cx]="n[0]" [attr.cy]="n[1]" />
            }
          </g>
        }
      </svg>
    }
    <ng-template #prList let-t let-failed="failed">
                    <ul class="bx-lb-list">
                      @for (pr of failed ? failedPrs(t) : prsOf(t); track pr.label) {
                        <li class="bx-lb-row" [attr.data-state]="pr.state">
                          <bx-icon [name]="icon(pr.state)" />&ngsp;<ng-container
 *ngTemplateOutlet="prLabel; context: { $implicit: pr }"
 />&ngsp;
                          @if (!failed) {
                            <span class="bx-lb-origin" [attr.title]="pr.from">{{ pr.from }}</span>&ngsp;
                          }
                          <span class="bx-lb-word" [attr.title]="pr.failedChecks?.length ? reason('', pr) : prWord(pr)">
                            @if (pr.failedChecks?.length) {
                              <span class="bx-sr-only">{{ words().failedChecks }}</span>&ngsp;<ng-container *ngTemplateOutlet="checks; context: { $implicit: pr.failedChecks }" />
                            } @else {
                              {{ prWord(pr) }}
                            }
                          </span>
                        </li>
                      }
                    </ul>
      @if (!failed) {
      <ng-container *ngTemplateOutlet="moreRows; context: { $implicit: t.prs, key: 't:' + t.id }" />
      }
    </ng-template>
    <ng-template #moreRows let-list let-key="key" let-chips="chips">
      @if (list.length > (chips ? chipCap : cap)) {
        <button
          type="button"
          class="bx-lb-more"
          [attr.aria-expanded]="opened().has(key)"
          [attr.aria-label]="chips && !opened().has(key) ? moreWord(list, chipCap) : null"
          (click)="toggleRows(key)"
        >
          @if (opened().has(key)) {
            {{ words().less }}
          } @else {
            {{ chips ? '+' + (list.length - chipCap) : moreWord(list, cap) }}
          }
        </button>
      }
    </ng-template>
    <ng-template #back let-id>
      @for (r of returnWords(id); track $index) {
        <p class="bx-lb-return" [class.bx-sr-only]="r.quiet" [attr.title]="r.text">{{ r.text }}</p>
      }
    </ng-template>
    <ng-template #marked let-mark>
      @if (mark) {
        <span class="bx-lb-mark" aria-hidden="true">{{ mark }}</span>&ngsp;
      }
    </ng-template>
    <!-- F-033-T54: as a batch's Stack toggle; the host keeps the state. -->
    <ng-template #stack let-id let-name="name">
      @if (stackable()) {
        &ngsp;<button
          type="button"
          class="bx-lb-stack"
          [attr.aria-pressed]="isStacked(id)"
          [attr.aria-label]="words().stack + ' ' + name"
          [attr.title]="words().stack + ' ' + name"
          (click)="stackToggle.emit(id)"
        >
          <bx-icon name="copy" />
        </button>
      }
    </ng-template>
    <ng-template #checks let-list>
      @for (c of list; track c.name ?? c; let last = $last) {
        @if (c.href && isLink(c.href)) {
          <a class="bx-lb-run" [href]="c.href" target="_blank" rel="noopener"
            >{{ c.name }}<span class="bx-sr-only"> {{ words().newTab }}</span></a
          >
        } @else {
          <span>{{ c.name ?? c }}</span>
        }
        @if (!last) {
          <span>,</span>&ngsp;
        }
      }
    </ng-template>
    <ng-template #prLabel let-pr let-title="title">
      @if (pr.href && isLink(pr.href)) {
        <a
          class="bx-lb-label"
          [href]="pr.href"
          [attr.title]="title ?? pr.label"
          target="_blank"
          rel="noopener"
          >{{ pr.label }}<span class="bx-sr-only"> {{ words().newTab }}</span></a
        >
      } @else {
        <span class="bx-lb-label" [attr.title]="title ?? pr.label">{{ pr.label }}</span>
      }
    </ng-template>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
    }
    /* The river's own columns: the same width and gap, however many repositories there are. */
    .bx-lb-board {
      display: grid;
      /* Outside a river the widest column, or an even share. */
      grid-template-columns: repeat(
        var(--bx-lb-count),
        var(--bx-rv-column, minmax(0, var(--bx-river-column)))
      );
      grid-template-rows: auto auto;
      column-gap: var(--bx-rv-gap, var(--bx-river-gap));
      margin: 0;
      margin-inline-start: var(--bx-rv-rail, 0);
      padding: 0;
      /* Room for one lane per lander, then the now line. */
      padding-block-end: calc(
        ${LANE_FIRST}px + ${LANE_STEP}px * var(--bx-lb-count) + ${RETURN_LANE}px * var(--bx-lb-returns, 0)
      );
      list-style: none;
    }
    .bx-lb-repo {
      display: grid;
      grid-row: span 2;
      grid-template-rows: subgrid;
      row-gap: var(--bx-space-6);
      min-inline-size: 0;
    }
    .bx-lb-trains {
      position: relative;
      align-self: end;
      display: grid;
      gap: var(--bx-space-2);
      min-inline-size: 0;
    }
    .bx-lb-card {
      position: relative;
      box-sizing: border-box;
      display: grid;
      align-content: start;
      gap: var(--bx-space-1);
      min-inline-size: 0;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    .bx-lb-lander {
      align-self: end;
      border-block-end: calc(var(--bx-line-width) * 3) solid var(--bx-accent);
    }
    .bx-lb-train[data-state='passed'] {
      border-color: var(--bx-ok);
    }
    .bx-lb-train[data-state='running'] {
      border-color: var(--bx-accent);
    }
    .bx-lb-train[data-state='failed'] {
      border-color: var(--bx-danger);
    }
    .bx-lb-card[data-empty] {
      border-style: dashed;
    }
    /* In the river's time rail, when it has one. */
    .bx-lb-rowname {
      position: absolute;
      inset-block-start: var(--bx-space-2);
      inset-inline-end: 100%;
      inline-size: var(--bx-rv-rail, 0);
      overflow: hidden;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-lb-head,
    .bx-lb-name,
    .bx-lb-from,
    .bx-lb-reason {
      margin: 0;
    }
    .bx-lb-head,
    .bx-lb-row {
      display: flex;
      align-items: baseline;
      gap: var(--bx-space-1);
      min-inline-size: 0;
      white-space: nowrap;
    }
    .bx-lb-name,
    .bx-lb-label {
      overflow: hidden;
      font-weight: var(--bx-font-weight-bold);
      text-overflow: ellipsis;
    }
    .bx-lb-head > .bx-lb-name {
      flex: none;
      max-inline-size: 75%;
    }
    .bx-lb-meta {
      flex: 1;
      overflow: hidden;
      color: var(--bx-text-muted);
      text-align: end;
      text-overflow: ellipsis;
    }
    /* F-033-T55: a lander's long name gives way (its title has it whole); how many wait is never cut. */
    .bx-lb-card:not(.bx-lb-train) > .bx-lb-head > .bx-lb-name {
      flex: 0 1 auto;
      max-inline-size: none;
    }
    .bx-lb-card:not(.bx-lb-train) > .bx-lb-head > .bx-lb-meta {
      flex: 1 0 auto;
    }
    .bx-lb-train .bx-lb-meta,
    .bx-lb-split {
      display: flex;
      justify-content: flex-end;
      gap: var(--bx-space-1);
      min-inline-size: 0;
    }
    .bx-lb-train .bx-lb-meta {
      gap: 2px;
    }
    .bx-lb-head:has(.bx-lb-stack) {
      align-items: center;
    }
    .bx-lb-checks,
    .bx-lb-why {
      overflow: hidden;
      min-inline-size: 0;
      text-overflow: ellipsis;
    }
    .bx-lb-time {
      flex: none;
    }
    .bx-lb-checked {
      flex: none;
      max-inline-size: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* A queue's column: "12/14"; a screen reader still hears the words. */
    .bx-lb-train {
      container-type: inline-size;
    }
    @container (max-width: 17rem) {
      .bx-lb-checks[data-short]::before {
        content: attr(data-short);
        content: attr(data-short) / '';
      }
      .bx-lb-checks[data-short] > span {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    }
    /* F-033-T55: narrower still beside a Stack button: the count and the finish time closer together, with no dot. */
    @container (max-width: 14.8rem) {
      .bx-lb-head:has(.bx-lb-stack) {
        gap: 2px;
      }
      .bx-lb-head:has(.bx-lb-stack) > .bx-lb-meta {
        gap: 3px;
        font-size: var(--bx-font-size-xs);
        /* What does not fit, in a wide font or with a long number, wraps out of the line whole: the finish time. */
        flex-wrap: wrap;
        block-size: 1lh;
      }
      .bx-lb-head:has(.bx-lb-stack) .bx-lb-checks {
        flex: none;
      }
      .bx-lb-head:has(.bx-lb-stack) .bx-lb-checks + .bx-lb-time > .bx-lb-dot {
        display: none;
      }
    }
    /* At the least column width the count comes before the mark, which the lander under the train shows too. */
    @container (max-width: 13rem) {
      .bx-lb-head:has(.bx-lb-stack):has(.bx-lb-checks + .bx-lb-time) > .bx-lb-name {
        font-size: var(--bx-font-size-xs);
      }
      .bx-lb-head:has(.bx-lb-stack):has(.bx-lb-checks + .bx-lb-time) .bx-lb-mark {
        display: none;
      }
    }
    .bx-lb-from,
    .bx-lb-origin,
    .bx-lb-reason {
      color: var(--bx-text-muted);
    }
    .bx-lb-list {
      display: grid;
      min-inline-size: 0;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .bx-lb-row {
      --bx-icon-size: 1em;
      font-size: var(--bx-font-size-xs);
    }
    .bx-lb-row bx-icon {
      flex: none;
      align-self: center;
    }
    .bx-lb-label {
      flex: none;
      max-inline-size: 100%;
    }
    /* B-121: three chips with four digits and "+N" in one row of a queue's column. "+N" keeps its place on the first
       row whatever the font: a chip with no room left goes below. */
    .bx-lb-chiprow,
    .bx-lb-chips {
      display: flex;
      gap: 3px;
    }
    /* All of them shown: "show less" stands under them. */
    .bx-lb-chiprow:has(> [aria-expanded='true']) {
      display: grid;
    }
    .bx-lb-chips {
      flex-wrap: wrap;
      min-inline-size: 0;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .bx-lb-chiprow > .bx-lb-more {
      flex: none;
      min-inline-size: 24px;
      text-align: center;
    }
    .bx-lb-chip {
      --bx-icon-size: 1em;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 1px;
      max-inline-size: 100%;
      min-block-size: 24px;
      padding-inline: 2px;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      font-size: var(--bx-font-size-xs);
    }
    .bx-lb-chip[data-state='passed'] {
      border-color: var(--bx-ok);
    }
    .bx-lb-chip[data-state='running'] {
      border-color: var(--bx-accent);
    }
    .bx-lb-chip:is([data-state='failed'], [data-state='sent-back']) {
      border-color: var(--bx-danger);
    }
    .bx-lb-chip.bx-lb-chip[data-nobody] {
      border: var(--bx-line-width) dashed var(--bx-danger);
    }
    .bx-lb-return {
      margin: 0;
      overflow-wrap: anywhere;
      color: var(--bx-danger);
      font-size: var(--bx-font-size-xs);
    }
    .bx-lb-stack {
      flex: none;
      margin-inline-start: auto;
      display: inline-grid;
      place-items: center;
      align-self: center;
      inline-size: 24px;
      block-size: 24px;
      padding: 0;
      border: var(--bx-line-width) solid var(--bx-control-border, var(--bx-border));
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface);
      color: var(--bx-text-muted);
      cursor: pointer;
    }
    .bx-lb-stack[aria-pressed='true'] {
      border-color: var(--bx-accent);
      color: var(--bx-accent);
    }
    .bx-lb-more {
      justify-self: start;
      min-block-size: 24px;
      padding: 0;
      border: none;
      background: none;
      color: var(--bx-text-muted);
      font: inherit;
      font-size: var(--bx-font-size-xs);
      cursor: pointer;
    }
    .bx-lb-origin {
      flex: 1 1 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-lb-word {
      flex: 0 1 auto;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-lb-failed {
      margin: 0;
      overflow-wrap: anywhere;
      color: var(--bx-danger);
      font-size: var(--bx-font-size-xs);
    }
    /* A 24 px target; the rows then stand on each other. */
    a.bx-lb-label {
      min-inline-size: 24px;
      color: var(--bx-text);
      line-height: 24px;
    }
    .bx-lb-run {
      display: inline-block;
      min-inline-size: 24px;
      color: inherit;
      line-height: 24px;
    }
    .bx-lb-list:has(a) {
      gap: 0;
    }
    .bx-lb-train-open {
      min-block-size: 24px;
      padding: 0;
      border: none;
      background: none;
      color: var(--bx-text);
      font: inherit;
      font-weight: var(--bx-font-weight-bold);
      cursor: pointer;
    }
    :is(.bx-lb-train-open, .bx-lb-more):hover {
      text-decoration: underline;
    }
    /* F-098: Chromium draws its own box around a clicked line too; the mark is for the keyboard. */
    [data-line]:focus:not(:focus-visible) {
      outline: none;
    }
    :is(.bx-lb-train-open, .bx-lb-more, .bx-lb-stack):focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    :is(.bx-lb-row, .bx-lb-chip)[data-state='passed'] :is(bx-icon, .bx-lb-word) {
      color: var(--bx-ok);
    }
    :is(.bx-lb-row, .bx-lb-chip)[data-state='running'] :is(bx-icon, .bx-lb-word) {
      color: var(--bx-accent);
    }
    :is(.bx-lb-row, .bx-lb-chip):is([data-state='failed'], [data-state='sent-back']) :is(bx-icon, .bx-lb-word) {
      color: var(--bx-danger);
    }
    :is(.bx-lb-row, .bx-lb-chip)[data-state='waiting'] :is(bx-icon, .bx-lb-word) {
      color: var(--bx-text-muted);
    }
    /* F-033-T51: a phone: the queues under the card in words, a train's PRs on running lines. */
    :host([data-phone]) {
      display: grid;
      gap: var(--bx-space-2);
    }
    :host([data-phone]) .bx-lb-board {
      padding-block-end: var(--bx-space-3);
    }
    :host([data-phone]) .bx-lb-repo {
      grid-row: auto;
      grid-template-rows: none;
      row-gap: 0;
    }
    :host([data-phone]) .bx-lb-lander {
      margin-block-start: var(--bx-space-6);
    }
    :host([data-phone]) .bx-lb-from {
      padding-block-start: var(--bx-space-1);
      overflow-wrap: anywhere;
      color: var(--bx-accent);
      font-size: var(--bx-font-size-sm);
      text-align: center;
    }
    :host([data-phone]) .bx-lb-train .bx-lb-list {
      display: flex;
      flex-wrap: wrap;
      column-gap: var(--bx-space-3);
    }
    :host([data-phone]) .bx-lb-train .bx-lb-row {
      max-inline-size: 100%;
    }
    :host([data-phone]) .bx-lb-train .bx-lb-origin {
      flex: 0 1 auto;
    }
    /* Over the now line, down to the queue heads. */
    .bx-lb-arrows {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      overflow: visible;
      pointer-events: none;
    }
    .bx-lb-arrows g {
      --bx-lb-line: var(--bx-accent);
      fill: var(--bx-lb-line);
      stroke: var(--bx-lb-line);
    }
    .bx-lb-arrows g[data-colour='1'] {
      --bx-lb-line: var(--bx-series-blue);
    }
    .bx-lb-arrows g[data-colour='2'] {
      --bx-lb-line: var(--bx-series-green);
    }
    .bx-lb-arrows g[data-colour='3'] {
      --bx-lb-line: var(--bx-series-violet);
    }
    .bx-lb-arrows g[data-colour='4'] {
      --bx-lb-line: var(--bx-series-orange);
    }
    .bx-lb-arrows path {
      fill: none;
      stroke-width: calc(var(--bx-line-width) * 2);
    }
    /* F-033-T55: where two projects' lines cross, the one under shows a gap, so the crossing never looks like a node. */
    .bx-lb-arrows .bx-lb-edge {
      stroke: var(--bx-surface);
      stroke-width: calc(var(--bx-line-width) * 6);
    }
    .bx-lb-arrows .bx-lb-hit {
      stroke: transparent;
      stroke-width: 12;
      pointer-events: stroke;
    }
    /* All together, so that arrows on one way are no brighter than one. */
    .bx-lb-arrows[data-quiet],
    .bx-lb-arrows:not([data-quiet]) [data-look='quiet'] {
      opacity: 0.25;
    }
    .bx-lb-arrows [data-look='lit'] [data-arrow] {
      stroke-width: calc(var(--bx-line-width) * 3);
    }
    .bx-lb-arrows :is(polygon, circle) {
      stroke: none;
    }
  `,
})
export class BxLandingBoard {
  /** One lander per repository with a lander running, left to right; a repository with none is left out. */
  readonly landers = input<readonly LandingLander[]>([]);
  readonly labels = input<Partial<LandingBoardLabels>>({});
  /** The heading level of each repository's name, 2 to 6: one below the heading the board sits under. */
  readonly headingLevel = input<CardHeadingLevel, unknown>(4, { transform: toHeadingLevel });
  /** F-033-T50: each train's name is a button that emits `trainOpen`; off, a train has nothing to focus. */
  readonly trainDetails = input(false, { transform: booleanAttribute });
  /**
   * F-033-T54: the landers and trains drawn in full, each PR on a row of its own: every card, or the lander and train
   * ids listed; the others are compact (a lander's PRs as chips, of a train only what failed).
   */
  readonly stacked = input<boolean | readonly string[]>(true);
  /** F-033-T54: a Stack button on each card, which emits `stackToggle`; the host changes `stacked`. */
  readonly stackable = input(false, { transform: booleanAttribute });
  /** F-033-T54: a card's Stack button, with the lander's or the train's id. */
  readonly stackToggle = output<string>();
  /** A train's button was pressed: the host shows its details, such as a `bx-train-panel`. */
  readonly trainOpen = output<LandingTrain>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly river = inject(BxRiver, { optional: true });
  private readonly resized = signal(0);
  protected readonly arrows = signal<readonly DrawnArrow[]>([]);

  protected readonly words = computed<LandingBoardLabels>(() => ({
    ...DEFAULT_LABELS,
    ...this.labels(),
  }));
  private readonly riverQueues = computed(
    () => new Set(this.river?.queues().map((q) => (typeof q === 'string' ? q : q.name))),
  );

  /** F-033-T51: in a river as narrow as a phone, one repository at a time. */
  protected readonly phone = computed(() => this.river?.narrow() ?? false);
  protected readonly panelId = `bx-landing-board-${boards++}`;
  protected readonly tabList = viewChild<BxTabs>('landerTabs');
  protected readonly tabs = computed(() =>
    this.landers().map((l) => {
      const name = l.mark ? `${l.mark} ${l.repository}` : l.repository;
      return {
        id: l.id,
        controls: this.panelId,
        ...(l.trains.some((t) => t.state === 'failed')
          ? { label: `${name} ✗`, note: this.words().states.failed ?? 'failed' }
          : { label: name }),
      };
    }),
  );
  /** The repository shown on a phone: the one chosen while it is there, else the first. */
  protected readonly tab = linkedSignal<readonly LandingLander[], string>({
    source: this.landers,
    computation: (landers, before) =>
      (landers.find((l) => l.id === before?.value) ?? landers[0])?.id ?? '',
  });
  protected readonly drawn = computed(() =>
    this.phone() ? this.landers().filter((l) => l.id === this.tab()) : this.landers(),
  );

  constructor() {
    const river = this.river;
    if (river) {
      effect(() => river.board.set(this.landers().length > 0));
      effect(() =>
        river.boardTrains.set(new Set(this.landers().flatMap((l) => l.trains.map((t) => t.id)))),
      );
      effect(() =>
        river.boardColumns.set(
          new Map(
            this.drawn().flatMap((l, i) =>
              [l.id, ...l.trains.map((t) => t.id)].map((id) => [id, i]),
            ),
          ),
        ),
      );
      effect(() =>
        river.boardLines.set(
          new Map(
            this.drawn().flatMap((l): [string, LineWhy][] => [
              ...l.queues.map((q): [string, LineWhy] => [
                `up ${q}>${l.id}`,
                { way: `up>${l.id}`, reason: l.queueReasons?.[q] },
              ]),
              [`up >${l.id}`, { way: `train>${l.id}`, reason: l.trainReason }],
            ]),
          ),
        ),
      );
      inject(DestroyRef).onDestroy(() => {
        river.boardLines.set(new Map());
        river.boardColumns.set(new Map());
        river.board.set(null);
        river.boardTrains.set(new Set());
      });
    }
    effect((onCleanup) => {
      this.drawn();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.resized.update((n) => n + 1));
      observer.observe(this.host);
      const area = this.host.closest('.bx-rv');
      if (area) observer.observe(area);
      onCleanup(() => observer.disconnect());
    });
    afterRenderEffect({
      earlyRead: () => {
        this.resized();
        this.labels();
        // What moves the river's columns without changing its size.
        this.river?.queues();
        this.river?.batches();
        this.river?.returnLanes();
        this.river?.allLines();
        return this.measure(this.drawn());
      },
      write: (arrows) => this.arrows.set(arrows()),
    });
  }

  /** F-033-T55: what went back from a card, in words: a screen reader's only while its line says it. */
  protected returnWords(id: string): { readonly text: string; readonly quiet: boolean }[] {
    return (this.river?.returnsFrom(id) ?? []).map(({ of, drawn }) => ({
      text: this.words()
        [of.to ? 'fixedIn' : of.outside ? 'outside' : 'nobody'].replace('{what}', of.what)
        .replace('{batch}', of.to?.label ?? ''),
      quiet: drawn,
    }));
  }

  /** F-098: an arrow's name: from a queue to its lander, or from a lander to its trains. */
  protected arrowName(a: DrawnArrow): string {
    const lander = this.landers().find((l) => l.id === a.to)?.repository ?? a.to;
    const [from, to] = a.from === null ? [lander, this.words().trains] : [a.from, lander];
    return this.river!.lineName(from, to, `up ${a.key}`);
  }

  /** Whether a waiting PR was sent back and is not known to be fixed anywhere. */
  protected nobodyOn(lander: string, pr: string): boolean {
    return (this.river?.returnsFrom(lander) ?? []).some(
      ({ of }) => of.what === pr && !of.to && !of.outside,
    );
  }

  /** Whether the river draws every queue of this lander, so that the arrows say what feeds it. */
  protected shown(l: LandingLander): boolean {
    return !this.phone() && l.queues.every((q) => this.riverQueues().has(q));
  }

  /** The arrows on the cards' and the queue heads' boxes, in the board's own coordinates. */
  private measure(landers: readonly LandingLander[]): DrawnArrow[] {
    const origin = this.host.getBoundingClientRect();
    if (!origin.width) return [];
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return {
        x: (r.left + r.right) / 2 - origin.left,
        width: r.width,
        top: r.top - origin.top,
        bottom: r.bottom - origin.top,
      };
    };
    const heads = new Map<string, QueuePlace>();
    for (const head of this.host.closest('.bx-rv')?.querySelectorAll('.bx-rv-head') ?? [])
      heads.set(head.getAttribute('data-queue')!, box(head));
    const repos = [...this.host.querySelectorAll('.bx-lb-repo')];
    const cards = repos.map((r) => box(r.querySelector('.bx-lb-lander')!));
    const arrows = landingArrows(
      cards.map((c, i) => ({ x: c.x, bottom: c.bottom, queues: landers[i]!.queues })),
      heads,
    );
    const nodes = landers.map((_, j) =>
      lineNodes(arrows.filter((a) => a.lander === j).map((a) => a.points)),
    );
    // Down to under the last lane: the now line stays whole.
    const under =
      Math.max(0, ...cards.map((c) => c.bottom)) + LANE_FIRST + LANE_STEP * landers.length;
    const feeds = arrows.map((a, i): DrawnArrow => ({
      key: `${a.queue}>${landers[a.lander]!.id}`,
      kind: 'queue',
      from: a.queue,
      to: landers[a.lander]!.id,
      colour: a.lander % COLOURS,
      ...path(a.points, nodes[a.lander]),
      // Under all of its lander's lines, with the first of them: it cuts the others' lines, not their joins.
      edge:
        arrows[i - 1]?.lander === a.lander
          ? undefined
          : arrows
              .filter((o) => o.lander === a.lander)
              .map((o) =>
                linePath(
                  o.points.map(([x, y]): LinePoint => [x, Math.min(y, under)]),
                  nodes[o.lander]!,
                ),
              )
              .join(''),
      // Drawn with the last of its lines, over them all.
      nodes: arrows[i + 1]?.lander === a.lander ? [] : nodes[a.lander]!,
    }));
    const lands = cards.map((c, i): DrawnArrow => ({
      key: `>${landers[i]!.id}`,
      kind: 'train',
      from: null,
      to: landers[i]!.id,
      colour: i % COLOURS,
      ...path([
        [c.x, c.top],
        [c.x, box(repos[i]!.querySelector('.bx-lb-trains')!).bottom],
      ]),
    }));
    return [...feeds, ...lands];
  }

  /** Puts focus back on a train's button, as the host's train panel closes (as `bx-river`'s `focusTrain`). */
  focusTrain(id: string): void {
    this.host
      .querySelector<HTMLElement>(`[data-train-id="${CSS.escape(id)}"] .bx-lb-train-open`)
      ?.focus();
  }

  protected icon(state: LandingWaitingState): IconName {
    return state === 'sent-back' ? state : riverPrIcon(state);
  }
  protected readonly isLink = isLink;

  /** A row's reason in full, for the title of a cut one: `why`, then the failed checks. */
  protected reason(why: string, of: { readonly failedChecks?: readonly LandingCheck[] }): string {
    const names = (of.failedChecks ?? []).map(checkName).join(', ');
    return [why, names && `${this.words().failedChecks} ${names}`].filter((w) => w).join(' · ');
  }

  /** A train's failed checks that none of its PRs names. */
  protected unnamedChecks(t: LandingTrain): readonly LandingCheck[] {
    const named = new Set(t.prs.flatMap((p) => p.failedChecks ?? []).map(checkName));
    return (t.failedChecks ?? []).filter((c) => !named.has(checkName(c)));
  }

  protected isStacked(id: string): boolean {
    const stacked = this.stacked();
    return typeof stacked === 'boolean' ? stacked : stacked.includes(id);
  }

  protected failedPrs(t: LandingTrain): readonly LandingPr[] {
    return t.prs.filter(needsWork);
  }

  /** A chip's words beside its PR: where it comes from and why it waits. */
  protected chipWords(w: LandingWaiting): string {
    return [w.from, this.reason(w.why, w)].filter(Boolean).join(' · ');
  }

  protected chipTitle(w: LandingWaiting): string {
    return `${w.label} · ${this.chipWords(w)}`;
  }

  protected readonly chipCap = CHIPS;
  protected readonly cap = ROWS;
  /** The long lists shown whole, by lander or train. */
  protected readonly opened = signal<ReadonlySet<string>>(new Set());

  protected toggleRows(key: string): void {
    this.opened.update((open) => {
      const next = new Set(open);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  /** The first rows of a long list, in its order; failed ones and those sent back come before the others. */
  protected capped<T extends { readonly state?: LandingWaitingState }>(
    list: readonly T[],
    key: string,
    cap = ROWS,
  ): readonly T[] {
    if (list.length <= cap || this.opened().has(key)) return list;
    const kept = new Set(
      [...list.filter(needsWork), ...list.filter((p) => !needsWork(p))].slice(0, cap),
    );
    return list.filter((p) => kept.has(p));
  }

  /** A train's PRs, typed for the template that lists them. */
  protected prsOf(t: LandingTrain): readonly LandingPr[] {
    return this.capped(t.prs, 't:' + t.id);
  }

  protected moreWord(
    list: readonly { readonly state?: LandingWaitingState }[],
    cap: number,
  ): string {
    const more = this.words().more.replace('{count}', String(list.length - cap));
    // The failed ones take the shown rows first.
    const bad = list.filter(needsWork).length - cap;
    if (bad <= 0) return more;
    const word = this.words()[bad === 1 ? 'needsWork' : 'needWork'];
    return `${more} · ${word.replace('{count}', String(bad))}`;
  }

  /** A folded train's PRs in one line: how many, and the places they come from. */
  protected prsText(t: LandingTrain): string {
    const n = t.prs.length;
    const count = this.words()[n === 1 ? 'prCount' : 'prsCount'].replace('{count}', String(n));
    const from = [...new Set(t.prs.flatMap((p) => p.from ?? []))].join(', ');
    return from ? `${count} · ${this.words().from} ${from}` : count;
  }

  protected readonly tone = TRAIN_TONE;

  protected waitingWord(count: number): string {
    return this.words().waitingCount.replace('{count}', String(count));
  }

  protected passedJobs(t: LandingTrain): number {
    return t.jobs?.filter((j) => j.state === 'passed').length ?? 0;
  }

  protected checksWord(t: LandingTrain): string {
    return this.words()
      .checksOf.replace('{done}', String(this.passedJobs(t)))
      .replace('{total}', String(t.jobs!.length));
  }

  /** Whether a train's checks are counted, passed of all: not once one failed, nor with no jobs given. */
  private counted(t: LandingTrain): boolean {
    return !!t.jobs?.length && t.state !== 'failed' && !t.failedChecks?.length;
  }

  /** Beside a train's name: its checks, how many failed, or its state. */
  protected checksOrState(t: LandingTrain): string {
    if (this.counted(t)) return this.checksWord(t);
    const failed = t.failedChecks?.length;
    if (!failed) return this.words().states[t.state] ?? t.state;
    const word = this.words()[failed === 1 ? 'checkFailed' : 'checksFailed'];
    return word.replace('{count}', String(failed));
  }

  /** The checks on a narrow card: "12/14", or "✗ 1" with one failed. */
  protected checksShort(t: LandingTrain): string | null {
    if (this.counted(t)) return `${this.passedJobs(t)}/${t.jobs!.length}`;
    return t.failedChecks?.length ? `✗ ${t.failedChecks.length}` : null;
  }

  protected trainWord(t: LandingTrain): string {
    return [this.checksOrState(t), t.expectedMerge].filter((w) => w).join(' · ');
  }

  protected prWord(pr: LandingPr): string {
    return riverPrWord(pr, this.words().states, this.words().checksOf);
  }
}
