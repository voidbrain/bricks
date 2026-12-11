import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { BxBadge, type BadgeTone } from './badge';
import { BxDisclosure } from './disclosure';
import { BxIcon } from './icon';
import { BxStepCard, type StepCardItem } from './step-card';
import {
  BxBatchBand,
  type BatchBandItem,
  type BatchBandLabels,
  type BatchBandStatus,
} from './batch-band';
import { BxTabPanel, BxTabs } from './tabs';

export const RIVER_ZONES = ['past', 'running', 'queued', 'future'] as const;
export type RiverZone = (typeof RIVER_ZONES)[number];

/** The time zoom, from the closest (hours) to the farthest (genes, one cell per step). */
export const RIVER_ZOOMS = ['hours', 'day', 'week', 'genes'] as const;
export type RiverZoom = (typeof RIVER_ZOOMS)[number];

/** A batch on the river: a band in its queue's column, in one zone, with the batches it needs. */
export interface RiverBatch extends BatchBandItem {
  readonly zone: RiverZone;
  readonly dependsOn?: readonly string[];
  /** A future batch's day (a `RiverDay` id); without one it stays in the future zone's own columns. */
  readonly day?: string;
  /** A past batch's train (a `RiverTrain` id, F-033-T07): it is drawn under that train once the train landed. */
  readonly train?: string;
}

/** A check's state, said in words (F-033-T07). */
export const RIVER_CHECK_STATES = ['passed', 'running', 'failed', 'waiting'] as const;
export type RiverCheckState = (typeof RIVER_CHECK_STATES)[number];

/** One PR of a train: its label ("#1446"), its checks' state and an optional link. */
export interface RiverPrCell {
  readonly label: string;
  readonly state: RiverCheckState;
  readonly href?: string;
}

/**
 * A merge train (F-033-T07): in the Landing zone while it lands; once `landed`, a group of the past holding the
 * batches it carried, under a day line for its `day` (the host's words, "Wed 10 Dec").
 */
export interface RiverTrain {
  readonly id: string;
  readonly label: string;
  readonly state: RiverCheckState;
  readonly prs: readonly RiverPrCell[];
  readonly landed?: boolean;
  readonly day?: string;
}

const CHECK_TONE: Record<RiverCheckState, BadgeTone> = {
  passed: 'ok',
  running: 'accent',
  failed: 'danger',
  waiting: 'warn',
};

/** A day's night run: dashed when planned, dotted when not, with its free slot in words ("3 h free"). */
export interface RiverNight {
  readonly label: string;
  readonly planned: boolean;
  readonly free: string;
}

/** Something marked on a day, such as an owner session. */
export interface RiverMark {
  readonly id: string;
  readonly label: string;
}

/** A day of the future zone, its date and weekday as text from the host ("Wed 10 Dec"). */
export interface RiverDay {
  readonly id: string;
  readonly label: string;
  readonly night?: RiverNight;
  readonly marks?: readonly RiverMark[];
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
  /** Names the zoom controls. */
  readonly zoom: string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly hours: string;
  readonly day: string;
  readonly week: string;
  readonly genes: string;
  /** The bands' words (F-033-T04): each status word, the done count's word and the hours left's word. */
  readonly status: Partial<Record<BatchBandStatus, string>>;
  readonly done: string;
  readonly hoursLeft: string;
  /** Names the Landing zone (F-033-T07). */
  readonly landing: string;
  /** Each check state's word, for trains and their PR cells. */
  readonly checks: Partial<Record<RiverCheckState, string>>;
  /** The bands' step words (F-033-T09), passed to each `bx-batch-band`. */
  readonly band: Partial<BatchBandLabels>;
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
  zoom: 'Zoom',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  hours: 'Hours',
  day: 'Day',
  week: 'Week',
  genes: 'Genes',
  status: {},
  done: 'done',
  hoursLeft: 'h left',
  landing: 'Landing',
  checks: {},
  band: {},
};

/** Below this width the river shows one queue at a time, chosen with a tab. */
const RIVER_PHONE_WIDTH = 480;

export interface RiverLink {
  readonly from: string;
  readonly to: string;
  /** `needs`: the selected batch needs `from`; `waits`: `to` waits on the selected batch. */
  readonly kind: 'needs' | 'waits';
}

