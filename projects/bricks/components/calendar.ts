import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  effect,
  type ElementRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { BxIcon } from './icon';
import { BxIconButton } from './icon-button';
import { BxStepCard, type StepCardItem } from './step-card';

export type CalendarView = 'week' | 'month';

/** F-029-T08: an item of a session or a night, drawn as its own card in the week view; a click emits `itemSelect`. */
export interface CalendarItem {
  readonly id: string;
  /** A short mark before the title, such as a project's emoji. */
  readonly icon?: string;
  readonly title: string;
  /** The duration in the host's words, such as "45 min". */
  readonly duration?: string;
  /** One line, cut with an ellipsis when it does not fit. */
  readonly description?: string;
  /** F-029-T14: a draft step waiting for Confirm: its card is dashed and says so in `draftLabel`'s words. */
  readonly draft?: boolean;
}

/** F-029-T08: the headings of a day's two lanes, the owner's sessions and the night runs. */
export interface CalendarLanes {
  readonly sessions: string;
  readonly nights: string;
  /** F-073-T01: the landings lane's heading. */
  readonly landings?: string;
}

/** F-029-T11: a time of day, "HH:MM" (24 h); an end at or before the start is on the next day. */
export interface CalendarTime {
  readonly start: string;
  readonly end: string;
}

export interface CalendarSession {
  readonly id: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly label: string;
  /** Text items join the session card's subtitle; object items are cards of their own (F-029-T08). */
  readonly items: readonly (string | CalendarItem)[];
  /** F-029-T11: when it starts and ends; without it the session sits at the top of its day. */
  readonly time?: CalendarTime;
  /** F-033-T10: kept, planned or unplanned, in words in the planner's cells; the border repeats it. */
  readonly state?: CalendarSlotState;
}

/** F-033-T10: a session's or a night's state, said in words. */
export type CalendarSlotState = 'kept' | 'planned' | 'unplanned';

const SLOT_LABELS: Record<CalendarSlotState, string> = {
  kept: 'kept',
  planned: 'planned',
  unplanned: 'unplanned',
};

/** F-033-T10: a step dropped on a day, or on a session or night (`slot`, its id). */
export interface CalendarStepDrop {
  readonly stepId: string;
  readonly date: string;
  readonly slot?: string;
}

/** F-034-T01: a day off (no work planned) or a public holiday (shown, not a day off unless also marked so). */
export type CalendarMarkKind = 'off' | 'holiday';

export interface CalendarDayMark {
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly kind: CalendarMarkKind;
  /** The holiday's name, given by the host (e.g. "Christmas"). */
  readonly label?: string;
}

/** The calendar's words for the marks and the mark modes; English by default, the host passes its own. */
export interface CalendarMarkLabels {
  readonly off: string;
  readonly holiday: string;
  /** The name of the mark-mode buttons' group. */
  readonly mark: string;
}

const MARK_LABELS: CalendarMarkLabels = { off: 'Day off', holiday: 'Holiday', mark: 'Mark days' };

/** F-029-T15: the view buttons' words; English by default, the host passes its own. */
export interface CalendarViewLabels {
  readonly week: string;
  readonly month: string;
  /** The name of the view buttons' group; by default the calendar's `label` and " view". */
  readonly group?: string;
}
const MARK_ICONS: Record<CalendarMarkKind, string> = { off: 'day-off', holiday: 'holiday' };
const MARK_KINDS: readonly CalendarMarkKind[] = ['off', 'holiday'];

export interface CalendarNightSlot {
  readonly id: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly items: readonly (string | CalendarItem)[];
  readonly hours: number;
  readonly model: string;
  /** F-029-T11: when it starts and ends; a night that ends at or before its start ends the next morning. */
  readonly time?: CalendarTime; /** F-029-T10: the hours left to fill, shown as an empty slot after its items. */
  readonly free?: number;
  /** F-033-T10: kept, planned or unplanned, in words in the planner's cells. */
  readonly state?: CalendarSlotState;
  /** F-033-T38: named icon buttons drawn on the slot (Pause, Stop, Resume); a click emits `nightAction`. */
  readonly actions?: readonly CalendarNightAction[];
}

/** F-033-T38: an action on a night slot: an icon button named by `label` (its accessible name and tooltip). */
export interface CalendarNightAction {
  readonly id: string;
  /** The icon's name in the set (`ICON_NAMES`). */
  readonly icon: string;
  readonly label: string;
}

/** F-073-T01: a merge train (several PRs landed in one CI run) or a single PR. */
export type CalendarLandingKind = 'train' | 'pr';
export type CalendarLandingState = 'queued' | 'running' | 'merged' | 'failed';

/** F-073-T01: a landing on a day, in its own lane: its kind, PR count, expected merge time and state. */
export interface CalendarLanding {
  readonly id: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly kind: CalendarLandingKind;
  /** How many PRs it lands (1 for a single PR). */
  readonly prs: number;
  /** The expected merge time, "HH:MM" (24 h). */
  readonly at?: string;
  readonly state: CalendarLandingState;
}

/** F-073-T01: the landing words; English by default, the host passes its own. */
export interface CalendarLandingLabels extends Record<
  CalendarLandingKind | CalendarLandingState,
  string
> {
  /** The count's word after the number ("3 PRs"). */
  readonly prs: string;
}

const LANDING_LABELS: CalendarLandingLabels = {
  train: 'Train',
  pr: 'PR',
  prs: 'PRs',
  queued: 'queued',
  running: 'running',
  merged: 'merged',
  failed: 'failed',
};

/** F-031-T02: maps a CalendarSession to the shared StepCardItem model rendered in `block` size. */
export function calendarSessionToStepCard(session: CalendarSession): StepCardItem {
  return {
    id: session.id,
    title: session.label,
    start: session.date,
    subtitle: textItems(session.items) || undefined,
    meta: session.time && timeRange(session.time),
    tone: 'accent',
  };
}

