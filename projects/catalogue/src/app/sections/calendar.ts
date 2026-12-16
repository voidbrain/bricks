import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxCalendar,
  BxToggle,
  type CalendarDayMark,
  type CalendarMarkKind,
  type CalendarNightSlot,
  type CalendarSession,
} from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-calendar-section',
  imports: [BxToggle, BxCalendar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Calendar</h3>
  <bx-calendar
    [label]="'Schedule (' + key() + ')'"
    anchorDate="2026-12-07"
    [sessions]="calendarSessions()"
    [nightSlots]="calendarNightSlots"
    [marks]="calendarMarks()"
    [lanes]="{ sessions: 'You', nights: 'Night' }"
    (sessionMove)="moveCalendarSession($event)"
    (dayToggle)="toggleCalendarMark($event)"
    (itemSelect)="calendarEvent.set('item: ' + $event)"
    (slotSelect)="calendarEvent.set('free: ' + $event.id)"
    (sessionSelect)="calendarEvent.set('session: ' + $event.id)"
    (nightSelect)="calendarEvent.set('night: ' + $event.id)"
  />
  <p class="hint" data-testid="calendar-events">{{ calendarEvent() || 'no item yet' }}</p>
  <h4>Draft steps in a night, in Italian (F-029-T14)</h4>
  <bx-calendar
    data-testid="calendar-drafts-it"
    lang="it"
    [label]="'Notti (' + key() + ')'"
    anchorDate="2026-12-07"
    [weekdayNames]="['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']"
    [dayMarks]="false"
    draftLabel="Bozza"
    moveHint="Usa le frecce o trascina per spostarla a un altro giorno."
    [nightSlots]="calendarDraftsIt"
  />
  <h4>Planner (week and month, the same cells)</h4>
  <bx-calendar
    data-testid="calendar-planner"
    [label]="'Plan (' + key() + ')'"
    anchorDate="2026-12-07"
    [planner]="true"
    [sessions]="[
      { id: 'P-S1', date: '2026-12-08', label: 'Review', items: [], state: 'kept', time: { start: '19:00', end: '20:30' } },
      { id: 'P-S2', date: '2026-12-10', label: 'Check', items: [], state: 'planned' },
      { id: 'P-S3', date: '2026-12-11', label: 'Sync', items: [], state: 'kept', time: { start: '18:00', end: '19:00' } },
    ]"
    [nightSlots]="[
      { id: 'P-N1', date: '2026-12-08', items: [], hours: 6, model: 'night', state: 'planned' },
      { id: 'P-N2', date: '2026-12-09', items: [], hours: 4, model: 'night', state: 'unplanned', time: { start: '23:30', end: '03:30' } },
      { id: 'P-N3', date: '2026-12-11', items: [], hours: 5, model: 'night', state: 'planned', time: { start: '22:00', end: '03:00' } },
    ]"
    (stepDrop)="calendarEvent.set('drop: ' + $event.stepId + ' ' + $event.date + ($event.slot ? ' ' + $event.slot : ''))"
    (daySelect)="calendarEvent.set('day: ' + ($event ?? 'none'))"
    (sessionSelect)="calendarEvent.set('session: ' + $event.id)"
    (nightSelect)="calendarEvent.set('night: ' + $event.id)"
  />

  <h4>Planner as NERV's mock (F-033-T23), in a side panel's width (F-033-T25)</h4>
  <div class="planner-panel">
  <bx-calendar
    data-testid="calendar-mock"
    [label]="'Mock plan (' + key() + ')'"
    anchorDate="2026-12-11"
    [planner]="true"
    [showLabel]="false"
    weekFrom="anchor"
    [dayMarks]="false"
    [showNights]="mockNights()"
    [showSessions]="mockMe()"
    legend="☾ a night, the face your session; each says kept or planned in words, the border only repeats it."
    [sessions]="[
      { id: 'M-S1', date: '2026-12-11', label: 'Session', items: [], state: 'kept' },
      { id: 'M-S2', date: '2026-12-13', label: 'Session', items: [], state: 'planned' },
      { id: 'M-S3', date: '2026-12-16', label: 'Session', items: [], state: 'planned' },
    ]"
    [nightSlots]="[
      { id: 'M-N1', date: '2026-12-11', items: [], hours: 3, model: 'local', state: 'kept' },
      { id: 'M-N2', date: '2026-12-12', items: [], hours: 3, model: 'local', state: 'planned' },
      { id: 'M-N3', date: '2026-12-13', items: [], hours: 3, model: 'local', state: 'planned' },
      { id: 'M-N4', date: '2026-12-15', items: [], hours: 3, model: 'local', state: 'planned' },
    ]"
    selectedDay="2026-12-11"
  >
    <bx-toggle bx-calendar-tools [(checked)]="mockNights">Nights</bx-toggle>
    <bx-toggle bx-calendar-tools [(checked)]="mockMe">Me</bx-toggle>
  </bx-calendar>
  </div>
  `,
})
export class CatCalendarSection {
  readonly key = input.required<string>();
  protected readonly calendarSessions = signal<CalendarSession[]>([
    {
      id: 'SES-1',
      date: '2026-12-07',
      label: 'Owner check',
      items: ['F-01', 'F-02'],
      time: { start: '19:00', end: '20:30' },
    },
    {
      id: 'SES-2',
      date: '2026-12-13',
      label: 'Session · 90 min · F-05 · Check the relay antenna, F-06 · Label the spare cables',
      items: [
        {
          id: 'I-1',
          icon: '📡',
          title: 'Review the contract',
          duration: '45 min',
          description: 'Read the draft and mark the open points before the call',
        },
      ],
    },
  ]);
  protected readonly calendarEvent = signal('');
  /** F-033-T23: the mock planner's two layers, shown or hidden by its toggles. */
  protected readonly mockNights = signal(true);
  protected readonly mockMe = signal(true);
  protected readonly calendarNightSlots: CalendarNightSlot[] = [
    {
      id: 'N-1',
      date: '2026-12-08',
      items: ['F-03'],
      hours: 4,
      model: 'gemma4:12b',
      time: { start: '23:00', end: '05:00' },
    },
    {
      id: 'N-2',
      date: '2026-12-13',
      items: [
        'F-07 · Rebuild the search index',
        { id: 'I-2', title: 'Sort the parts list' },
        // F-029-T14: a draft waiting for Confirm, dashed and said in words.
        { id: 'I-3', title: 'Tidy the logs', duration: '1 h', draft: true },
      ],
      hours: 6,
      model: 'gemma4:12b',
      free: 2,
    },
  ];
  /** F-029-T14: a night with a draft step and a confirmed one, in Italian. */
  protected readonly calendarDraftsIt: CalendarNightSlot[] = [
    {
      id: 'IT-N1',
      date: '2026-12-09',
      items: [
        { id: 'IT-1', title: 'Riordina i log', duration: '1 h', draft: true },
        { id: 'IT-2', title: "Ricostruisci l'indice" },
      ],
      hours: 4,
      model: 'locale',
    },
  ];
  protected readonly calendarMarks = signal<readonly CalendarDayMark[]>([
    { date: '2026-12-08', kind: 'holiday', label: 'Immaculate Conception' },
    { date: '2026-12-12', kind: 'off' },
  ]);
  /** The host saves a day toggle: the mark is added, or removed when the day has it. */
  protected toggleCalendarMark(ev: { date: string; kind: CalendarMarkKind }): void {
    this.calendarMarks.update((marks) =>
      marks.some((m) => m.date === ev.date && m.kind === ev.kind)
        ? marks.filter((m) => !(m.date === ev.date && m.kind === ev.kind))
        : [...marks, { date: ev.date, kind: ev.kind }],
    );
  }
  protected moveCalendarSession(ev: { id: string; date: string }): void {
    this.calendarSessions.update((list) =>
      list.map((s) => (s.id === ev.id ? { ...s, date: ev.date } : s)),
    );
  }
}