/** The dependency lines of the selected batch: from each batch it needs, and to each batch that waits on it. */
export function riverLinks(batches: readonly RiverBatch[], selected: string | null): RiverLink[] {
  if (selected === null) return [];
  const known = new Set(batches.map((b) => b.id));
  const self = batches.find((b) => b.id === selected);
  if (!self) return [];
  const needs = (self.dependsOn ?? [])
    .filter((id) => known.has(id))
    .map((id): RiverLink => ({ from: id, to: selected, kind: 'needs' }));
  const waits = batches
    .filter((b) => b.dependsOn?.includes(selected))
    .map((b): RiverLink => ({ from: selected, to: b.id, kind: 'waits' }));
  return [...needs, ...waits];
}

interface RiverPath {
  readonly key: string;
  readonly d: string;
  readonly kind: RiverLink['kind'];
}

/**
 * The batch river (F-033-T02; NERV's batch river, layout A): time runs downward through the zones past, running,
 * queued and future, with the present as a labelled line between past and running. Each queue is a column of
 * `bx-batch-band`s; narrower than a phone, one queue shows at a time, chosen with `bx-tabs`. The future zone also
 * holds incoming work in lanes (dashed when planned, dotted when not, and the word) and blocked work as one folded
 * Blocked (N) group of step rows that say what each waits on (F-033-T06; red only for a problem). A band's click selects it (`[(selected)]`)
 * and emits `open`; the selection's dependency lines are drawn, solid to what it needs and dashed to what waits on
 * it, and those bands are marked. Every word is an input (English by default), the bands' words too (F-033-T04).
 *
 * F-033-T03: the future zone reads day by day (`days`): a date line, that day's batches per queue, its night as a
 * band with its free slot (dashed when planned, dotted when not, and the word) and its owner marks. The time zoom
 * (`[(zoom)]`: hours, day, week, genes) changes with two buttons or Ctrl and the wheel (a trackpad pinch); from week
 * out the bands show as genes. Zooming keeps the selected batch in view, else the now line.
 */
