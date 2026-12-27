import { Component, inject, input } from '@angular/core';
import { BxCalendar, BxToggle } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Calendar" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-calendar-section',
  imports: [BxToggle, BxCalendar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Calendar</h3>
    <bx-calendar
      [label]="'Schedule (' + key() + ')'"
      anchorDate="2026-12-07"
      [sessions]="s.calendarSessions()"
      [nightSlots]="s.calendarNightSlots"
      [marks]="s.calendarMarks()"
      [lanes]="{ sessions: 'You', nights: 'Night', landings: 'Landings' }"
      [landings]="[
        { id: 'L-1', date: '2026-12-09', kind: 'train', prs: 3, at: '14:30', state: 'queued' },
        { id: 'L-2', date: '2026-12-09', kind: 'pr', prs: 1, at: '18:00', state: 'failed' },
        { id: 'L-3', date: '2026-12-08', kind: 'train', prs: 2, at: '09:10', state: 'merged' },
        { id: 'L-4', date: '2026-12-10', kind: 'train', prs: 4, at: '11:00', state: 'running' },
      ]"
      (landingSelect)="s.calendarEvent.set('landing: ' + $event.id)"
      (sessionMove)="s.moveCalendarSession($event)"
      (dayToggle)="s.toggleCalendarMark($event)"
      (itemSelect)="s.calendarEvent.set('item: ' + $event)"
      (slotSelect)="s.calendarEvent.set('free: ' + $event.id)"
      (sessionSelect)="s.calendarEvent.set('session: ' + $event.id)"
      (nightSelect)="s.calendarEvent.set('night: ' + $event.id)"
      (nightAction)="s.calendarEvent.set('night action: ' + $event.action + ' ' + $event.slot.id)"
    />
    <p class="hint" data-testid="calendar-events">{{ s.calendarEvent() || 'no item yet' }}</p>
    <h4>Draft steps in a night, in Italian (F-029-T14)</h4>
    <bx-calendar
      data-testid="calendar-drafts-it"
      lang="it"
      [label]="'Notti (' + key() + ')'"
      anchorDate="2026-12-07"
      [weekdayNames]="['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']"
      [dayMarks]="false"
      draftLabel="Bozza"
      [viewLabels]="{ week: 'Settimana', month: 'Mese', group: 'Vista delle notti' }"
      moveHint="Usa le frecce o trascina per spostarla a un altro giorno."
      [nightSlots]="s.calendarDraftsIt"
    />
    <h4>An empty week: narrower than its days, it scrolls by keyboard too (B-135)</h4>
    <bx-calendar
      data-testid="calendar-empty"
      [label]="'Empty week (' + key() + ')'"
      anchorDate="2026-12-07"
      [dayMarks]="false"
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
      (stepDrop)="s.calendarEvent.set('drop: ' + $event.stepId + ' ' + $event.date + ($event.slot ? ' ' + $event.slot : ''))"
      (daySelect)="s.calendarEvent.set('day: ' + ($event ?? 'none'))"
      (sessionSelect)="s.calendarEvent.set('session: ' + $event.id)"
      (nightSelect)="s.calendarEvent.set('night: ' + $event.id)"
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
      [showNights]="s.mockNights()"
      [showSessions]="s.mockMe()"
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
      <bx-toggle bx-calendar-tools [(checked)]="s.mockNights">Nights</bx-toggle>
      <bx-toggle bx-calendar-tools [(checked)]="s.mockMe">Me</bx-toggle>
    </bx-calendar>
    </div>
  `,
})
export class CatCalendarSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
