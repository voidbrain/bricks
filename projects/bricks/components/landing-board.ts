import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import type { CardHeadingLevel } from './card';
import { isLink } from './edit-table';
import { BxIcon } from './icon';
import {
  riverPrIcon,
  riverPrWord,
  type RiverCheckState,
  type RiverJobState,
  type RiverPrCell,
  type RiverTrain,
} from './river';

/** A PR a lander waits on, and why, in the host's words ("checks running"). */
export interface LandingWaiting {
  readonly label: string;
  readonly why: string;
  /** F-033-T50: the PR's address: an http or https one makes its label a link that opens a new tab. */
  readonly href?: string;
  /** F-033-T50: the checks that failed, by name, said after `why` with `labels.failedChecks`. */
  readonly failedChecks?: readonly string[];
}

/** One PR of a train on the board (F-033-T50): a `RiverPrCell` that can name its failed checks. */
export interface LandingPr extends RiverPrCell {
  readonly failedChecks?: readonly string[];
}

/** A train on the board (F-033-T50): a `RiverTrain` that, with its PRs, can name its failed checks. */
export interface LandingTrain extends RiverTrain {
  readonly prs: readonly LandingPr[];
  readonly failedChecks?: readonly string[];
}

/**
 * One repository with a lander running (F-033-T43): the PRs it waits on, the queues its PRs came from, and the
 * trains it has in flight (a `LandingTrain` each). With no train, `noTrain` says why, in the host's words.
 */
export interface LandingLander {
  readonly id: string;
  readonly repository: string;
  /** Names of the queues whose PRs went to this lander (many to many with the board's `queues`). */
  readonly queues: readonly string[];
  readonly waiting: readonly LandingWaiting[];
  readonly trains: readonly LandingTrain[];
  /** Said while `trains` is empty ("no train yet: 5 PRs waiting on checks"). */
  readonly noTrain: string;
}

/** The board's own words (English by default); every other word comes from the host's data. */
export interface LandingBoardLabels {
  readonly board: string;
  readonly queues: string;
  readonly landers: string;
  readonly trains: string;
  /** Before a lander's queues: "fed by". */
  readonly fedBy: string;
  readonly waitingOn: string;
  readonly states: Partial<Record<RiverCheckState, string>>;
  readonly checksOf: string;
  readonly jobs: Partial<Record<RiverJobState, string>>;
  /** Before the names of failed checks, `{checks}` filled in. */
  readonly failedChecks: string;
  /** Said after a PR link, which opens in a new tab. */
  readonly newTab: string;
  /** Said after a train's label on the button that opens its details. */
  readonly details: string;
}

const DEFAULT_LABELS: LandingBoardLabels = {
  board: 'Landing board',
  queues: 'Queues',
  landers: 'Landers',
  trains: 'Trains',
  fedBy: 'fed by',
  waitingOn: 'Waiting on',
  states: { passed: 'passed', running: 'running', waiting: 'waiting', failed: 'failed' },
  checksOf: 'checks {done} of {total}',
  jobs: {},
  failedChecks: 'failed checks: {checks}',
  newTab: 'opens in a new tab',
  details: 'details',
};

/**
 * The landing board (F-033-T43, owner layout 2026-12-18): under the queues, a row of landers and a row of trains,
 * one card per repository that has a lander running, each train card in the same column under its lander. Arrows
 * run from each queue to the landers its PRs went to (many to many) and from each lander straight down to its
 * trains. A repository with no lander shows neither card. Where the board is narrower than 40rem the columns
 * stack, the arrows go and each lander says "fed by" its queues in words. F-033-T50: a PR with an http or https
 * `href` is a link, `failedChecks` are named after the state, and with `trainDetails` each train opens its details.
 */