@Component({
  selector: 'bx-river',
  imports: [
    NgTemplateOutlet,
    BxBadge,
    BxBatchBand,
    BxDisclosure,
    BxIcon,
    BxStepCard,
    BxTabs,
    BxTabPanel,
  ],
  template: `
    <div class="bx-rv-zoom" role="group" [attr.aria-label]="words().zoom">
      <button
        type="button"
        class="bx-rv-zoom-btn"
        data-zoom-step="out"
        [attr.aria-label]="words().zoomOut"
        [disabled]="zoomAt() === zooms.length - 1"
        (click)="step(1)"
      >
        −
      </button>
      <span class="bx-rv-zoom-level" aria-live="polite">{{ words()[zoom()] }}</span>
      <button
        type="button"
        class="bx-rv-zoom-btn"
        data-zoom-step="in"
        [attr.aria-label]="words().zoomIn"
        [disabled]="zoomAt() === 0"
        (click)="step(-1)"
      >
        +
      </button>
    </div>
    @if (narrow()) {
      <bx-tabs [tabs]="tabs()" [label]="words().queues" [(selected)]="tab">
        <ng-template [bxTabPanel]="tab()">
          <ng-container *ngTemplateOutlet="river" />
        </ng-template>
      </bx-tabs>
    } @else {
      <ng-container *ngTemplateOutlet="river" />
    }
    <ng-template #river>
      <!-- F-041-T01: the river scrolls in its own area; a drag on empty space pans it, keys scroll it when focused. -->
      <div
        class="bx-rv-scroll"
        role="group"
        tabindex="0"
        [attr.aria-label]="words().river"
        [attr.data-panning]="panning() ? '' : null"
        (pointerdown)="panStart($event)"
        (pointermove)="panMove($event)"
        (pointerup)="panEnd($event)"
        (pointercancel)="panEnd($event)"
      >
      <div
        class="bx-rv"
        [attr.data-zoom]="zoom()"
        [style.--bx-rv-columns]="columns().length"
        (wheel)="wheel($event)"
      >
        @if (!narrow()) {
          <div class="bx-rv-cols">
            @for (q of columns(); track q) {
              <span class="bx-rv-head">{{ q }}</span>
            }
          </div>
        }
        @for (zone of zones; track zone) {
          @if (zone === 'running' && landing().length) {
            <div class="bx-rv-zone" role="group" data-zone="landing" [attr.aria-label]="words().landing">
              <span class="bx-rv-zone-label" aria-hidden="true">{{ words().landing }}</span>
              @for (t of landing(); track t.id) {
                <ng-container *ngTemplateOutlet="train; context: { $implicit: t, batches: [] }" />
              }
            </div>
          }
          @if (zone === 'running') {
            <div class="bx-rv-now" role="separator" [attr.aria-label]="nowLabel()">
              <span>{{ nowLabel() }}</span>
            </div>
          }
          <div class="bx-rv-zone" role="group" [attr.data-zone]="zone" [attr.aria-label]="words()[zone]">
            <span class="bx-rv-zone-label" aria-hidden="true">{{ words()[zone] }}</span>
            @if (zone === 'past') {
              @for (g of pastGroups(); track g.train.id) {
                @if (g.dayLine) {
                  <p class="bx-rv-dayline">
                    <bx-icon name="calendar" /><span>{{ g.train.day }}</span>
                  </p>
                }
                <ng-container
                  *ngTemplateOutlet="train; context: { $implicit: g.train, batches: g.batches }"
                />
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
            <div class="bx-rv-cols">
              @for (q of columns(); track q) {
                <div class="bx-rv-col">
                  @for (b of byZone()[zone]; track b.id) {
                    @if (b.queue === q) {
                      <ng-container *ngTemplateOutlet="band; context: { $implicit: b }" />
                    }
                  }
                </div>
              }
            </div>
            @if (zone === 'future') {
              @for (d of days(); track d.id) {
                <div class="bx-rv-day" role="group" [attr.aria-label]="d.label">
                  <span class="bx-rv-day-line" aria-hidden="true">{{ d.label }}</span>
                  <div class="bx-rv-cols">
                    @for (q of columns(); track q) {
                      <div class="bx-rv-col">
                        @for (b of byDay()[d.id]; track b.id) {
                          @if (b.queue === q) {
                            <ng-container
                              *ngTemplateOutlet="band; context: { $implicit: b }"
                            />
                          }
                        }
                      </div>
                    }
                  </div>
                  @if (d.night; as n) {
                    <p class="bx-rv-night" [attr.data-planned]="n.planned">
                      {{ n.label }}
                      <span class="bx-rv-lane-word"
                        >({{ n.planned ? words().planned : words().unplanned }})</span
                      >
                      · {{ n.free }}
                    </p>
                  }
                  @for (m of d.marks ?? []; track m.id) {
                    <p class="bx-rv-mark">{{ m.label }}</p>
                  }
                </div>
              }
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
            }
          </div>
        }
        <svg class="bx-rv-lines" aria-hidden="true">
          @for (p of paths(); track p.key) {
            <path class="bx-rv-line" [attr.d]="p.d" [attr.data-kind]="p.kind" />
          }
        </svg>
      </div>
      </div>
    </ng-template>
    <ng-template #train let-t let-tb="batches">
      <div class="bx-rv-train" role="group" [attr.data-train-id]="t.id" [attr.aria-label]="t.label">
        <p class="bx-rv-train-head">
          <span class="bx-rv-train-label">{{ t.label }}</span>&ngsp;
          <bx-badge [tone]="checkTone(t.state)">{{ checkWord(t.state) }}</bx-badge>
        </p>
        <ul class="bx-rv-prs">
          @for (pr of t.prs; track $index) {
            <li class="bx-rv-pr" [attr.data-state]="pr.state">
              @if (pr.href) {
                <a [href]="pr.href">{{ pr.label }}</a>&ngsp;
              } @else {
                <span>{{ pr.label }}</span>&ngsp;
              }
              <span class="bx-rv-pr-word">{{ checkWord(pr.state) }}</span>
            </li>
          }
        </ul>
        @if (tb.length) {
          <div class="bx-rv-cols">
            @for (q of columns(); track q) {
              <div class="bx-rv-col">
                @for (b of tb; track b.id) {
                  @if (b.queue === q) {
                    <ng-container *ngTemplateOutlet="band; context: { $implicit: b }" />
                  }
                }
              </div>
            }
          </div>
        }
      </div>
    </ng-template>
    <ng-template #band let-b>
      <bx-batch-band
        [attr.data-batch-id]="b.id"
        [attr.data-link]="linkOf(b.id)"
        [batch]="b"
        [genes]="genes()"
        [statusLabels]="words().status"
        [doneLabel]="words().done"
        [hoursLeftLabel]="words().hoursLeft"
        [labels]="words().band"
        [queued]="b.zone === 'queued'"
        (open)="choose(b)"
      />
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-rv-zoom {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--bx-space-2);
      margin-block-end: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-zoom-level {
      min-inline-size: 4em;
      text-align: center;
    }
    .bx-rv-zoom-btn {
      min-inline-size: 36px;
      min-block-size: 36px;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
      font: inherit;
      cursor: pointer;
    }
    .bx-rv-zoom-btn:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-rv-zoom-btn:disabled {
      color: var(--bx-text-muted);
      cursor: default;
    }
    .bx-rv-day {
      display: grid;
      gap: var(--bx-space-2);
      padding-block-start: var(--bx-space-2);
      border-block-start: var(--bx-line-width) dashed var(--bx-border);
    }
    .bx-rv[data-zoom='hours'] .bx-rv-day {
      gap: var(--bx-space-4);
      padding-block: var(--bx-space-4);
    }
    .bx-rv[data-zoom='week'] .bx-rv-day {
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
      gap: var(--bx-space-1) var(--bx-space-2);
      padding-block-start: var(--bx-space-1);
    }
    .bx-rv[data-zoom='week'] .bx-rv-day > :not(.bx-rv-day-line) {
      grid-column: 2;
    }
    .bx-rv-day-line {
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-night {
      margin: 0;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: calc(var(--bx-line-width) * 2) dashed var(--bx-text-muted);
      border-radius: var(--bx-radius);
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-night[data-planned='false'] {
      border-style: dotted;
    }
    .bx-rv-mark {
      margin: 0;
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-mark::before {
      content: '◆ ';
      color: var(--bx-accent);
    }
    .bx-rv-dayline {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      margin: 0;
      padding-block-start: var(--bx-space-1);
      border-block-start: var(--bx-line-width) dashed var(--bx-border);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
      white-space: nowrap;
    }
    .bx-rv-train {
      display: grid;
      gap: var(--bx-space-1);
    }
    .bx-rv-train-head {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      margin: 0;
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-train-label {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-prs {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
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
    }
    .bx-rv-pr-word {
      color: var(--bx-text-muted);
    }
    .bx-rv-scroll {
      max-block-size: var(--bx-river-max-height);
      overflow: auto;
      overscroll-behavior: contain;
      cursor: grab;
    }
    .bx-rv-scroll[data-panning] {
      cursor: grabbing;
      user-select: none;
    }
    .bx-rv-scroll:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-rv {
      position: relative;
      display: grid;
      gap: var(--bx-space-3);
    }
    .bx-rv-cols {
      display: grid;
      grid-template-columns: repeat(var(--bx-rv-columns, 1), minmax(0, 1fr));
      gap: var(--bx-space-3);
    }
    .bx-rv-head,
    .bx-rv-zone-label {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-zone {
      display: grid;
      gap: var(--bx-space-2);
      padding-block-start: var(--bx-space-2);
      border-block-start: var(--bx-line-width) solid var(--bx-border);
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
    .bx-rv-lane {
      margin: 0;
      padding-inline-start: var(--bx-space-2);
      border-inline-start: calc(var(--bx-line-width) * 2) dashed var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .bx-rv-lane[data-planned='false'] {
      border-inline-start-style: dotted;
    }
    .bx-rv-lane-word {
      color: var(--bx-text-muted);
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
    .bx-rv-lines {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      overflow: visible;
      pointer-events: none;
    }
    .bx-rv-line {
      fill: none;
      stroke: var(--bx-accent);
      stroke-width: 2;
    }
    .bx-rv-line[data-kind='waits'] {
      stroke-dasharray: 6 4;
    }
  `,
})
export class BxRiver {
  /** The queue names, one column each, left to right; a batch's `queue` picks its column. */
  readonly queues = input.required<readonly string[]>();
  readonly batches = input.required<readonly RiverBatch[]>();
  /** The present, for example "now 16:40". */
  readonly nowLabel = input.required<string>();
  readonly lanes = input<readonly RiverLane[]>([]);
  readonly blockers = input<readonly RiverBlocker[]>([]);
  /** The future zone's days, in order; a future batch with a `day` is drawn in it. */
  readonly days = input<readonly RiverDay[]>([]);
  /** Merge trains (F-033-T07), oldest first: the landed ones group the past, the others fill the Landing zone. */
  readonly trains = input<readonly RiverTrain[]>([]);
  readonly zoom = model<RiverZoom>('day');
  readonly labels = input<Partial<RiverLabels>>({});
  /** The selected batch's id. */
  readonly selected = model<string | null>(null);

