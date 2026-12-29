import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { BxBadge, type BadgeTone } from './badge';
import { BxDisclosure } from './disclosure';
import { BxIcon } from './icon';
import { BxLevelBars, type BxLevel } from './level-bars';
import { BxMeter, type MeterTone } from './meter';
import { BxPopover } from './popover';
import { AREA_COLOR_TOKEN, BxStepCard, type StepCardItem } from './step-card';
import type { WorkGraphAreaStyle } from './work-graph-layout';

let nextNoteId = 0;

export const BATCH_BAND_STATUSES = ['running', 'waiting', 'done', 'blocked'] as const;
export type BatchBandStatus = (typeof BATCH_BAND_STATUSES)[number];

/** F-074-T01: an owner step's kind: a procedure to do (🧑‍🔧) or a decision (🤔). */
export type OwnerKind = 'do' | 'decide';

/** F-074-T01: the face each owner kind draws, beside its words. */
export const OWNER_KIND_FACE: Readonly<Record<OwnerKind, string>> = { do: '🧑‍🔧', decide: '🤔' };

/** One step of a batch, drawn as one cell when zoomed out. */
export interface BatchBandStep {
  readonly id: string;
  readonly area?: WorkGraphAreaStyle | null;
  readonly category?: WorkGraphAreaStyle | null;
  /** A waiting step's cell is hatched. */
  readonly waiting?: boolean;
  /** F-033-T09: the step's state, drawn as one icon per step with its name in words. */
  readonly state?: BatchBandStepState;
  /**
   * The owner's step: its icon is the owner's and its name says so. F-074-T01: a kind draws 🧑‍🔧 to do or 🤔 to
   * decide with its words; `true` (older hosts) keeps the face icon.
   */
  readonly owner?: boolean | OwnerKind;
  /** An agent step that waits on an owner step: a small "you" mark. */
  readonly waitsOnOwner?: boolean;
  /** The step as a full card, for the stacked look. */
  readonly card?: StepCardItem;
  /**
   * F-033-T14: why a skipped step was skipped, in its tooltip and its name; F-033-T35: on a carried step, why it was
   * skipped in the batch it came from, in its tick's name and title.
   */
  readonly reason?: string;
  /** F-033-T14: the earlier batch a carried step came from. */
  readonly carriedFrom?: BatchBandLink;
  /** F-033-T14: the later batch a skipped step was carried to. */
  readonly carriedTo?: BatchBandLink;
  /**
   * F-033-T47: a detail in the host's words, such as "PR #18: checks 9/14", at the end of the tick's name and title,
   * after its state, reason and carry.
   */
  readonly detail?: string;
}

/** F-033-T55: what came back to a batch (`fix`), or a step it took or left (`carry`), its words around `what`. */
export interface BatchBandReturn {
  /** `waits` (B-106): what the batch waits on, where a line has no room. */
  readonly kind: 'fix' | 'carry' | 'waits';
  readonly before: string;
  readonly what: string;
  readonly after: string;
  readonly mark?: string;
  readonly title: string;
  /** For a screen reader only: the other end of a line that is drawn says it. */
  readonly quiet?: boolean;
}

/** F-033-T14: another batch a step moved from or to: its id and its label. */
export interface BatchBandLink {
  readonly id: string;
  readonly label: string;
}

export const BATCH_BAND_STEP_STATES = ['done', 'running', 'todo', 'skipped'] as const;
export type BatchBandStepState = (typeof BATCH_BAND_STEP_STATES)[number];

/** The band's step words (F-033-T09), English by default. */
export interface BatchBandLabels {
  /** Names the list of step icons. */
  readonly steps: string;
  readonly done: string;
  readonly running: string;
  readonly todo: string;
  /** Said after an owner step's state. */
  readonly owner: string;
  /** F-074-T01: said after the state of an owner step to do, and of one to decide. */
  readonly ownerDo: string;
  readonly ownerDecide: string;
  /** Said after the state of a step that waits on an owner step. */
  readonly waitsOnOwner: string;
  /** The small mark beside such a step's icon. */
  readonly you: string;
  /** F-033-T14: a skipped step's state. */
  readonly skipped: string;
  /** F-033-T14: the count, "2 skipped", and its "of" ("4 done, 2 skipped of 6"). */
  readonly skippedCount: string;
  readonly of: string;
  /** F-033-T14: before the other batch's label in the tick's name, "carried from Q1·6" and "carried to Q1·8". */
  readonly from: string;
  readonly to: string;
  /** F-033-T26: a queued stacked band folded to its count, "8 steps · 16 h". */
  readonly stepCount: string;
  /** F-033-T31: the band's Stack toggle (`stackable`), named with the band's label: "Stack B·7". */
  readonly stack: string;
  readonly hours: string;
  /** F-086-T01: said to a screen reader after the second line's link, which opens in a new tab. */
  readonly newTab: string;
}

