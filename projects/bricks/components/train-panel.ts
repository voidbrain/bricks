import { Component, computed, input, output } from '@angular/core';
import { BxIcon } from './icon';
import { BxIconButton } from './icon-button';
import {
  riverPrIcon,
  riverPrWord,
  type RiverBatch,
  type RiverCheckState,
  type RiverPrCell,
  type RiverTrain,
} from './river';

/** Every word of `bx-train-panel`, English by default. */
export interface TrainPanelLabels {
  /** The close button's name. */
  readonly close: string;
  /** Before the train's checks, its start and its merge time. */
  readonly checks: string;
  readonly started: string;
  readonly merge: string;
  /** Heads the PR list and the batch list. */
  readonly prs: string;
  readonly batches: string;
  /** Said after a PR link, which opens in a new tab. */
  readonly newTab: string;
  /** A running PR's checks, `{done}` and `{total}` filled in. */
  readonly checksOf: string;
  /** Each check state's word. */
  readonly states: Partial<Record<RiverCheckState, string>>;
}

const DEFAULT_LABELS: TrainPanelLabels = {
  close: 'Close',
  checks: 'Checks',
  started: 'Started',
  merge: 'Merge',
  prs: 'Pull requests',
  batches: 'Batches',
  newTab: 'opens in a new tab',
  checksOf: 'checks {done} of {total}',
  states: {},
};

let nextTrainPanelId = 0;

/**
 * F-033-T37 (for 𖣂 NERV:B-356-T01): a train's detail beside the river, opened from its head (`bx-river`'s
 * `trainOpen`): its project and label, its checks, start and merge time in words, each PR as a link opening a new
 * tab with its state icon and word, and the batches it carried. The close button and Escape emit `closed`; the host
 * then hides the panel and calls `bx-river`'s `focusTrain` to put focus back on the train's head.
 */
@Component({
  selector: 'bx-train-panel',
  imports: [BxIcon, BxIconButton],
  host: { '(keydown.escape)': 'onEscape($event)' },
  template: `
    <section class="bx-tp" role="region" [attr.aria-labelledby]="headingId">
      <header class="bx-tp-head">
        <div class="bx-tp-titles">
          @if (project()) {
            <p class="bx-tp-project">{{ project() }}</p>
          }
          <h2 class="bx-tp-title" [id]="headingId">{{ train().label }}</h2>
        </div>
        <bx-icon-button
          icon="close"
          tipSide="start"
          [label]="words().close"
          (pressed)="closed.emit()"
        />
      </header>
      <div class="bx-tp-facts">
        <div>
          <span class="bx-tp-fact">{{ words().checks }}</span>&ngsp;
          <span>{{ stateWord(train().state) }}</span>
        </div>
        @if (train().started) {
          <div>
            <span class="bx-tp-fact">{{ words().started }}</span>&ngsp;<span>{{
              train().started
            }}</span>
          </div>
        }
        @if (train().expectedMerge) {
          <div>
            <span class="bx-tp-fact">{{ words().merge }}</span>&ngsp;<span>{{
              train().expectedMerge
            }}</span>
          </div>
        }
      </div>
      @if (train().prs.length) {
        <h3 class="bx-tp-sub">{{ words().prs }}</h3>
        <ul class="bx-tp-list">
          @for (pr of train().prs; track $index) {
            <li class="bx-tp-pr" [attr.data-state]="pr.state">
              <bx-icon class="bx-tp-state" [name]="icon(pr.state)" />&ngsp;
              @if (pr.projectMark) {
                <span aria-hidden="true">{{ pr.projectMark }}</span>&ngsp;
              }
              @if (pr.href) {
                <a [href]="pr.href" target="_blank" rel="noopener"
                  >{{ pr.label }}<span class="bx-sr-only"> {{ words().newTab }}</span></a
                >&ngsp;
              } @else {
                <span>{{ pr.label }}</span>&ngsp;
              }
              @if (pr.title) {
                <span class="bx-tp-pr-title">{{ pr.title }}</span>&ngsp;
              }
              <span aria-hidden="true">·</span>&ngsp;<span>{{ prWord(pr) }}</span>
            </li>
          }
        </ul>
      }
      @if (batches().length) {
        <div class="bx-tp-batches">
          <h3 class="bx-tp-sub">{{ words().batches }}</h3>
          <ul class="bx-tp-list">
            @for (b of batches(); track b.id) {
              <li class="bx-tp-batch">
                <span>{{ b.label }}</span>&ngsp;<span class="bx-tp-muted">{{ b.queue }}</span>
              </li>
            }
          </ul>
        </div>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
      inline-size: 100%;
      max-block-size: 100%;
      box-sizing: border-box;
    }
    .bx-tp {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-2);
      box-sizing: border-box;
      max-block-size: inherit;
      padding: var(--bx-space-3);
      overflow-y: auto;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
    }
    .bx-tp-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--bx-space-2);
    }
    .bx-tp-titles {
      min-inline-size: 0;
    }
    .bx-tp-project,
    .bx-tp-fact,
    .bx-tp-muted {
      color: var(--bx-text-muted);
    }
    .bx-tp-project {
      margin: 0;
      font-size: var(--bx-font-size-sm);
    }
    .bx-tp-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-bold);
      overflow-wrap: anywhere;
    }
    .bx-tp-facts {
      display: flex;
      flex-wrap: wrap;
      column-gap: var(--bx-space-3);
      font-size: var(--bx-font-size-sm);
    }
    .bx-tp-sub {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-tp-list {
      display: grid;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: var(--bx-font-size-sm);
    }
    .bx-tp-pr {
      overflow-wrap: anywhere;
    }
    .bx-tp-pr a {
      color: var(--bx-link, var(--bx-accent));
      font-weight: var(--bx-font-weight-bold);
      text-decoration: none;
    }
    .bx-tp-pr a:hover,
    .bx-tp-pr a:focus-visible {
      text-decoration: underline;
    }
    .bx-tp-state {
      --bx-icon-size: 1em;
    }
    .bx-tp-pr[data-state='passed'] .bx-tp-state {
      color: var(--bx-ok);
    }
    .bx-tp-pr[data-state='failed'] .bx-tp-state {
      color: var(--bx-danger);
    }
    .bx-tp-batches {
      display: grid;
      gap: var(--bx-space-2);
    }
  `,
})
export class BxTrainPanel {
  readonly train = input.required<RiverTrain>();
  /** The train's project in the host's words ("📡 Relay"), above its label. */
  readonly project = input('');
  /** The batches the train carried. */
  readonly batches = input<readonly RiverBatch[]>([]);
  readonly labels = input<Partial<TrainPanelLabels>>({});

  readonly closed = output<void>();

  protected readonly headingId = `bx-train-panel-${nextTrainPanelId++}-heading`;
  protected readonly words = computed<TrainPanelLabels>(() => ({
    ...DEFAULT_LABELS,
    ...this.labels(),
  }));
  protected readonly icon = riverPrIcon;

  protected stateWord(state: RiverCheckState): string {
    return this.words().states[state] ?? state;
  }
  protected prWord(pr: RiverPrCell): string {
    return riverPrWord(pr, this.words().states, this.words().checksOf);
  }

  /** Escape closes the panel, unless something inside it already handled the key. */
  protected onEscape(event: Event): void {
    if (!event.defaultPrevented) this.closed.emit();
  }
}