@Component({
  selector: 'bx-landing-board',
  imports: [NgTemplateOutlet, BxIcon],
  host: { role: 'group', '[attr.aria-label]': 'words().board' },
  template: `
    @if (landers().length) {
      <div class="bx-lb-queues" aria-hidden="true" [style.--bx-lb-count]="queues().length">
        @for (q of queues(); track q) {
          <span class="bx-lb-queue">{{ q }}</span>
        }
      </div>
      <svg class="bx-lb-arrows" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        @for (a of arrows(); track a.key) {
          <line [attr.x1]="a.x1" y1="0" [attr.x2]="a.x2" y2="10" />
        }
      </svg>
      <ul class="bx-lb-board" [style.--bx-lb-count]="landers().length">
        @for (l of landers(); track l.id) {
          <li class="bx-lb-repo" [attr.data-repo]="l.id">
            <section
              class="bx-lb-card"
              data-row="landers"
              role="group"
              [attr.aria-label]="words().landers + ' · ' + l.repository"
            >
              <p class="bx-lb-name" role="heading" [attr.aria-level]="headingLevel()">
                {{ l.repository }}
              </p>
              @if (l.queues.length) {
                <p class="bx-lb-from">{{ words().fedBy }} {{ l.queues.join(', ') }}</p>
              }
              @if (l.waiting.length) {
                <p class="bx-lb-sub">{{ words().waitingOn }}</p>
                <ul class="bx-lb-list">
                  @for (w of l.waiting; track $index) {
                    <li>
                      <ng-container *ngTemplateOutlet="prLabel; context: { $implicit: w }" />
                      &ngsp;<span class="bx-lb-sep" aria-hidden="true">·</span>&ngsp;
                      <span>{{ w.why }}</span>
                      <ng-container *ngTemplateOutlet="failed; context: { $implicit: w }" />
                    </li>
                  }
                </ul>
              }
            </section>
            <section
              class="bx-lb-card bx-lb-trains"
              data-row="trains"
              role="group"
              [attr.data-empty]="l.trains.length ? null : ''"
              [attr.aria-label]="words().trains + ' · ' + l.repository"
            >
              @for (t of l.trains; track t.id) {
                <div class="bx-lb-train" [attr.data-train-id]="t.id" [attr.data-state]="t.state">
                  <p class="bx-lb-train-head">
                    <bx-icon [name]="icon(t.state)" />&ngsp;
                    @if (trainDetails()) {
                      <button type="button" class="bx-lb-train-open" (click)="trainOpen.emit(t)">
                        <span class="bx-lb-label">{{ t.label }}</span
                        ><span class="bx-sr-only"> {{ words().details }}</span>
                      </button>&ngsp;
                    } @else {
                      <span class="bx-lb-label">{{ t.label }}</span>&ngsp;
                    }
                    <span class="bx-lb-sep" aria-hidden="true">·</span>&ngsp;
                    <span>{{ stateWord(t.state) }}</span>
                    <ng-container *ngTemplateOutlet="failed; context: { $implicit: t }" />
                  </p>
                  <ul class="bx-lb-list">
                    @for (pr of t.prs; track $index) {
                      <li [attr.data-state]="pr.state">
                        <bx-icon [name]="icon(pr.state)" />&ngsp;
                        <ng-container *ngTemplateOutlet="prLabel; context: { $implicit: pr }" />
                        &ngsp;<span class="bx-lb-sep" aria-hidden="true">·</span>&ngsp;
                        <span>{{ prWord(pr) }}</span>
                        <ng-container *ngTemplateOutlet="failed; context: { $implicit: pr }" />
                      </li>
                    }
                  </ul>
                  @if (t.jobs?.length) {
                    <ul class="bx-lb-list bx-lb-jobs">
                      @for (j of t.jobs; track $index) {
                        <li [attr.data-state]="j.state">
                          <span>{{ j.name }}</span>
                          &ngsp;<span class="bx-lb-sep" aria-hidden="true">·</span>&ngsp;
                          <span>{{ words().jobs[j.state] ?? j.state }}</span>
                        </li>
                      }
                    </ul>
                  }
                </div>
              } @empty {
                <p class="bx-lb-none">{{ l.noTrain }}</p>
              }
            </section>
          </li>
        }
      </ul>
    }
    <ng-template #prLabel let-pr>
      @if (pr.href && isLink(pr.href)) {
        <a class="bx-lb-label" [href]="pr.href" target="_blank" rel="noopener"
          >{{ pr.label }}<span class="bx-sr-only"> {{ words().newTab }}</span></a
        >
      } @else {
        <span class="bx-lb-label">{{ pr.label }}</span>
      }
    </ng-template>
    <ng-template #failed let-of>
      @if (of.failedChecks?.length) {
        &ngsp;<span class="bx-lb-sep" aria-hidden="true">·</span>&ngsp;
        <span class="bx-lb-failed">{{ failedText(of.failedChecks) }}</span>
      }
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    .bx-lb-queues {
      display: grid;
      grid-template-columns: repeat(var(--bx-lb-count), minmax(0, 1fr));
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
      text-align: center;
    }
    .bx-lb-arrows {
      display: block;
      inline-size: 100%;
      block-size: var(--bx-space-6);
      stroke: var(--bx-text-muted);
      stroke-width: var(--bx-line-width);
      vector-effect: non-scaling-stroke;
    }
    .bx-lb-arrows line {
      vector-effect: non-scaling-stroke;
    }
    .bx-lb-board {
      display: grid;
      grid-template-columns: repeat(var(--bx-lb-count), minmax(0, 1fr));
      grid-template-rows: auto auto;
      column-gap: var(--bx-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .bx-lb-repo {
      display: grid;
      grid-row: span 2;
      grid-template-rows: subgrid;
      row-gap: var(--bx-space-5);
    }
    .bx-lb-card {
      position: relative;
      box-sizing: border-box;
      display: grid;
      align-content: start;
      gap: var(--bx-space-1);
      padding: var(--bx-space-2) var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      font-size: var(--bx-font-size-sm);
    }
    /* From each lander straight down to its trains. */
    .bx-lb-trains::before {
      content: '';
      position: absolute;
      inset-block-end: 100%;
      inset-inline-start: 50%;
      block-size: var(--bx-space-5);
      border-inline-start: var(--bx-line-width) solid var(--bx-text-muted);
    }
    .bx-lb-trains[data-empty] {
      border-style: dashed;
    }
    .bx-lb-name,
    .bx-lb-sub,
    .bx-lb-from,
    .bx-lb-none,
    .bx-lb-train-head {
      margin: 0;
    }
    .bx-lb-name,
    .bx-lb-label {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-lb-from,
    .bx-lb-sub,
    .bx-lb-none {
      color: var(--bx-text-muted);
    }
    .bx-lb-list {
      display: grid;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .bx-lb-train {
      display: grid;
      gap: var(--bx-space-1);
    }
    .bx-lb-train + .bx-lb-train {
      padding-block-start: var(--bx-space-2);
      border-block-start: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-lb-train-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-lb-sep {
      color: var(--bx-text-muted);
    }
    .bx-lb-failed {
      overflow-wrap: anywhere;
    }
    /* As bx-river's PR links and train heads. */
    a.bx-lb-label {
      color: var(--bx-link, var(--bx-accent));
      text-decoration: none;
    }
    a.bx-lb-label:hover,
    a.bx-lb-label:focus-visible,
    .bx-lb-train-open:hover .bx-lb-label {
      text-decoration: underline;
    }
    .bx-lb-train-open {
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
    .bx-lb-train-open:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    @container (max-width: 40rem) {
      .bx-lb-queues,
      .bx-lb-arrows {
        display: none;
      }
      .bx-lb-board {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: none;
        row-gap: var(--bx-space-3);
      }
      .bx-lb-repo {
        grid-row: auto;
        grid-template-rows: auto auto;
      }
    }
  `,
})
export class BxLandingBoard {
  /** The queues, left to right (their names, as `LandingLander.queues` names them). */
  readonly queues = input<readonly string[]>([]);
  /** One lander per repository with a lander running; a repository with none is left out. */
  readonly landers = input<readonly LandingLander[]>([]);
  readonly labels = input<Partial<LandingBoardLabels>>({});
  /** The heading level of each repository's name: one below the heading the board sits under. */
  readonly headingLevel = input<CardHeadingLevel>(4);
  /** F-033-T50: each train's label is a button that emits `trainOpen`; off, a train has nothing to focus. */
  readonly trainDetails = input(false, { transform: booleanAttribute });
  /** A train's button was pressed: the host shows its details, such as a `bx-train-panel`. */
  readonly trainOpen = output<LandingTrain>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly words = computed<LandingBoardLabels>(() => ({
    ...DEFAULT_LABELS,
    ...this.labels(),
  }));