const DEFAULT_LABELS: BatchBandLabels = {
  steps: 'Steps',
  done: 'done',
  running: 'running',
  todo: 'to do',
  owner: 'yours',
  ownerDo: 'yours to do',
  ownerDecide: 'yours to decide',
  waitsOnOwner: 'waits on you',
  you: 'you',
  skipped: 'skipped',
  skippedCount: 'skipped',
  of: 'of',
  from: 'carried from',
  to: 'carried to',
  stepCount: 'steps',
  stack: 'Stack',
  hours: 'h',
  newTab: 'opens in a new tab',
};

// F-033-T24: as NERV's approved mock: ✓ done, a filled dot for the step now, an empty circle to do.
const STEP_ICON: Record<Exclude<BatchBandStepState, 'skipped'>, string> = {
  done: 'check',
  running: 'dot',
  todo: 'circle',
};

/** One batch: a queue's closed run of steps. */
export interface BatchBandItem {
  readonly id: string;
  /** Queue and number, for example "Q1·7". */
  readonly label: string;
  readonly queue: string;
  readonly done: number;
  readonly total: number;
  readonly hoursLeft: number;
  readonly status: BatchBandStatus;
  readonly steps: readonly BatchBandStep[];
  /** F-033-T20: when it starts, in the host's words ("21:30"); bx-river's time rail shows it, F-033-T21 its head. */
  readonly time?: string;
  /** F-033-T21: one muted line of the host's words under the step icons ("F-181-T13 now · F-170-T16 ~00:40"). */
  readonly note?: string;
  /** F-033-T70: a line of its own before the note, in the host's words ("Steps finished"). */
  readonly noteLead?: string;
  /** F-102-T01: the batch's level, bars and words on a line of its own before the note; zoomed out, in the name. */
  readonly level?: BxLevel;
  /** B-106-T07: the whole text of a `note` the host has shortened: shown on hover and in the popover a press opens. */
  readonly noteFull?: string;
  /** F-086-T01: a second line under the note, in the host's words: it wraps and is never cut. */
  readonly noteMore?: string;
  /** F-086-T01: a link at the end of the second line. */
  readonly noteLink?: BatchBandNoteLink;
}

/** F-086-T01: with an `href` it opens a new tab; without one a press emits `noteLinkOpen`. */
export interface BatchBandNoteLink {
  readonly label: string;
  readonly href?: string;
}

const STATUS_TONE: Record<BatchBandStatus, BadgeTone & MeterTone> = {
  running: 'accent',
  waiting: 'warn',
  done: 'ok',
  blocked: 'danger',
};

/**
 * One batch as a band (F-033-T01; NERV's batch river, layout A): its label and queue, a meter of steps done, the
 * count and the hours left, and its status as a word on a toned badge. `genes` zooms it out to a strip of one cell per
 * step, coloured by the step's area or category (`colourBy`), a waiting cell hatched. The band is one button: a click
 * or Enter emits the batch. Every word is an input (English by default).
 */
