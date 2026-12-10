import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, model, output, signal } from '@angular/core';
import { BxIcon } from './icon';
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
}

/** F-029-T08: the headings of a day's two lanes, the owner's sessions and the night runs. */
export interface CalendarLanes {
  readonly sessions: string;
  readonly nights: string;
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
  readonly time?: CalendarTime;
}

/** F-031-T02: maps a CalendarSession to the shared StepCardItem model rendered in `block` size. */
export function calendarSessionToStepCard(session: CalendarSession): StepCardItem {
  return {
    id: session.id,
    title: session.label,
    start: session.date,
    subtitle: textItems(session.items) || undefined,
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
export function calendarItemToStepCard(item: CalendarItem): StepCardItem {
  return {
    id: item.id,
    title: item.title,
    projectMark: item.icon,
    subtitle: item.duration,
    meta: item.description,
  };
}

/** F-031-T02: maps a CalendarNightSlot to the shared StepCardItem model rendered in `block` size. */
export function calendarNightToStepCard(night: CalendarNightSlot): StepCardItem {
  return {
    id: night.id,
    title: `${night.hours} h · ${night.model}`,
    start: night.date,
    subtitle: textItems(night.items) || undefined,
    tone: 'neutral',
  };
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
  imports: [BxIcon, BxStepCard, NgTemplateOutlet],
  template: `
    <div class="bx-cal" data-testid="bx-calendar">
      <div class="bx-cal-head">
        <span class="bx-cal-title">{{ label() }}</span>
        <div class="bx-cal-tools">
          <div class="bx-cal-group" role="group" [attr.aria-label]="label() + ' view'">
            <button
              type="button"
              class="bx-cal-btn"
              [class.active]="view() === 'week'"
              [attr.aria-pressed]="view() === 'week'"
              data-cal-view="week"
              (click)="view.set('week')"
            >
              Week
            </button>
            <button
              type="button"
              class="bx-cal-btn"
              [class.active]="view() === 'month'"
              [attr.aria-pressed]="view() === 'month'"
              data-cal-view="month"
              (click)="view.set('month')"
            >
              Month
            </button>
          </div>
          <div class="bx-cal-group" role="group" [attr.aria-label]="words().mark">
            @for (kind of markKinds; track kind) {
              <button
                type="button"
                class="bx-cal-btn"
                [class.active]="markMode() === kind"
                [attr.aria-pressed]="markMode() === kind"
                [attr.data-cal-mark-mode]="kind"
                (click)="markMode.set(markMode() === kind ? null : kind)"
              >
                <bx-icon [name]="markIcon[kind]" />
                {{ words()[kind] }}
              </button>
            }
          </div>
        </div>
      </div>

      <div class="bx-cal-scroll">
        <div
          class="bx-cal-grid"
          [class.squares]="view() === 'month'"
          role="region"
          [attr.aria-label]="label()"
          [attr.aria-describedby]="hintId"
        >
          <p class="bx-sr-only" [id]="hintId">{{ moveHint() }}</p>
          @for (wd of weekdayNames(); track $index) {
            <div class="bx-cal-wd">{{ wd }}</div>
          }
          @for (day of days(); track day.iso) {
            <div
              class="bx-cal-day"
              [class.outside]="day.outside"
              [class.off]="day.kinds.includes('off')"
              [attr.data-cal-day]="day.iso"
              [attr.data-cal-marks]="day.kinds.length ? day.kinds.join(' ') : null"
              (dragover)="onDragOver($event)"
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
                  {{ view() === 'month' ? day.num : day.iso.slice(5) }}
                </button>
              } @else if (view() === 'month') {
                <span class="bx-cal-num">{{ day.num }}</span>
              } @else {
                <span class="bx-cal-date">{{ day.iso.slice(5) }}</span>
              }
              @for (m of day.marks; track m.kind) {
                <span class="bx-cal-mark" [attr.data-cal-mark]="m.kind" [attr.title]="markText(m)">
                  <bx-icon [name]="markIcon[m.kind]" />
                  <span [class.bx-sr-only]="view() === 'month'">{{ markText(m) }}</span>
                </span>
              }
              @if (day.sessions.length) {
              <div class="bx-cal-lane" data-cal-lane="sessions">
              @if (view() !== 'month' && lanes(); as ln) {
                <span class="bx-cal-lane-head">{{ ln.sessions }}</span>
              }
              @for (s of day.sessions; track s.id) {
                @if (view() === 'month') {
                  <button
                    type="button"
                    class="bx-cal-chip"
                    draggable="true"
                    [attr.data-cal-session]="s.id"
                    [attr.aria-label]="s.label + ', ' + s.date"
                    (dragstart)="onDragStart($event, s.id)"
                    (keydown)="onSessionKey($event, s)"
                  >
                    {{ s.label }}
                  </button>
                } @else {
                  <bx-step-card
                    class="bx-cal-card"
                    size="block"
                    [item]="sessionCard(s)"
                    [draggable]="true"
                    [attr.data-cal-session]="s.id"
                    (dragstart)="onDragStart($event, s.id)"
                    (keydown)="onSessionKey($event, s)"
                    (cardDragStart)="onDragStart($event, s.id)"
                    (cardKey)="onSessionKey($event, s)"
                  />
                  <ng-container *ngTemplateOutlet="itemCards; context: { $implicit: s.items }" />
                }
              }
              </div>
              }
              @if (day.nights.length) {
              <div class="bx-cal-lane" data-cal-lane="nights">
              @if (view() !== 'month' && lanes(); as ln) {
                <span class="bx-cal-lane-head">{{ ln.nights }}</span>
              }
              @for (n of day.nights; track n.id) {
                @if (view() === 'month') {
                  <span class="bx-cal-chip night" [attr.data-cal-night]="n.id"
                    >{{ n.hours }} h · {{ n.model }}</span
                  >
                } @else {
                  <bx-step-card
                    class="bx-cal-card"
                    size="block"
                    [item]="nightCard(n)"
                    [attr.data-cal-night]="n.id"
                  />
                  <ng-container *ngTemplateOutlet="itemCards; context: { $implicit: n.items }" />
                }
              }
              </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
    <ng-template #itemCards let-items>
      @for (it of itemCardsOf(items); track it.id) {
        <bx-step-card
          class="bx-cal-item"
          size="block"
          [item]="itemCard(it)"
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
    .bx-cal-btn.active {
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
    .bx-cal-day.outside,
    .bx-cal-day.off {
      background: var(--bx-surface-sunken);
    }
    /* F-034-T01: the month view as small day squares; the week view keeps its wide columns. */
    .bx-cal-grid.squares {
      min-width: 0;
      max-inline-size: 42rem;
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }
    .squares .bx-cal-wd {
      padding: 2px;
      overflow: hidden;
      text-align: center;
    }
    .squares .bx-cal-day {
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
    .bx-cal-chip {
      box-sizing: border-box;
      display: block;
      inline-size: 100%;
      min-inline-size: 0;
      min-block-size: 24px;
      padding: 0 var(--bx-space-1);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      text-align: start;
      cursor: grab;
    }
    .bx-cal-chip.night {
      line-height: 22px;
      cursor: default;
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
  /** F-034-T01: days off and holidays, each marked with an icon and words. */
  readonly marks = input<readonly CalendarDayMark[]>([]);
  readonly markLabels = input<Partial<CalendarMarkLabels>>({});
  /** F-034-T01: in a mark mode, a day's toggle asks the host to add or remove that mark; the host saves it. */
  readonly dayToggle = output<{ date: string; kind: CalendarMarkKind }>();
  protected readonly markMode = signal<CalendarMarkKind | null>(null);
  protected readonly markKinds = MARK_KINDS;
  protected readonly markIcon = MARK_ICONS;
  protected readonly words = computed(() => ({ ...MARK_LABELS, ...this.markLabels() }));

  /** B-010-T01: the weekday names, Monday first (English by default). */
  readonly weekdayNames = input<readonly string[]>(WEEKDAYS);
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
  private draggedId: string | null = null;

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
    const marksByDay = new Map<string, CalendarDayMark[]>();
    for (const m of this.marks()) {
      const day = marksByDay.get(m.date) ?? [];
      if (!day.some((x) => x.kind === m.kind)) marksByDay.set(m.date, [...day, m]);
    }

    let startDay: number;
    let count: number;
    const anchorMonth = d.getUTCMonth();
    if (this.view() === 'week') {
      startDay = mondayOf(anchor);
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
        sessions: sessionsByDay.get(iso) ?? [],
        nights: nightsByDay.get(iso) ?? [],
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

  protected onDragOver(ev: DragEvent): void {
    ev.preventDefault();
  }

  protected onDrop(ev: DragEvent, targetDate: string): void {
    ev.preventDefault();
    const id = ev.dataTransfer?.getData('text/plain') || this.draggedId;
    this.draggedId = null;
    if (id) this.sessionMove.emit({ id, date: targetDate });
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