function textItems(items: readonly (string | CalendarItem)[]): string {
  return items.filter((i) => typeof i === 'string').join(', ');
}

/** F-029-T08: the object items of a session or night, each drawn as a card. */
export function calendarItemCards(items: readonly (string | CalendarItem)[]): CalendarItem[] {
  return items.filter((i) => typeof i !== 'string');
}

/** F-029-T08: maps a CalendarItem to a block step card: icon and title, then duration, then one line of description. */
export function calendarItemToStepCard(item: CalendarItem, draftLabel = 'Draft'): StepCardItem {
  return {
    id: item.id,
    title: item.title,
    projectMark: item.icon,
    subtitle: item.duration,
    meta: item.description,
    draft: item.draft ? draftLabel : undefined,
  };
}

/** F-031-T02: maps a CalendarNightSlot to the shared StepCardItem model rendered in `block` size. */
export function calendarNightToStepCard(night: CalendarNightSlot): StepCardItem {
  return {
    id: night.id,
    title: `${night.hours} h · ${night.model}`,
    start: night.date,
    subtitle: textItems(night.items) || undefined,
    meta: night.time && timeRange(night.time),
    tone: 'neutral',
  };
}

/** F-029-T11: "19:00–20:30", both times, so a night that ends the next morning says so in its name. */
function timeRange(time: CalendarTime): string {
  return `${time.start}–${time.end}`;
}

function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** F-029-T11: one day's part of a timed session or night on the week's hour axis. */
interface TimedSegment {
  readonly key: string;
  readonly id: string;
  readonly iso: string;
  readonly column: number;
  readonly from: number;
  readonly to: number;
  /** The first part shown carries the card and its name; a later part only marks where it goes on. */
  readonly first: boolean;
  readonly session?: CalendarSession;
  readonly night?: CalendarNightSlot;
  readonly title: string;
  readonly until: string;
  lane: number;
  lanes: number;
}

const DAY_MS = 86_400_000;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
let nextCalendarId = 0;

function parseDay(iso: string): number {
  const t = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(t) ? 0 : Math.floor(t / DAY_MS);
}