@Component({
  selector: 'bx-batch-band',
  imports: [
    NgTemplateOutlet,
    BxBadge,
    BxDisclosure,
    BxIcon,
    BxLevelBars,
    BxMeter,
    BxPopover,
    BxStepCard,
  ],
  host: {
    '[attr.data-status]': 'batch().status',
    '[attr.data-genes]': 'genes() || null',
    '[attr.data-queued]': "queued() ? '' : null",
    '[attr.data-quiet]': "quiet() ? '' : null",
  },
  template: `
    <div class="bx-bb-frame">
    <div class="bx-bb-top">
    <button
      type="button"
      class="bx-bb"
      [attr.aria-label]="name()"
      [attr.aria-describedby]="describedBy()"
      [attr.title]="name()"
      (click)="open.emit(batch())"
    >
      <span class="bx-bb-head">
        <span class="bx-bb-label">{{ batch().label }}&ngsp;</span>
        @if (!genes() && showQueue()) {
          <span class="bx-bb-queue">{{ batch().queue }}&ngsp;</span>
        }
        <bx-badge [tone]="quiet() ? 'neutral' : tone()" [appearance]="quiet() ? 'outline' : 'solid'">{{ statusWord() }}</bx-badge>&ngsp;
        @if (!genes()) {
          <!-- F-033-T54: with less room the start time gives way first, then words; the count of steps is never cut. -->
          <span class="bx-bb-meta">
            @if (batch().time; as time) {
              <span class="bx-bb-time">{{ time }} ·</span>&ngsp;
            }
            <span
              class="bx-bb-count"
              [attr.data-short]="batch().done + '/' + batch().total"
              [attr.data-steps]="countsSteps() ? '' : null"
              [attr.data-skipped]="skipped() ? '' : null"
              ><span>{{ doneText() }}</span></span
            >
            @if (hoursText(); as hours) {
              &ngsp;<span class="bx-bb-hours"
                ><span class="bx-bb-dot">· </span><span [attr.data-short]="batch().hoursLeft + ' ' + words().hours"><span>{{ hours }}</span></span></span
              >
            }
          </span>
        }
      </span>
      @if (genes()) {
        <span class="bx-bb-genes" aria-hidden="true">
          @for (cell of cells(); track cell.id) {
            <span
              class="bx-bb-cell"
              [style.--bx-bb-cell-bg]="cell.bg"
              [attr.data-pattern]="cell.pattern"
              [attr.data-waiting]="cell.waiting || null"
            ></span>
          }
        </span>
      } @else {
        <!-- F-033-T59 (owner 2026-12-23): the bar stays when the band is stacked, which F-033-T30 left out. -->
        <bx-meter
          aria-hidden="true"
          label=""
          [value]="batch().done"
          [max]="batch().total"
          [tone]="quiet() ? 'neutral' : tone()"
        />
      }
    </button>
    @if (stackable() && !genes() && cards().length) {
      <!-- F-033-T31, F-033-T54 (owner 2026-12-22): each band stacks or folds its own cards, from its title line. -->
      <button
        type="button"
        class="bx-bb-stack-toggle"
        [attr.aria-pressed]="stacked()"
        [attr.aria-label]="words().stack + ' ' + batch().label"
        [attr.title]="words().stack + ' ' + batch().label"
        (click)="stackToggle.emit(batch().id)"
      >
        <bx-icon name="copy" />
      </button>
    }
    </div>
    @if (icons().length) {
      <ul class="bx-bb-steps" [attr.aria-label]="words().steps">
        @for (i of icons(); track i.id) {
          <li [attr.data-state]="i.state" [attr.data-owner]="i.owner ? '' : null">
            <!-- B-074-T01, B-075-T01 (owner 2026-12-17): the tick is the link; its title and name say it all. -->
            <button
              type="button"
              class="bx-bb-tick"
              [attr.aria-label]="i.name"
              [attr.title]="i.name"
              (click)="stepOpen.emit(i.id)"
            >
              <span class="bx-bb-box">
                @if (i.icon) {
                  <bx-icon [name]="i.icon" />
                } @else if (i.face) {
                  <span class="bx-bb-glyph" aria-hidden="true">{{ i.face }}</span>
                } @else {
                  <span class="bx-bb-skip" aria-hidden="true">↷</span>
                }
              </span>
            </button>
            @if (i.waitsOnOwner) {
              <span class="bx-bb-you" aria-hidden="true">{{ words().you }}</span>
            }
          </li>
        }
      </ul>
    }
    @if (!genes() && batch().level; as level) {
      <p class="bx-bb-level" [attr.title]="level.label">
        <bx-level-bars silent [level]="level" />
        <span>{{ level.label }}</span>
      </p>
    }
    @if (batch().noteLead && !genes() && (!stacked() || stackedNote())) {
      <p class="bx-bb-note-lead" [attr.title]="batch().noteLead">{{ batch().noteLead }}</p>
    }
    <!-- F-033-T45: a stacked band keeps its note with stackedNote, between the head and the cards. -->
    @if (batch().note && !genes() && (!stacked() || stackedNote())) {
      <!-- F-033-T44: the note is one line, cut when long; a press opens it in full. -->
      <p class="bx-bb-note" [attr.title]="batch().noteFull ?? batch().note">
        <button
          type="button"
          class="bx-bb-note-text"
          [attr.aria-expanded]="pop.open()"
          [attr.aria-controls]="noteId"
          (click)="pop.toggle()"
        >{{ batch().note }}</button>
        <bx-popover #pop class="bx-bb-note-pop" [id]="noteId" [label]="batch().label">
          @if (pop.open()) {
            {{ batch().noteFull ?? batch().note }}
          }
        </bx-popover>
      </p>
    }
    @if ((batch().noteMore || batch().noteLink) && !genes() && (!stacked() || stackedNote())) {
      <p class="bx-bb-more">
        @if (batch().noteMore; as more) {
          <span>{{ more }}</span>&ngsp;
        }
        @if (batch().noteLink; as link) {
          @if (link.href) {
            <a class="bx-bb-more-link" [href]="link.href" target="_blank" rel="noopener"
              >{{ link.label }}<span class="bx-sr-only"> {{ words().newTab }}</span></a
            >
          } @else {
            <button type="button" class="bx-bb-more-link" (click)="noteLinkOpen.emit(batch())">{{ link.label }}</button>
          }
        }
      </p>
    }
    <!-- F-033-T55: what came back to this batch, or went on from it. -->
    @for (n of returns(); track $index) {
      <p class="bx-bb-return" [class.bx-sr-only]="n.quiet" [attr.data-kind]="n.kind" [attr.title]="n.title">
        @if (n.kind !== 'waits') {
          <span aria-hidden="true">↩</span>
        }
        {{ n.before }}
        @if (n.mark) {
          <span aria-hidden="true">{{ n.mark }}</span>&ngsp;
        }
        {{ n.what }}{{ n.after }}
      </p>
    }
    @if (stacked() && !genes() && cards().length) {
      <!-- F-033-T26: as NERV's mock: the done steps folded first, then every open one (F-033-T68). -->
      <div class="bx-bb-stack">
        @if (queued()) {
          <bx-disclosure [markerEnd]="true" [summary]="queuedText()">
            @for (s of cards(); track s.id) {
              <ng-container *ngTemplateOutlet="cardTpl; context: { $implicit: s }" />
            }
          </bx-disclosure>
        } @else {
          @if (doneCards().length) {
            <bx-disclosure [markerEnd]="true" [summary]="'✓ ' + doneCards().length + ' ' + words().done">
              @for (s of doneCards(); track s.id) {
                <ng-container *ngTemplateOutlet="cardTpl; context: { $implicit: s }" />
              }
            </bx-disclosure>
          }
          @for (s of shownCards(); track s.id) {
            <ng-container *ngTemplateOutlet="cardTpl; context: { $implicit: s }" />
          }
        }
      </div>
    }
    </div>
    <ng-template #cardTpl let-s>
      <bx-step-card
        size="row"
        [twoLines]="true"
        [wrapMeta]="wrapMeta()"
        [item]="s.card"
        [attr.title]="s.card.id + ' ' + s.card.title"
        [style.--bx-sc-edge]="s.edge"
        [attr.data-edge-pattern]="s.pattern"
        [attr.data-now]="s.now ? '' : null"
        (open)="stepOpen.emit($event)"
      />
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-bb-frame,
    .bx-bb {
      grid-template-columns: minmax(0, 1fr);
    }
    .bx-bb-frame {
      display: grid;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
    }
    /* F-033-T30: as NERV's mock, a running band and its step now's card are outlined in the accent. */
    :host([data-status='running']) .bx-bb-frame {
      border-color: var(--bx-accent);
    }
    bx-step-card[data-now] {
      --bx-sc-border: var(--bx-accent);
    }
    :host([data-queued]) .bx-bb-frame {
      border-style: dashed;
      border-width: calc(var(--bx-line-width) * 2);
    }
    /* F-033-T63: its queue is quiet: the theme's muted text, never faded, so the words stay easy to read. */
    :host([data-quiet]) .bx-bb {
      color: var(--bx-text-muted);
    }
    .bx-bb-top {
      position: relative;
      display: flex;
      align-items: start;
      min-inline-size: 0;
    }
    .bx-bb-top > .bx-bb {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    .bx-bb-return {
      margin: 0;
      padding: 0 var(--bx-space-2) var(--bx-space-1);
      overflow: hidden;
      font-size: var(--bx-font-size-sm);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-bb-return[data-kind='fix'] {
      color: var(--bx-danger);
    }
    .bx-bb-return[data-kind='carry'] {
      color: var(--bx-warn);
    }
    /* B-121: where the work went is never cut. */
    .bx-bb-return:not([data-kind='waits']) {
      overflow-wrap: anywhere;
      white-space: normal;
    }
    .bx-bb-return[data-kind='waits'] {
      color: var(--bx-text-muted);
    }
    /* F-033-T54: the Stack toggle at the end of the title line, which leaves it room (owner 2026-12-22). */
    .bx-bb-top:has(.bx-bb-stack-toggle) .bx-bb-head {
      padding-inline-end: calc(24px + var(--bx-space-1));
    }
    /* F-033-T68: the folded cards keep the edges of the open ones. */
    .bx-bb-stack {
      --bx-disclosure-indent: 0px;
    }
    .bx-bb-stack-toggle {
      position: absolute;
      inset-block-start: calc(var(--bx-space-2) - 2px);
      inset-inline-end: var(--bx-space-2);
      display: inline-grid;
      place-items: center;
      inline-size: 24px;
      block-size: 24px;
      margin: 0;
      padding: 0;
      border: var(--bx-line-width) solid var(--bx-control-border, var(--bx-border));
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface);
      color: var(--bx-text-muted);
      cursor: pointer;
    }
    .bx-bb-stack-toggle[aria-pressed='true'] {
      border-color: var(--bx-accent);
      color: var(--bx-accent);
    }
    .bx-bb-stack-toggle:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 2px;
    }
    .bx-bb {
      display: grid;
      gap: var(--bx-space-1);
      inline-size: 100%;
      box-sizing: border-box;
      /* F-033-T30: the mock's tighter inset, so the one-line head fits a 240 px column. */
      padding: var(--bx-space-2);
      border: 0;
      border-radius: var(--bx-radius);
      background: transparent;
      color: var(--bx-text);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .bx-bb-frame:has(.bx-bb:hover) {
      border-color: var(--bx-accent);
    }
    .bx-bb:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 2px;
    }
    :host([data-status='blocked']) .bx-bb-frame {
      border: calc(var(--bx-line-width) * 3) dashed var(--bx-danger);
    }
    .bx-bb-head {
      container-type: inline-size;
      display: flex;
      align-items: center;
      min-block-size: 20px;
      gap: var(--bx-space-1);
      white-space: nowrap;
    }
    /* F-033-T57: a label longer than its room is cut, never the status after it; the tooltip has it whole. */
    .bx-bb-label {
      min-inline-size: 0;
      overflow: hidden;
      font-weight: var(--bx-font-weight-bold);
      text-overflow: ellipsis;
    }
    /* The rest of the line is for the status and the count. */
    .bx-bb-head:has(.bx-bb-meta) > .bx-bb-label {
      max-inline-size: 45%;
    }
    .bx-bb-head > bx-badge {
      flex: none;
    }
    .bx-bb-queue,
    .bx-bb-meta,
    .bx-bb-note-lead,
    .bx-bb-note-text {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .bx-bb-meta {
      display: flex;
      flex: 1;
      gap: var(--bx-space-1);
    }
    .bx-bb-time,
    .bx-bb-hours {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-bb-time {
      flex-shrink: 1000;
      /* F-033-T70: never less than the 2 px that count as drawn, so the words stay a part of the button's name. */
      min-inline-size: 2px;
    }
    .bx-bb-count {
      flex: none;
    }
    /* "4 done, 2 skipped of 6" is long: "4/6 · 3 h", and the ticks say which were skipped. Both are short together:
       "h left" after a count that is not drawn would not be a part of the button's name in its order. */
    @container (max-width: 20rem) {
      .bx-bb-count[data-skipped]::before,
      .bx-bb-count[data-skipped] ~ .bx-bb-hours [data-short]::before {
        content: attr(data-short);
      }
      .bx-bb-count[data-skipped] > span,
      .bx-bb-count[data-skipped] ~ .bx-bb-hours [data-short] > span {
        display: none;
      }
    }
    /* In a narrow column the count and "3 h": the river's rail shows the start, the band's name says it all. */
    @container (max-width: 14.5rem) {
      /* Clipped to 2 px, not removed: the words drawn stay a part of the button's name,
         in its order (a box under 2 px counts as not drawn). */
      .bx-bb-time {
        flex: 0 0 2px;
        margin-inline-end: calc(-1 * var(--bx-space-1) - 2px);
        text-overflow: clip;
        /* B-107: the 2 px stay blank, as the count stands on them. */
        text-indent: 2px;
      }
      /* F-033-T57: the count keeps its room: a long label gives way, and the hours take only what is left. */
      .bx-bb-meta {
        min-inline-size: min-content;
      }
      .bx-bb-hours {
        flex: 1;
        inline-size: 0;
      }
      .bx-bb-hours [data-short]::before {
        content: attr(data-short);
      }
      .bx-bb-hours [data-short] > span {
        display: none;
      }
    }
    /* Narrower still: "3/6" without its word, a smaller status word; hours that do not fit wrap out of the line whole,
       so half a number is never read. */
    @container (max-width: 12.5rem) {
      .bx-bb-count:not([data-steps])::before {
        content: attr(data-short);
      }
      .bx-bb-count:not([data-steps]) > span {
        display: none;
      }
      .bx-bb-hours {
        flex: 0 1 auto;
        inline-size: auto;
      }
      .bx-bb-dot {
        margin-inline-end: -3px;
      }
      .bx-bb-meta {
        flex-wrap: wrap;
        gap: 2px;
        font-size: var(--bx-font-size-xs);
        block-size: 1lh;
      }
      /* B-107: its own 2 px and the gap above, no more. */
      .bx-bb-time {
        margin-inline-end: -4px;
      }
      /* B-106: a card gives 2 px to the lines beside it; ten hours still fit. */
      .bx-bb-head > * + * {
        margin-inline-start: -1px;
      }
      .bx-bb-head > bx-badge {
        --bx-badge-padding: 0 3px;
        --bx-badge-font-size: var(--bx-font-size-xs);
      }
    }
    /* F-033-T71: a waiting band keeps "6 steps" while its hours have room beside them, then it is "0/6" too. */
    @container (max-width: 10.99rem) {
      .bx-bb-count[data-steps]::before {
        content: attr(data-short);
      }
      .bx-bb-count[data-steps] > span {
        display: none;
      }
    }
    .bx-bb-level {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0 var(--bx-space-2);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      white-space: nowrap;
    }
    .bx-bb-level > span {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-bb-note-lead {
      margin: 0;
      padding: 0 var(--bx-space-2);
      white-space: nowrap;
    }
    .bx-bb-note {
      position: relative;
      margin: 0;
      padding: 0 var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
      white-space: nowrap;
    }
    .bx-bb-note-text {
      display: block;
      max-inline-size: 100%;
      min-block-size: 24px;
      /* The room under the note is the button's: a 24 px target, and the line keeps its place. */
      padding: 0 0 var(--bx-space-2);
      border: 0;
      background: none;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .bx-bb-note-text:hover {
      text-decoration: underline;
    }
    .bx-bb-note-text:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 2px;
    }
    .bx-bb-note-pop {
      /* No wider than its band: the last column stands at the river's edge. */
      max-inline-size: 100%;
      white-space: normal;
    }
    /* F-086-T01: the second line wraps, a long word too. */
    .bx-bb-more {
      margin: 0;
      padding: 0 var(--bx-space-2) var(--bx-space-2);
      overflow-wrap: anywhere;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    /* A 24 px target, as a landing board's links. */
    .bx-bb-more-link {
      display: inline-block;
      min-inline-size: 24px;
      padding: 0;
      border: 0;
      background: none;
      color: var(--bx-text);
      font: inherit;
      line-height: 24px;
      text-align: start;
      text-decoration: underline;
      cursor: pointer;
    }
    .bx-bb-more-link:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 2px;
    }
    .bx-bb-steps {
      display: flex;
      /* B-075-T01: more ticks than fit go to a second row rather than overlap (bx-river's column fits ten). */
      flex-wrap: wrap;
      row-gap: var(--bx-space-1);
      margin: 0;
      padding: 0 calc(var(--bx-space-2) - 2px) var(--bx-space-2);
      list-style: none;
    }
    .bx-bb-steps li {
      position: relative;
      display: inline-flex;
      flex: none;
      color: var(--bx-text-muted);
    }
    /*
     * B-074-T01, B-075-T01 (owner 2026-12-17, "tick as link"): the tick is a button, a 24 px target (WCAG 2.5.8) with
     * no gap between targets; the box it draws stays as NERV's approved mock (F-033-T24): 1.25 rem, so the 2 px either
     * side is the gap between boxes, and ten ticks fit the river's column on one row.
     */
    .bx-bb-tick {
      display: inline-grid;
      flex: none;
      place-items: center;
      inline-size: 24px;
      block-size: 24px;
      margin: 0;
      padding: 0;
      border: 0;
      border-radius: var(--bx-radius-sm);
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--bx-font-size-xs);
      cursor: pointer;
    }
    .bx-bb-tick:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: 0;
    }
    /* F-033-T24: each step in one equal box, one row, as NERV's approved mock. */
    .bx-bb-box {
      display: inline-grid;
      place-items: center;
      inline-size: 1.25rem;
      block-size: 1.25rem;
      box-sizing: border-box;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
    }
    .bx-bb-tick:hover .bx-bb-box {
      border-color: var(--bx-accent);
    }
    /* F-033-T30 (owner 2026-12-14, "are the void ticks work in progress?"): as the mock, only done and the step now
       sit in a frame; a step to do is a bare empty circle, so the three read apart at a glance. */
    li[data-state='todo']:not([data-owner]) .bx-bb-tick:not(:hover) .bx-bb-box {
      border-color: transparent;
    }
    li[data-state='done'] .bx-bb-box {
      border-color: var(--bx-ok);
      background: color-mix(in srgb, var(--bx-ok) 20%, var(--bx-surface));
      color: var(--bx-text);
    }
    li[data-state='running'] .bx-bb-box {
      border-color: var(--bx-accent);
      box-shadow: 0 0 0 var(--bx-line-width) var(--bx-accent);
      color: var(--bx-text);
    }
    li[data-owner] .bx-bb-box {
      border-color: var(--bx-series-violet);
      color: var(--bx-warn);
    }
    .bx-bb-skip {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-bb-glyph {
      line-height: 1;
    }
    .bx-bb-you {
      position: absolute;
      inset-block-start: calc(-1 * var(--bx-space-2));
      inset-inline-end: calc(-1 * var(--bx-space-1));
      padding: 0 2px;
      border-radius: var(--bx-radius-sm);
      background: var(--bx-series-violet);
      color: var(--bx-on-status);
      font-size: var(--bx-font-size-xs, 0.7em);
      line-height: 1.2;
    }
    .bx-bb-stack {
      display: grid;
      gap: var(--bx-space-1);
      padding: 0 var(--bx-space-2) var(--bx-space-2);
      min-inline-size: 0;
    }
    .bx-bb-genes {
      display: flex;
      gap: 2px;
    }
    .bx-bb-cell {
      flex: 1 1 0;
      min-inline-size: 4px;
      block-size: 12px;
      border-radius: 2px;
      background: var(--bx-bb-cell-bg, var(--bx-text-muted));
    }
    .bx-bb-cell[data-pattern='stripe'] {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-bb-cell[data-pattern='diag'] {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-bb-cell[data-waiting] {
      background-image: repeating-linear-gradient(
        -45deg,
        transparent 0 2px,
        var(--bx-surface) 2px 4px
      );
      outline: var(--bx-line-width) solid var(--bx-bb-cell-bg, var(--bx-text-muted));
      outline-offset: -1px;
    }
  `,
})
export class BxBatchBand {
  protected readonly noteId = `bx-batch-note-${nextNoteId++}`;
  readonly batch = input.required<BatchBandItem>();
  /** Zoomed out: a strip of one cell per step instead of the meter and the counts. */
  readonly genes = input(false);
  /** What a cell's colour says: the step's area (default) or its category. */
  readonly colourBy = input<'area' | 'category'>('area');
  readonly statusLabels = input<Partial<Record<BatchBandStatus, string>>>({});
  readonly doneLabel = input('done');
  readonly hoursLeftLabel = input('h left');
  /** F-033-T09: a queued batch, drawn dashed. */
  readonly queued = input(false);
  /** B-105-T02: the id of the host's element that says more of this batch, read out after its name. */
  readonly describedBy = input<string | null>(null);
  /** F-033-T63: the word that says it waits because its queue is quiet ("paused"): the card is then muted. */
  readonly quiet = input('');
  /**
   * F-033-T09: the steps as step cards (`BatchBandStep.card`) instead of the step icons; F-033-T26: the done ones
   * folded first into "✓ N done", then every open one (F-033-T68); queued, all folded into
   * "N steps · H h". F-033-T34: a stacked band whose steps have no cards (a past band) still draws the step icons.
   */
  readonly stacked = input(false);
  /**
   * F-033-T45 (owner 2026-12-19): a stacked band keeps its note line under the head, above the cards, for
   * a host that stacks by default. Off, a stacked band draws no note (F-033-T30).
   */
  readonly stackedNote = input(false);
  /** B-077-T02: the stacked cards' second line wraps instead of being cut, so a long meta ends visible. */
  readonly wrapMeta = input(false);
  /** F-033-T31: a Stack toggle beside the head, which emits `stackToggle`; the host changes `stacked`. */
  readonly stackable = input(false);
  /** The step words (F-033-T09). */
  readonly labels = input<Partial<BatchBandLabels>>({});
  /** F-033-T21: the queue's name in the head; off where a column head names it (bx-river). */
  readonly showQueue = input(true);

