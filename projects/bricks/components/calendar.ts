import { Component, computed, input, model, output } from '@angular/core';

export type CalendarView = 'week' | 'month';

export interface CalendarSession {
  readonly id: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly label: string;
  readonly items: readonly string[];
}

export interface CalendarNightSlot {
  readonly id: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly items: readonly string[];
  readonly hours: number;
  readonly model: string;
}

const DAY_MS = 86_400_000;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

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
  template: `
    <div class="bx-cal" data-testid="bx-calendar">
      <div class="bx-cal-head">
        <span class="bx-cal-title">{{ label() }}</span>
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
      </div>

      <div class="bx-cal-scroll">
        <div class="bx-cal-grid" role="region" [attr.aria-label]="label()">
          @for (wd of weekdays; track wd) {
            <div class="bx-cal-wd">{{ wd }}</div>
          }
          @for (day of days(); track day.iso) {
            <div
              class="bx-cal-day"
              [class.outside]="day.outside"
              [attr.data-cal-day]="day.iso"
              (dragover)="onDragOver($event)"
              (drop)="onDrop($event, day.iso)"
            >
              <span class="bx-cal-date">{{ day.iso.slice(5) }}</span>
              @for (s of day.sessions; track s.id) {
                <button
                  type="button"
                  class="bx-cal-session"
                  draggable="true"
                  [attr.data-cal-session]="s.id"
                  [attr.aria-label]="
                    s.label + ' on ' + s.date + '. Use arrow keys or drag to move to another day.'
                  "
                  (dragstart)="onDragStart($event, s.id)"
                  (keydown)="onSessionKey($event, s)"
                >
                  <span class="bx-cal-session-label">{{ s.label }}</span>
                  @if (s.items.length) {
                    <span class="bx-cal-items">{{ s.items.join(', ') }}</span>
                  }
                </button>
              }
              @for (n of day.nights; track n.id) {
                <div class="bx-cal-night" [attr.data-cal-night]="n.id">
                  <span class="bx-cal-night-head">{{ n.hours }} h · {{ n.model }}</span>
                  @if (n.items.length) {
                    <span class="bx-cal-items">{{ n.items.join(', ') }}</span>
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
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
    .bx-cal-day.outside {
      background: var(--bx-surface-sunken);
    }
    .bx-cal-date {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-cal-session {
      min-block-size: 24px;
      display: grid;
      gap: 2px;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-accent);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-accent);
      color: var(--bx-on-accent);
      font-size: var(--bx-font-size-xs);
      text-align: start;
      cursor: grab;
    }
    .bx-cal-session-label,
    .bx-cal-night-head {
      font-weight: var(--bx-font-weight-bold);
      overflow-wrap: anywhere;
    }
    .bx-cal-night {
      display: grid;
      gap: 2px;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
    }
    .bx-cal-items {
      font-size: var(--bx-font-size-xs);
      overflow-wrap: anywhere;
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

  protected readonly weekdays = WEEKDAYS;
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
      outside: boolean;
      sessions: CalendarSession[];
      nights: CalendarNightSlot[];
    }[] = [];
    for (let i = 0; i < count; i++) {
      const cur = startDay + i;
      const iso = formatDay(cur);
      const outside =
        this.view() === 'month' && new Date(cur * DAY_MS).getUTCMonth() !== anchorMonth;
      out.push({
        iso,
        outside,
        sessions: sessionsByDay.get(iso) ?? [],
        nights: nightsByDay.get(iso) ?? [],
      });
    }
    return out;
  });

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