  readonly open = output<RiverBatch>();
  /** A Blocked row's id (F-033-T06). */
  readonly blockerOpen = output<string>();

  protected readonly zones = RIVER_ZONES;
  protected readonly zooms = RIVER_ZOOMS;
  protected readonly zoomAt = computed(() => RIVER_ZOOMS.indexOf(this.zoom()));
  protected readonly genes = computed(() => this.zoomAt() >= RIVER_ZOOMS.indexOf('week'));
  protected readonly words = computed(() => ({ ...DEFAULT_LABELS, ...this.labels() }));
  protected checkTone(state: RiverCheckState): BadgeTone {
    return CHECK_TONE[state];
  }
  protected checkWord(state: RiverCheckState): string {
    return this.words().checks[state] ?? state;
  }
  protected readonly landing = computed(() => this.trains().filter((t) => !t.landed));
  /** The landed trains in order, each with its past batches and a day line when its day differs from the one before. */
  protected readonly pastGroups = computed(() => {
    let day: string | undefined;
    return this.trains()
      .filter((t) => t.landed)
      .map((train) => {
        const dayLine = train.day !== undefined && train.day !== day;
        day = train.day ?? day;
        const batches = this.batches().filter((b) => b.zone === 'past' && b.train === train.id);
        return { train, dayLine, batches };
      });
  });
  // F-033-T06: a wait is neutral with the waiting (locked) glyph; only a problem is red.
  protected readonly blockerItems = computed(() =>
    this.blockers().map((k): StepCardItem => ({
      id: k.id,
      title: k.title ?? '',
      state: k.kind === 'problem' ? 'blocked' : 'locked',
      stateWord: k.text,
      tone: k.kind === 'problem' ? 'danger' : 'neutral',
    })),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly width = signal(0);
  protected readonly narrow = computed(() => this.width() > 0 && this.width() < RIVER_PHONE_WIDTH);
  protected readonly tab = linkedSignal(() => this.queues()[0] ?? '');
  protected readonly tabs = computed(() => this.queues().map((q) => ({ id: q, label: q })));
  protected readonly columns = computed(() => (this.narrow() ? [this.tab()] : this.queues()));

  protected readonly byZone = computed(() => {
    const out: Record<RiverZone, RiverBatch[]> = { past: [], running: [], queued: [], future: [] };
    const known = new Set(this.days().map((d) => d.id));
    const landed = new Set(
      this.trains()
        .filter((t) => t.landed)
        .map((t) => t.id),
    );
    for (const b of this.batches()) {
      if (b.zone === 'future' && b.day !== undefined && known.has(b.day)) continue;
      if (b.zone === 'past' && b.train !== undefined && landed.has(b.train)) continue;
      out[b.zone].push(b);
    }
    return out;
  });

  protected readonly byDay = computed(() => {
    const out: Record<string, RiverBatch[]> = {};
    for (const d of this.days()) out[d.id] = [];
    for (const b of this.batches()) {
      if (b.zone === 'future' && b.day !== undefined) out[b.day]?.push(b);
    }
    return out;
  });

  private readonly links = computed(() => riverLinks(this.batches(), this.selected()));
  protected readonly paths = signal<readonly RiverPath[]>([]);

  constructor() {
    effect((onCleanup) => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(([entry]) =>
        this.width.set(Math.round(entry!.contentRect.width)),
      );
      observer.observe(this.host);
      onCleanup(() => observer.disconnect());
    });
    afterRenderEffect({
      earlyRead: () => {
        this.width();
        this.columns();
        return this.measure(this.links());
      },
      write: (paths) => this.paths.set(paths()),
    });
    let shown: RiverZoom | null = null;
    afterRenderEffect(() => {
      const zoom = this.zoom();
      if (shown !== null && shown !== zoom) this.keepInView();
      shown = zoom;
    });
  }