  readonly open = output<BatchBandItem>();
  /** A stacked step card's id, or (B-075-T01) a step tick's: the host opens the step. */
  readonly stepOpen = output<string>();
  /** F-033-T31: the Stack toggle, with the batch's id. */
  readonly stackToggle = output<string>();
  /** F-086-T01: the second line's link, when it has no `href`, with the batch. */
  readonly noteLinkOpen = output<BatchBandItem>();
  /** F-033-T55: a line each under the head: what came back to this batch, or went on from it. */
  readonly returns = input<readonly BatchBandReturn[]>([]);

  protected readonly words = computed(() => ({ ...DEFAULT_LABELS, ...this.labels() }));
  /**
   * One icon per step once a step carries a state; none zoomed out to genes, nor stacked with step cards (F-033-T34:
   * a stacked band whose steps have no cards, such as a past band, still draws them).
   */
  protected readonly icons = computed(() => {
    const steps = this.batch().steps;
    if (this.genes() || (this.stacked() && this.cards().length) || !steps.some((s) => s.state))
      return [];
    const w = this.words();
    return steps.map((s) => {
      const state = s.state ?? 'todo';
      // F-033-T35: a carried step's reason is the earlier skip's, said as such.
      const why =
        s.carriedFrom && s.reason && state !== 'skipped' ? `${w.skipped}: ${s.reason}` : null;
      const extra =
        state === 'skipped'
          ? (s.reason ?? null)
          : (why ??
            (s.owner === 'do'
              ? w.ownerDo
              : s.owner === 'decide'
                ? w.ownerDecide
                : s.owner
                  ? w.owner
                  : s.waitsOnOwner
                    ? w.waitsOnOwner
                    : null));
      // B-075-T01: the carry goes in the tick's name: "carried from B·17" or "carried to A·21".
      const carry = s.carriedFrom
        ? `${w.from} ${s.carriedFrom.label}`
        : s.carriedTo
          ? `${w.to} ${s.carriedTo.label}`
          : null;
      return {
        id: s.id,
        state,
        owner: !!s.owner,
        waitsOnOwner: !s.owner && !!s.waitsOnOwner,
        face:
          state !== 'skipped' && state !== 'done' && typeof s.owner === 'string'
            ? OWNER_KIND_FACE[s.owner]
            : null,
        icon:
          state === 'skipped' || (state !== 'done' && typeof s.owner === 'string')
            ? null
            : s.owner && state !== 'done'
              ? 'owner-check'
              : STEP_ICON[state],
        name: [`${s.id}: ${w[state]}`, extra, carry, s.detail].filter(Boolean).join(', '),
      };
    });
  });
  protected readonly cards = computed(() =>
    this.batch()
      .steps.filter((s) => s.card)
      .map((s) => ({
        id: s.id,
        done: s.state === 'done',
        now: s.state === 'running',
        card: s.card!,
        edge: s.category ? AREA_COLOR_TOKEN[s.category.colorSlot] : null,
        pattern: s.category && s.category.pattern !== 'solid' ? s.category.pattern : null,
      })),
  );
  protected readonly shownCards = computed(() => this.cards().filter((c) => !c.done));
  protected readonly doneCards = computed(() => this.cards().filter((c) => c.done));
  protected readonly queuedText = computed(() => {
    const w = this.words();
    return `${this.batch().total} ${w.stepCount} · ${this.batch().hoursLeft} ${w.hours}`;
  });