  /** Each queue to each lander its PRs went to, as lines across a 100 × 10 box: column centres, top to bottom. */
  protected readonly arrows = computed(() => {
    const queues = this.queues();
    const landers = this.landers();
    return landers.flatMap((l, j) =>
      queues.flatMap((q, i) =>
        l.queues.includes(q)
          ? [
              {
                key: `${i}>${j}`,
                x1: ((i + 0.5) / queues.length) * 100,
                x2: ((j + 0.5) / landers.length) * 100,
              },
            ]
          : [],
      ),
    );
  });

  /** Puts focus back on a train's button, as the host's train panel closes (as `bx-river`'s `focusTrain`). */
  focusTrain(id: string): void {
    this.host
      .querySelector<HTMLElement>(`[data-train-id="${CSS.escape(id)}"] .bx-lb-train-open`)
      ?.focus();
  }

  protected readonly icon = riverPrIcon;
  protected readonly isLink = isLink;

  protected failedText(checks: readonly string[]): string {
    return this.words().failedChecks.replace('{checks}', () => checks.join(', '));
  }

  protected stateWord(state: RiverCheckState): string {
    return this.words().states[state] ?? state;
  }

  protected prWord(pr: Parameters<typeof riverPrWord>[0]): string {
    return riverPrWord(pr, this.words().states, this.words().checksOf);
  }
}