  protected step(by: 1 | -1): void {
    const at = Math.min(RIVER_ZOOMS.length - 1, Math.max(0, this.zoomAt() + by));
    this.zoom.set(RIVER_ZOOMS[at]!);
  }

  /** Ctrl and the wheel, or a trackpad pinch (which the browser sends as one), zoom; a plain scroll scrolls. */
  protected wheel(event: WheelEvent): void {
    if (!event.ctrlKey || event.deltaY === 0) return;
    event.preventDefault();
    this.step(event.deltaY > 0 ? 1 : -1);
  }

  /** A press that moves 4 px or more on empty river space (not a band or control) pans the area; touch scrolls natively. */
  private pan: { id: number; x: number; y: number; left: number; top: number } | null = null;
  protected readonly panning = signal(false);

  protected panStart(event: PointerEvent): void {
    if (event.button !== 0 || event.pointerType === 'touch') return;
    if ((event.target as Element).closest('bx-batch-band, button, a, input, select, textarea'))
      return;
    const area = event.currentTarget as HTMLElement;
    // The area holds the pointer from the press, so a drag that leaves it at once still pans (CI, F-041-T01).
    area.setPointerCapture?.(event.pointerId);
    this.pan = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: area.scrollLeft,
      top: area.scrollTop,
    };
  }

  protected panMove(event: PointerEvent): void {
    const pan = this.pan;
    if (!pan || pan.id !== event.pointerId) return;
    const dx = event.clientX - pan.x;
    const dy = event.clientY - pan.y;
    if (!this.panning()) {
      if (Math.hypot(dx, dy) < 4) return;
      this.panning.set(true);
    }
    const area = event.currentTarget as HTMLElement;
    area.scrollLeft = pan.left - dx;
    area.scrollTop = pan.top - dy;
  }

  protected panEnd(event: PointerEvent): void {
    if (this.pan?.id !== event.pointerId) return;
    this.pan = null;
    this.panning.set(false);
  }

  private keepInView(): void {
    const id = this.selected();
    const target =
      (id === null ? null : this.host.querySelector(`[data-batch-id="${CSS.escape(id)}"]`)) ??
      this.host.querySelector('.bx-rv-now');
    target?.scrollIntoView?.({ block: 'nearest' });
  }

  protected linkOf(id: string): string | null {
    if (id === this.selected()) return 'selected';
    return this.links().find((l) => l.from === id || l.to === id)?.kind ?? null;
  }

  protected choose(batch: RiverBatch): void {
    this.selected.set(batch.id);
    this.open.emit(batch);
  }

  /** Each line from the bottom of the earlier band to the top of the later one, in the river's own box. */
  private measure(links: readonly RiverLink[]): RiverPath[] {
    const river = this.host.querySelector('.bx-rv');
    if (!river) return [];
    const origin = river.getBoundingClientRect();
    const box = (id: string) =>
      this.host.querySelector(`[data-batch-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
    const out: RiverPath[] = [];
    for (const l of links) {
      const a = box(l.from);
      const b = box(l.to);
      if (!a || !b) continue;
      const [top, bottom] = a.top <= b.top ? [a, b] : [b, a];
      const x1 = top.left + top.width / 2 - origin.left;
      const y1 = top.bottom - origin.top;
      const x2 = bottom.left + bottom.width / 2 - origin.left;
      const y2 = bottom.top - origin.top;
      const mid = (y1 + y2) / 2;
      out.push({
        key: `${l.from}>${l.to}`,
        d: `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`,
        kind: l.kind,
      });
    }
    return out;
  }
}