  protected readonly tone = computed(() => STATUS_TONE[this.batch().status]);
  protected readonly statusWord = computed(() => {
    const s = this.batch().status;
    return this.quiet() || (this.statusLabels()[s] ?? s);
  });
  protected readonly skipped = computed(
    () => this.batch().steps.filter((s) => s.state === 'skipped').length,
  );
  /**
   * F-033-T70: a waiting band with nothing done says its steps, "6 steps"; queued and open, its
   * fold says them.
   */
  protected readonly countsSteps = computed(() => {
    const { status, done, total } = this.batch();
    const folded = this.queued() && this.stacked();
    return status === 'waiting' && !folded && !done && !this.skipped() && total > 1;
  });
  /** F-033-T14: with skipped steps the count says them too: "4 done, 2 skipped of 6". */
  protected readonly doneText = computed(() => {
    const { done, total } = this.batch();
    const skipped = this.skipped();
    if (this.countsSteps()) return `${total} ${this.words().stepCount}`;
    if (!skipped) return `${done}/${total} ${this.doneLabel()}`.trim();
    const w = this.words();
    return `${done} ${this.doneLabel()}, ${skipped} ${w.skippedCount} ${w.of} ${total}`;
  });
  /** F-033-T28: a done batch has nothing left, so it says no hours left. */
  protected readonly hoursText = computed(() =>
    this.batch().status === 'done' ? '' : `${this.batch().hoursLeft} ${this.hoursLeftLabel()}`,
  );
  // B-013: the name starts with the words the band shows, in their order (zoomed out, or with `showQueue` off, the
  // queue is not shown, so it comes last or follows the status), so it contains the visible text.
  protected readonly name = computed(() => {
    const { label, queue, time, level } = this.batch();
    const counts = [this.doneText(), this.hoursText()].filter(Boolean);
    if (this.genes())
      return [label, this.statusWord(), queue, ...counts, ...(level ? [level.label] : [])].join(
        ', ',
      );
    const words = [this.statusWord(), ...(time ? [time] : []), ...counts];
    return (this.showQueue() ? [label, queue, ...words] : [label, ...words, queue]).join(', ');
  });
  protected readonly cells = computed(() =>
    this.batch().steps.map((s) => {
      const style = this.colourBy() === 'category' ? s.category : s.area;
      return {
        id: s.id,
        bg: style ? AREA_COLOR_TOKEN[style.colorSlot] : 'var(--bx-text-muted)',
        pattern: style?.pattern ?? 'solid',
        waiting: !!s.waiting,
      };
    }),
  );
}