function formatDay(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

function mondayOf(day: number): number {
  const dow = new Date(day * DAY_MS).getUTCDay(); // 0=Sun..6=Sat
  const offset = dow === 0 ? 6 : dow - 1;
  return day - offset;
}

/**
 * F-024-T02: week and month calendar placing owner sessions (with their items) and night slots
 * (items, hours, model) on days. Sessions can be moved by drag-and-drop or keyboard arrows.
 */
@Component({
  selector: 'bx-calendar',
  imports: [BxIcon, BxIconButton, BxStepCard, NgTemplateOutlet],
  template: `
    <div class="bx-cal" data-testid="bx-calendar">
      <div class="bx-cal-head">
        @if (showLabel()) {
          <span class="bx-cal-title">{{ label() }}</span>
        }
        <div class="bx-cal-tools">
          <div class="bx-cal-group" role="group" [attr.aria-label]="viewWords().group ?? label() + ' view'">
            <button
              type="button"
              class="bx-cal-btn"
              [class.bx-calendar-active]="view() === 'week'"
              [attr.aria-pressed]="view() === 'week'"
              data-cal-view="week"
              (click)="view.set('week')"
            >
              {{ viewWords().week }}
            </button>
            <button
              type="button"
              class="bx-cal-btn"
              [class.bx-calendar-active]="view() === 'month'"
              [attr.aria-pressed]="view() === 'month'"
              data-cal-view="month"
              (click)="view.set('month')"
            >
              {{ viewWords().month }}
            </button>
          </div>
          @if (dayMarks()) {
          <div class="bx-cal-group" role="group" [attr.aria-label]="words().mark">
            @for (kind of markKinds; track kind) {
              <button
                type="button"
                class="bx-cal-btn"
                [class.bx-calendar-active]="markMode() === kind"
                [attr.aria-pressed]="markMode() === kind"
                [attr.data-cal-mark-mode]="kind"
                (click)="markMode.set(markMode() === kind ? null : kind)"
              >
                <bx-icon [name]="markIcon[kind]" />
                {{ words()[kind] }}
              </button>
            }
          </div>
          }
        </div>
        <!-- F-033-T23: the host's own controls on the head row, at its far end. -->
        <div class="bx-cal-host"><ng-content select="[bx-calendar-tools]" /></div>
      </div>

      <!-- B-135: while days are out of view the area takes the focus, so the arrow keys reach them. -->
      <div
        #scroller
        class="bx-cal-scroll"
        [attr.tabindex]="scrolls() ? 0 : null"
        [attr.role]="scrolls() ? 'group' : null"
        [attr.aria-label]="scrolls() ? label() : null"
      >
        <div
          #grid
          class="bx-cal-grid"
          [class.bx-calendar-squares]="compact()"
          [class.bx-calendar-planner]="planner()"
          [class.bx-calendar-timed]="timed().hours.length > 0"
          role="region"
          [attr.aria-label]="label()"
          [attr.aria-describedby]="hintId"
          (keydown.escape)="selectedDay() !== null && pickDay(null)"
        >
          <p class="bx-sr-only" [id]="hintId">{{ moveHint() }}</p>
          @if (timed().hours.length) {
            <div class="bx-cal-wd" aria-hidden="true"></div>
          }
          @for (wd of weekdays(); track $index) {
            <div class="bx-cal-wd">{{ wd }}</div>
          }
          @if (timed().hours.length) {
            <div class="bx-cal-gut" aria-hidden="true"></div>
          }
          @for (day of days(); track day.iso) {
            <div
              class="bx-cal-day"
              [class.bx-calendar-outside]="day.outside"
              [class.bx-calendar-off]="day.kinds.includes('off')"
              [attr.data-cal-day]="day.iso"
              [attr.data-cal-marks]="day.kinds.length ? day.kinds.join(' ') : null"
              [class.bx-calendar-layers]="planner()"
              [attr.data-drop-over]="dropOver() === 'day:' + day.iso ? '' : null"
              [attr.data-selected]="planner() && selectedDay() === day.iso ? '' : null"
              (dragover)="onDragOver($event, 'day:' + day.iso)"
              (dragleave)="dropOver.set(null)"
              (drop)="onDrop($event, day.iso)"
            >
              @if (markMode(); as kind) {
                <button
                  type="button"
                  class="bx-cal-toggle"
                  [attr.data-cal-toggle]="day.iso"
                  [attr.aria-pressed]="day.kinds.includes(kind)"
                  [attr.aria-label]="day.iso + ': ' + words()[kind].toLowerCase()"
                  (click)="dayToggle.emit({ date: day.iso, kind })"
                >
                  {{ compact() ? day.num : day.iso.slice(5) }}
                </button>
              } @else if (planner()) {
                <button
                  type="button"
                  class="bx-cal-num bx-cal-daybtn"
                  [attr.aria-pressed]="selectedDay() === day.iso"
                  (click)="pickDay(selectedDay() === day.iso ? null : day.iso)"
                >
                  {{ day.num }}<span class="bx-sr-only">&ngsp;{{ day.iso }}</span>
                </button>
              } @else if (view() === 'month') {
                <span class="bx-cal-num">{{ day.num }}</span>
              } @else {
                <span class="bx-cal-date">{{ day.iso.slice(5) }}</span>
              }
              @for (m of day.marks; track m.kind) {
                <span class="bx-cal-mark" [attr.data-cal-mark]="m.kind" [attr.title]="markText(m)">
                  <bx-icon [name]="markIcon[m.kind]" />
                  <span [class.bx-sr-only]="compact()">{{ markText(m) }}</span>
                </span>
              }
              <!-- F-033-T25: the planner puts the night first and the session beside it, as NERV's mock. -->
              @for (lane of laneOrder(); track lane) {
              @if (lane === 'sessions') {
              @if (day.sessions.length) {
              <div class="bx-cal-lane" data-cal-lane="sessions">
              @if (!compact() && lanes(); as ln) {
                <span class="bx-cal-lane-head">{{ ln.sessions }}</span>
              }
              @for (s of day.sessions; track s.id) {
                @if (compact()) {
                  <button
                    type="button"
                    class="bx-cal-chip"
                    draggable="true"
                    [attr.data-cal-session]="s.id"
                    [attr.data-state]="s.state ?? null"
                    [attr.data-drop-over]="dropOver() === 'slot:' + s.id ? '' : null"
                    [attr.aria-label]="startOf(s) + s.label + ', ' + s.date + stateText(s)"
                    [attr.title]="startOf(s) + s.label"
                    (dragstart)="onDragStart($event, s.id)"
                    (keydown)="onSessionKey($event, s)"
                    (click)="sessionSelect.emit(s)"
                    (dragover)="onDragOver($event, 'slot:' + s.id)"
                    (drop)="onDrop($event, day.iso, s.id)"
                  >
                    <bx-icon [name]="planner() ? 'face' : 'owner-check'" />
                    @if (s.time) {
                      <span class="bx-cal-chip-time">{{ s.time.start }}</span>&ngsp;
                    }
                    <span class="bx-cal-chip-words">{{ s.label }}</span>
                  </button>
                } @else {
                  <ng-container *ngTemplateOutlet="sessionBlock; context: { $implicit: s }" />
                }
              }
              </div>
              }
              } @else {
              @if (day.nights.length) {
              <div class="bx-cal-lane" data-cal-lane="nights">
              @if (!compact() && lanes(); as ln) {
                <span class="bx-cal-lane-head">{{ ln.nights }}</span>
              }
              @for (n of day.nights; track n.id) {
                @if (compact()) {
                  <button
                    type="button"
                    class="bx-cal-chip bx-calendar-night"
                    [attr.data-cal-night]="n.id"
                    [attr.data-state]="n.state ?? null"
                    [attr.data-drop-over]="dropOver() === 'slot:' + n.id ? '' : null"
                    (dragover)="onDragOver($event, 'slot:' + n.id)"
                    (drop)="onDrop($event, day.iso, n.id)"
                    (click)="nightSelect.emit(n)"
                    [attr.title]="startOf(n) + n.hours + ' h · ' + n.model"
                    [attr.aria-label]="
                      startOf(n) + n.hours + ' h · ' + n.model + (n.state ? ', ' + slotWords()[n.state] : '')
                    "
                  >
                    <bx-icon name="night-run" />
                    @if (n.time) {
                      <span class="bx-cal-chip-time">{{ n.time.start }}</span>&ngsp;
                    }
                    <span class="bx-cal-chip-words">{{ n.hours }} h · {{ n.model }}</span>
                    @if (n.state) {
                      <span class="bx-sr-only">{{ slotWords()[n.state] }}</span>
                    }
                  </button>
                  <ng-container *ngTemplateOutlet="nightActions; context: { $implicit: n }" />
                } @else {
                  <ng-container *ngTemplateOutlet="nightBlock; context: { $implicit: n }" />
                }
              }
              </div>
              }
              }
              }
              @if (day.landings.length) {
              <div class="bx-cal-lane" data-cal-lane="landings">
              @if (!compact() && lanes()?.landings; as head) {
                <span class="bx-cal-lane-head">{{ head }}</span>
              }
              @for (l of day.landings; track l.id) {
                <button
                  type="button"
                  class="bx-cal-chip bx-calendar-landing"
                  [attr.data-cal-landing]="l.id"
                  [attr.data-state]="l.state"
                  [attr.aria-label]="landingText(l)"
                  [attr.title]="landingText(l)"
                  (click)="landingSelect.emit(l)"
                >
                  <bx-icon name="chain" />
                  @if (l.at) {
                    <span class="bx-cal-chip-time">{{ l.at }}</span>&ngsp;
                  }
                  <span class="bx-cal-chip-words">{{ landingWords(l) }}</span>
                </button>
              }
              </div>
              }
            </div>
          }
          @if (timed().hours.length) {
            <div
              class="bx-cal-hours"
              [style.grid-template-rows]="'repeat(' + timed().hours.length + ', minmax(20px, auto))'"
            >
              @for (h of timed().hours; track h; let row = $index) {
                <div class="bx-cal-hour" [attr.data-cal-hour]="h" [style.grid-row]="row + 1">
                  {{ hourText(h) }}
                </div>
                @for (day of days(); track day.iso; let col = $index) {
                  <div
                    class="bx-cal-cell"
                    [style.grid-row]="row + 1"
                    [style.grid-column]="col + 2"
                    (dragover)="onDragOver($event)"
                    (drop)="onDrop($event, day.iso)"
                  ></div>
                }
              }
              @for (seg of timed().segments; track seg.key) {
                @if (seg.first) {
                  <div
                    class="bx-cal-seg"
                    [attr.data-cal-at]="seg.iso"
                    [style.grid-row]="rowsOf(seg)"
                    [style.grid-column]="seg.column"
                    [style.inline-size.%]="100 / seg.lanes"
                    [style.margin-inline-start.%]="(100 * seg.lane) / seg.lanes"
                  >
                    @if (seg.session; as s) {
                      <ng-container *ngTemplateOutlet="sessionBlock; context: { $implicit: s }" />
                    } @else if (seg.night; as n) {
                      <ng-container *ngTemplateOutlet="nightBlock; context: { $implicit: n }" />
                    }
                  </div>
                } @else {
                  <div
                    class="bx-cal-seg bx-cal-cont"
                    aria-hidden="true"
                    [attr.data-cal-at]="seg.iso"
                    [attr.data-cal-cont]="seg.id"
                    [style.grid-row]="rowsOf(seg)"
                    [style.grid-column]="seg.column"
                    [style.inline-size.%]="100 / seg.lanes"
                    [style.margin-inline-start.%]="(100 * seg.lane) / seg.lanes"
                    [attr.title]="seg.title"
                  >
                    {{ seg.title }} → {{ seg.until }}
                  </div>
                }
              }
            </div>
          }
        </div>
      </div>
      @if (legend()) {
        <p class="bx-cal-legend">{{ legend() }}</p>
      }
    </div>
    <ng-template #sessionBlock let-s>
      <bx-step-card
        class="bx-cal-card"
        size="block"
        [item]="sessionCard(s)"
        [draggable]="true"
        [attr.data-cal-session]="s.id"
        (dragstart)="onDragStart($event, s.id)"
        (keydown)="onSessionKey($event, s)"
        (open)="sessionSelect.emit(s)"
      />
      <ng-container *ngTemplateOutlet="itemCards; context: { $implicit: s.items }" />
    </ng-template>
    <ng-template #nightBlock let-n>
      <bx-step-card
        class="bx-cal-card"
        size="block"
        [item]="nightCard(n)"
        [attr.data-cal-night]="n.id"
        (open)="nightSelect.emit(n)"
      />
      <ng-container *ngTemplateOutlet="itemCards; context: { $implicit: n.items }" />
      @if (n.free) {
        <button type="button" class="bx-cal-free" [attr.data-cal-free]="n.id" (click)="slotSelect.emit(n)">
          {{ n.free }} {{ freeLabel() }}
        </button>
      }
      <ng-container *ngTemplateOutlet="nightActions; context: { $implicit: n }" />
    </ng-template>
    <!-- F-033-T38: a night's named actions, icon buttons beside its chip or card, never inside the chip's button. -->
    <ng-template #nightActions let-n>
      @if (n.actions?.length) {
        <div class="bx-cal-actions" role="group" [attr.aria-label]="n.hours + ' h · ' + n.model">
          @for (a of n.actions; track a.id) {
            <bx-icon-button
              size="sm"
              [icon]="a.icon"
              [label]="a.label"
              [attr.data-cal-night-action]="a.id"
              (pressed)="nightAction.emit({ action: a.id, slot: n })"
            />
          }
        </div>
      }
    </ng-template>
    <ng-template #itemCards let-items>
      @for (it of itemCardsOf(items); track it.id) {
        <bx-step-card
          class="bx-cal-item"
          size="block"
          [item]="itemCard(it, draftLabel())"
          [attr.data-cal-item]="it.id"
          (open)="itemSelect.emit($event)"
        />
      }
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-cal {
      display: grid;
      gap: var(--bx-space-3);
    }
    .bx-cal-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2);
    }
    .bx-cal-title {
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
      color: var(--bx-text);
    }
    .bx-cal-tools {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
    }
    .bx-cal-host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
      margin-inline-start: auto;
    }
    .bx-cal-host:empty {
      display: none;
    }
    .bx-cal-legend {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
    }
    .bx-cal-group {
      display: inline-flex;
      gap: var(--bx-space-1);
    }
    .bx-cal-btn {
      box-sizing: border-box;
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      cursor: pointer;
    }
    .bx-cal-btn bx-icon,
    .bx-cal-mark bx-icon {
      --bx-icon-size: 1em;
    }
    .bx-cal-btn.bx-calendar-active {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
      border-color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-cal-scroll {
      overflow-x: auto;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
    }
    .bx-cal-grid {
      min-width: 630px;
      display: grid;
      grid-template-columns: repeat(7, minmax(90px, 1fr));
    }
    .bx-cal-wd {
      padding: var(--bx-space-1) var(--bx-space-2);
      background: var(--bx-surface-sunken);
      border-bottom: var(--bx-line-width) solid var(--bx-border);
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      color: var(--bx-text-muted);
    }
    .bx-cal-day {
      min-block-size: 88px;
      padding: var(--bx-space-1);
      border-inline-end: var(--bx-line-width) solid var(--bx-border);
      border-bottom: var(--bx-line-width) solid var(--bx-border);
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
    }
    .bx-cal-day.bx-calendar-outside,
    .bx-cal-day.bx-calendar-off {
      background: var(--bx-surface-sunken);
    }
    /* F-034-T01: the month view as small day squares; the week view keeps its wide columns. */
    .bx-cal-grid.bx-calendar-squares {
      min-width: 0;
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }
    .bx-calendar-squares .bx-cal-wd {
      padding: 2px;
      overflow: hidden;
      text-align: center;
    }
    .bx-calendar-squares .bx-cal-day {
      /* A square as wide as its column; content that needs more grows it taller, never wider. */
      min-block-size: auto;
      aspect-ratio: 1;
      padding: 2px;
      gap: 2px;
      min-inline-size: 0;
    }
    .bx-cal-num {
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      color: var(--bx-text);
    }
    .bx-cal-mark {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text);
    }
    .bx-cal-toggle {
      box-sizing: border-box;
      align-self: start;
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: 0 var(--bx-space-1);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      cursor: pointer;
    }
    .bx-cal-toggle[aria-pressed='true'] {
      border-style: solid;
      border-color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    /* B-039: a chip wraps its words rather than cutting them, and too narrow for them shows its icon and time. */
    .bx-cal-chip {
      box-sizing: border-box;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      column-gap: var(--bx-space-1);
      container-type: inline-size;
      inline-size: 100%;
      min-inline-size: 0;
      min-block-size: 24px;
      padding: 0 var(--bx-space-1);
      overflow-wrap: break-word;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      text-align: start;
      cursor: grab;
    }
    .bx-cal-chip bx-icon {
      --bx-icon-size: 1em;
      flex: none;
    }
    /* B-044-T02: the time paints above the chip's absolutely placed state words (a night's .bx-sr-only), which sit
       over it otherwise and leave axe unable to judge the time's contrast. */
    .bx-cal-chip-time {
      position: relative;
      z-index: 1;
      white-space: nowrap;
    }
    .bx-cal-chip-words {
      min-inline-size: 0;
    }
    @container (max-width: 4.5em) {
      .bx-cal-chip-words {
        display: none;
      }
    }
    /* B-044: narrower than its icon and time on one line, a chip with a start time shows the time alone. */
    @container (max-width: 4em) {
      .bx-cal-chip bx-icon:has(+ .bx-cal-chip-time) {
        display: none;
      }
    }
    /* F-033-T25: a planner chip too narrow for its time shows its icon alone; the time stays in its name and title. */
    @container (max-width: 3em) {
      .bx-calendar-planner .bx-cal-chip bx-icon:has(+ .bx-cal-chip-time) {
        display: inline-flex;
      }
      .bx-calendar-planner .bx-cal-chip-time {
        display: none;
      }
    }
    .bx-cal-chip.bx-calendar-night {
      line-height: 22px;
      cursor: pointer;
    }
    /* F-073-T01: a landing says its state in words; the border repeats it. */
    .bx-cal-chip.bx-calendar-landing {
      cursor: pointer;
    }
    .bx-cal-chip.bx-calendar-landing[data-state='queued'] {
      border-style: dashed;
    }
    .bx-cal-chip.bx-calendar-landing[data-state='running'] {
      border-color: var(--bx-accent);
    }
    .bx-cal-chip.bx-calendar-landing[data-state='merged'] {
      border-color: var(--bx-ok);
    }
    .bx-cal-chip.bx-calendar-landing[data-state='failed'] {
      border-color: var(--bx-danger);
      border-width: calc(var(--bx-line-width) * 2);
    }
    /* F-033-T10: the planner's cells: session and night side by side, the state's border, drops and the picked day. */
    .bx-cal-day.bx-calendar-layers {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-content: start;
      container-type: inline-size;
    }
    /* F-033-T25: every planner cell of a row as tall as the tallest, as NERV's mock. */
    .bx-calendar-planner .bx-cal-day {
      align-self: stretch;
    }
    /* B-039: a cell too narrow for two chips side by side stacks the session and the night (F-033-T25: two icons).
       In px (B-123): two chips of 24 px each need this much whatever the theme's text size. */
    @container (max-width: 38.5px) {
      .bx-cal-day.bx-calendar-layers > .bx-cal-lane {
        grid-column: 1 / -1;
      }
    }
    .bx-cal-day.bx-calendar-layers > :not(.bx-cal-lane) {
      grid-column: 1 / -1;
    }
    .bx-cal-chip[data-state='planned'] {
      border-style: dashed;
    }
    .bx-cal-chip[data-state='unplanned'] {
      border-style: dotted;
    }
    .bx-cal-day[data-drop-over],
    .bx-cal-chip[data-drop-over] {
      outline: calc(var(--bx-line-width) * 2) dashed var(--bx-accent);
      outline-offset: -2px;
    }
    .bx-cal-day[data-selected] {
      box-shadow: inset 0 0 0 calc(var(--bx-line-width) * 2) var(--bx-accent);
    }
    .bx-cal-daybtn {
      align-self: start;
      justify-self: start;
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: 0 2px;
      border: 0;
      border-radius: var(--bx-radius-sm);
      background: none;
      text-align: start;
      cursor: pointer;
    }
    .bx-cal-daybtn[aria-pressed='true'] {
      color: var(--bx-accent);
      text-decoration: underline;
    }
    .bx-cal-daybtn:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-cal-date {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-cal-card {
      cursor: grab;
    }
    .bx-cal-lane {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      min-inline-size: 0;
    }
    .bx-cal-lane-head {
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      color: var(--bx-text-muted);
    }
    .bx-cal-item {
      margin-inline-start: var(--bx-space-2);
    }
    /* F-029-T10: a night's free hours, an empty slot to fill, said in words. */
    .bx-cal-free {
      box-sizing: border-box;
      margin-inline-start: var(--bx-space-2);
      min-block-size: 24px;
      padding: 0 var(--bx-space-1);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: transparent;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
      text-align: start;
      cursor: pointer;
    }
    /* F-033-T38: a night's actions in a row after it, wrapping in a narrow cell. */
    .bx-cal-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
    }
    .bx-cal-free:hover {
      border-color: var(--bx-accent);
      color: var(--bx-text);
    }
    /* F-029-T11: the week's hour axis, a gutter of hours before the days; rows grow to fit their cards. */
    .bx-cal-grid.bx-calendar-timed {
      min-width: calc(630px + 3rem);
      grid-template-columns: 3rem repeat(7, minmax(90px, 1fr));
    }
    .bx-cal-gut {
      border-bottom: var(--bx-line-width) solid var(--bx-border);
      border-inline-end: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-cal-hours {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: subgrid;
    }
    .bx-cal-hour {
      grid-column: 1;
      padding: 0 var(--bx-space-1);
      border-inline-end: var(--bx-line-width) solid var(--bx-border);
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
      text-align: end;
    }
    .bx-cal-cell {
      border-inline-end: var(--bx-line-width) solid var(--bx-border);
      border-bottom: var(--bx-line-width) dashed var(--bx-border);
    }
    .bx-cal-seg {
      box-sizing: border-box;
      z-index: 1;
      min-inline-size: 0;
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      padding: 2px;
    }
    .bx-cal-cont {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
    }
  `,
})
export class BxCalendar {
  readonly label = input('Calendar');
  /** Reference ISO date (YYYY-MM-DD) for the displayed week or month. */
  readonly anchorDate = input.required<string>();
  readonly view = model<CalendarView>('week');
  readonly sessions = input<readonly CalendarSession[]>([]);
  readonly nightSlots = input<readonly CalendarNightSlot[]>([]);
  /** Emitted when a session is moved to another day by drag-and-drop or keyboard. */
  readonly sessionMove = output<{ id: string; date: string }>();
  /** F-033-T13: a click or Enter on a session (chip or card) gives it, so the host opens its panel. */
  readonly sessionSelect = output<CalendarSession>();
  /** F-033-T13: a click or Enter on a night (chip or card) gives it. */
  readonly nightSelect = output<CalendarNightSlot>();
  /** F-033-T38: a click on one of a night's actions gives the action's id and the slot. */
  readonly nightAction = output<{ action: string; slot: CalendarNightSlot }>();
  /** F-073-T01: merge trains and single PRs, each in its day's landings lane. */
  readonly landings = input<readonly CalendarLanding[]>([]);
  readonly landingLabels = input<Partial<CalendarLandingLabels>>({});
  /** F-073-T01: a click or Enter on a landing gives it. */
  readonly landingSelect = output<CalendarLanding>();
  protected readonly landingWordsOf = computed(() => ({
    ...LANDING_LABELS,
    ...this.landingLabels(),
  }));
  /** F-073-T01: "Train · 3 PRs · merged"; the time comes before it on the chip. */
  protected landingWords(l: CalendarLanding): string {
    const w = this.landingWordsOf();
    const count = l.kind === 'train' ? ` · ${l.prs} ${w.prs}` : '';
    return `${w[l.kind]}${count} · ${w[l.state]}`;
  }
  protected landingText(l: CalendarLanding): string {
    return `${l.at ? `${l.at} ` : ''}${this.landingWords(l)}, ${l.date}`;
  }
  /** F-034-T01: days off and holidays, each marked with an icon and words. */
  readonly marks = input<readonly CalendarDayMark[]>([]);
  readonly markLabels = input<Partial<CalendarMarkLabels>>({});
  /** F-034-T01: in a mark mode, a day's toggle asks the host to add or remove that mark; the host saves it. */
  readonly dayToggle = output<{ date: string; kind: CalendarMarkKind }>();
  protected readonly markMode = signal<CalendarMarkKind | null>(null);
  protected readonly markKinds = MARK_KINDS;
  protected readonly markIcon = MARK_ICONS;
  protected readonly words = computed(() => ({ ...MARK_LABELS, ...this.markLabels() }));
  /**
   * F-029-T15: replaces the view buttons' words, "Week" and "Month" by default, and the accessible name of their
   * group, by default `label` and " view" ("Calendar view"); a word left out keeps its default.
   */
  readonly viewLabels = input<Partial<CalendarViewLabels>>({});
  protected readonly viewWords = computed(() => ({
    week: 'Week',
    month: 'Month',
    ...this.viewLabels(),
  }));

  /** B-010-T01: the weekday names, Monday first (English by default). */
  readonly weekdayNames = input<readonly string[]>(WEEKDAYS);
  /** F-033-T23: the title before the view buttons; off where the host's panel names the calendar. */
  readonly showLabel = input(true);
  /** F-033-T23: the Day off and Holiday buttons; off where the host marks days elsewhere. */
  readonly dayMarks = input(true);
  /** F-033-T23: where a week starts: on Monday, or on the anchor day (seven days from it). */
  readonly weekFrom = input<'monday' | 'anchor'>('monday');
  /** F-033-T23: one muted line under the days in the host's words (what the icons and borders say). */
  readonly legend = input('');
  /** F-033-T23: the weekday names in the order the days are drawn. */
  protected readonly weekdays = computed(() => {
    const names = this.weekdayNames();
    if (this.view() !== 'week' || this.weekFrom() !== 'anchor') return names;
    const at = (parseDay(this.anchorDate()) - mondayOf(parseDay(this.anchorDate()))) % 7;
    return [...names.slice(at), ...names.slice(0, at)];
  });
  /** F-033-T23: the first day of the week shown. */
  private weekStart(anchor: number): number {
    return this.weekFrom() === 'anchor' ? anchor : mondayOf(anchor);
  }
  /** B-010-T01: how to move a session, read once as the grid's description (English by default). */
  readonly moveHint = input('Use arrow keys or drag to move a session to another day.');
  protected readonly hintId = `bx-cal-hint-${nextCalendarId++}`;
  protected readonly sessionCard = calendarSessionToStepCard;
  protected readonly itemCardsOf = calendarItemCards;
  protected readonly itemCard = calendarItemToStepCard;
  /** F-029-T08: when given, the week view shows a day's sessions and nights as two lanes under these headings. */
  readonly lanes = input<CalendarLanes | null>(null);
  /** F-029-T08: a click or Enter on an item card gives its id. */
  readonly itemSelect = output<string>();
  protected readonly nightCard = calendarNightToStepCard;
  /** F-029-T10: the words after a night's free hours ("2 h free"); English by default. */
  readonly freeLabel = input('h free');
  /** F-029-T14: the word a draft item card shows and is named by; English by default. */
  readonly draftLabel = input('Draft');
  /** F-029-T10: a click or Enter on a night's free hours gives the night, so the host can put a step there. */
  readonly slotSelect = output<CalendarNightSlot>();
  /**
   * F-033-T10: the river's planning calendar: the month's square cells in the week too (no hour axis), a session and
   * a night side by side in a cell with their state in words, a day picked by a click (`selectedDay`, `daySelect`).
   */
  readonly planner = input(false);
  /** F-033-T10: the two layers the host shows or hides. */
  readonly showSessions = input(true);
  readonly showNights = input(true);
  readonly slotLabels = input<Partial<Record<CalendarSlotState, string>>>({});
  readonly selectedDay = model<string | null>(null);
  /** The picked day, or null when the selected day is clicked again or Escape is pressed in the grid (B-042-T01). */
  readonly daySelect = output<string | null>();
  /** F-033-T10: a step dragged from outside (its id as text) dropped on a day or a slot. */
  readonly stepDrop = output<CalendarStepDrop>();
  /** F-033-T25: the planner draws the night first, as NERV's mock. */
  protected readonly laneOrder = computed(() =>
    this.planner() ? (['nights', 'sessions'] as const) : (['sessions', 'nights'] as const),
  );
  protected readonly compact = computed(() => this.view() === 'month' || this.planner());
  protected readonly slotWords = computed(() => ({ ...SLOT_LABELS, ...this.slotLabels() }));
  protected readonly dropOver = signal<string | null>(null);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly grid = viewChild.required<ElementRef<HTMLElement>>('grid');
  /** B-135: the days are wider than their area, which then scrolls sideways. */
  protected readonly scrolls = signal(false);

  constructor() {
    effect((onCleanup) => {
      const area = this.scroller().nativeElement;
      const grid = this.grid().nativeElement;
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() =>
        this.scrolls.set(area.scrollWidth > area.clientWidth),
      );
      observer.observe(area);
      observer.observe(grid);
      onCleanup(() => observer.disconnect());
    });
  }

  protected stateText(slot: CalendarSession): string {
    return slot.state ? `, ${this.slotWords()[slot.state]}` : '';
  }
  protected pickDay(iso: string | null): void {
    this.selectedDay.set(iso);
    this.daySelect.emit(iso);
  }
  private draggedId: string | null = null;

  /** F-029-T11: the week's timed sessions and nights, cut at midnight, and the hours the axis shows. */
  protected readonly timed = computed(() => {
    const none = { hours: [] as number[], segments: [] as TimedSegment[] };
    if (this.view() !== 'week' || this.planner()) return none;
    const first = this.weekStart(parseDay(this.anchorDate()));
    const segments: TimedSegment[] = [];
    const add = (
      id: string,
      date: string,
      time: CalendarTime,
      title: string,
      item: Pick<TimedSegment, 'session' | 'night'>,
    ) => {
      const day = parseDay(date);
      const from = minutesOf(time.start);
      const end = minutesOf(time.end);
      const parts: [number, number, number][] =
        end > from
          ? [[day, from, end]]
          : [
              [day, from, 1440],
              [day + 1, 0, end],
            ];
      let shown = false;
      for (const [d, a, b] of parts) {
        if (d < first || d > first + 6 || b <= a) continue;
        segments.push({
          key: `${id}@${d}`,
          id,
          iso: formatDay(d),
          column: d - first + 2,
          from: a,
          to: b,
          first: !shown,
          ...item,
          title,
          until: time.end,
          lane: 0,
          lanes: 1,
        });
        shown = true;
      }
    };
    for (const s of this.sessions()) if (s.time) add(s.id, s.date, s.time, s.label, { session: s });
    for (const n of this.nightSlots())
      if (n.time) add(n.id, n.date, n.time, `${n.hours} h · ${n.model}`, { night: n });
    if (!segments.length) return none;
    // Parts that overlap on one day share its width, side by side.
    for (let col = 2; col <= 8; col++) {
      const day = segments.filter((g) => g.column === col).sort((a, b) => a.from - b.from);
      const ends: number[] = [];
      for (const g of day) {
        const lane = ends.findIndex((e) => e <= g.from);
        g.lane = lane < 0 ? ends.length : lane;
        ends[g.lane] = g.to;
      }
      for (const g of day) g.lanes = ends.length;
    }
    const lo = Math.floor(Math.min(...segments.map((g) => g.from)) / 60);
    const hi = Math.ceil(Math.max(...segments.map((g) => g.to)) / 60);
    return { hours: Array.from({ length: hi - lo }, (_, i) => lo + i), segments };
  });

  protected rowsOf(seg: TimedSegment): string {
    const base = this.timed().hours[0] ?? 0;
    return `${Math.floor(seg.from / 60) - base + 1} / ${Math.ceil(seg.to / 60) - base + 1}`;
  }

  protected hourText(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
  }

  /** F-029-T11: the start time before a month chip's words, so the whole days still say when. */
  protected startOf(item: CalendarSession | CalendarNightSlot): string {
    return item.time ? `${item.time.start} ` : '';
  }

  protected readonly days = computed(() => {
    const anchor = parseDay(this.anchorDate());
    const d = new Date(anchor * DAY_MS);
    const sessionsByDay = new Map<string, CalendarSession[]>();
    for (const s of this.sessions()) {
      sessionsByDay.set(s.date, [...(sessionsByDay.get(s.date) ?? []), s]);
    }
    const nightsByDay = new Map<string, CalendarNightSlot[]>();
    for (const n of this.nightSlots()) {
      nightsByDay.set(n.date, [...(nightsByDay.get(n.date) ?? []), n]);
    }
    const landingsByDay = new Map<string, CalendarLanding[]>();
    for (const l of this.landings()) {
      landingsByDay.set(l.date, [...(landingsByDay.get(l.date) ?? []), l]);
    }
    const marksByDay = new Map<string, CalendarDayMark[]>();
    for (const m of this.marks()) {
      const day = marksByDay.get(m.date) ?? [];
      if (!day.some((x) => x.kind === m.kind)) marksByDay.set(m.date, [...day, m]);
    }

    // F-029-T11: the week view draws timed items on its hour axis, not at the top of their day.
    const timedAway = this.view() === 'week' && !this.planner();
    let startDay: number;
    let count: number;
    const anchorMonth = d.getUTCMonth();
    if (this.view() === 'week') {
      startDay = this.weekStart(anchor);
      count = 7;
    } else {
      const firstOfMonth = Math.floor(Date.UTC(d.getUTCFullYear(), anchorMonth, 1) / DAY_MS);
      const lastOfMonth = Math.floor(Date.UTC(d.getUTCFullYear(), anchorMonth + 1, 0) / DAY_MS);
      startDay = mondayOf(firstOfMonth);
      const endMonday = mondayOf(lastOfMonth);
      count = endMonday - startDay + 7;
    }

    const out: {
      iso: string;
      num: number;
      outside: boolean;
      marks: CalendarDayMark[];
      kinds: CalendarMarkKind[];
      sessions: CalendarSession[];
      nights: CalendarNightSlot[];
      landings: CalendarLanding[];
    }[] = [];
    for (let i = 0; i < count; i++) {
      const cur = startDay + i;
      const iso = formatDay(cur);
      const outside =
        this.view() === 'month' && new Date(cur * DAY_MS).getUTCMonth() !== anchorMonth;
      const marks = marksByDay.get(iso) ?? [];
      out.push({
        iso,
        num: new Date(cur * DAY_MS).getUTCDate(),
        outside,
        marks,
        kinds: marks.map((m) => m.kind),
        sessions: this.showSessions()
          ? (sessionsByDay.get(iso) ?? []).filter((s) => !timedAway || !s.time)
          : [],
        nights: this.showNights()
          ? (nightsByDay.get(iso) ?? []).filter((n) => !timedAway || !n.time)
          : [],
        landings: [...(landingsByDay.get(iso) ?? [])].sort((a, b) =>
          (a.at ?? '').localeCompare(b.at ?? ''),
        ),
      });
    }
    return out;
  });

  protected markText(mark: CalendarDayMark): string {
    const word = this.words()[mark.kind];
    return mark.label ? `${word}: ${mark.label}` : word;
  }

  protected onDragStart(ev: DragEvent, id: string): void {
    this.draggedId = id;
    ev.dataTransfer?.setData('text/plain', id);
  }

  protected onDragOver(ev: DragEvent, target?: string): void {
    ev.preventDefault();
    if (target === undefined) return;
    // A slot inside a day keeps the outline to itself.
    if (target.startsWith('slot:')) ev.stopPropagation();
    this.dropOver.set(target);
  }
  protected onDrop(ev: DragEvent, targetDate: string, slot?: string): void {
    ev.preventDefault();
    if (slot) ev.stopPropagation();
    this.dropOver.set(null);
    const session = this.draggedId;
    this.draggedId = null;
    if (session) {
      this.sessionMove.emit({
        id: ev.dataTransfer?.getData('text/plain') || session,
        date: targetDate,
      });
      return;
    }
    // F-033-T10: anything else dragged in is a step: its id comes as text.
    const step = ev.dataTransfer?.getData('text/plain');
    if (step)
      this.stepDrop.emit(
        slot ? { stepId: step, date: targetDate, slot } : { stepId: step, date: targetDate },
      );
  }

  protected onSessionKey(ev: KeyboardEvent, session: CalendarSession): void {
    const delta =
      ev.key === 'ArrowRight'
        ? 1
        : ev.key === 'ArrowLeft'
          ? -1
          : ev.key === 'ArrowDown'
            ? 7
            : ev.key === 'ArrowUp'
              ? -7
              : 0;
    if (!delta) return;
    ev.preventDefault();
    const nextDate = formatDay(parseDay(session.date) + delta);
    this.sessionMove.emit({ id: session.id, date: nextDate });
  }
}
