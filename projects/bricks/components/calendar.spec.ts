import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxCalendar,
  type CalendarDayMark,
  type CalendarLanding,
  type CalendarLanes,
  type CalendarMarkKind,
  type CalendarMarkLabels,
  type CalendarNightSlot,
  type CalendarSession,
  type CalendarView,
} from './calendar';

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar
      label="Work schedule"
      anchorDate="2026-12-07"
      [(view)]="view"
      [sessions]="sessions()"
      [nightSlots]="nightSlots"
      (sessionMove)="moved.set($event)"
    />
  `,
})
class Host {
  readonly view = signal<CalendarView>('week');
  readonly moved = signal<{ id: string; date: string } | null>(null);
  readonly sessions = signal<CalendarSession[]>([
    { id: 'SES-1', date: '2026-12-07', label: 'Owner review', items: ['F-01', 'F-02'] },
  ]);
  readonly nightSlots: CalendarNightSlot[] = [
    { id: 'N-1', date: '2026-12-08', items: ['F-03', 'F-04'], hours: 4, model: 'gemma4:12b' },
  ];
}

describe('BxCalendar (F-024-T02)', () => {
  it('renders week (7 days) and month views with sessions and night slots', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;

    expect(el.querySelectorAll('[data-cal-day]').length).toBe(7);
    const mon = el.querySelector('[data-cal-day="2026-12-07"]')!;
    expect(mon.textContent).toContain('Owner review');
    expect(mon.textContent).toContain('F-01');
    const tue = el.querySelector('[data-cal-day="2026-12-08"]')!;
    expect(tue.textContent).toContain('gemma4:12b');
    expect(tue.textContent).toContain('4 h');

    el.querySelector<HTMLButtonElement>('[data-cal-view="month"]')!.click();
    f.detectChanges();
    expect(f.componentInstance.view()).toBe('month');
    expect(el.querySelectorAll('[data-cal-day]').length).toBeGreaterThanOrEqual(28);
  });

  it('moves a session by keyboard (ArrowRight) and by drag-and-drop', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;

    const btn = el.querySelector<HTMLButtonElement>('[data-cal-session="SES-1"]')!;
    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    f.detectChanges();
    expect(f.componentInstance.moved()).toEqual({ id: 'SES-1', date: '2026-12-08' });

    // Drag and drop onto 2026-12-10
    btn.dispatchEvent(new Event('dragstart', { bubbles: true }));
    const thu = el.querySelector<HTMLElement>('[data-cal-day="2026-12-10"]')!;
    thu.dispatchEvent(new Event('dragover', { bubbles: true, cancelable: true }));
    thu.dispatchEvent(new Event('drop', { bubbles: true }));
    f.detectChanges();
    expect(f.componentInstance.moved()).toEqual({ id: 'SES-1', date: '2026-12-10' });

    // Other arrow directions and ignored key
    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(f.componentInstance.moved()).toEqual({ id: 'SES-1', date: '2026-12-06' });
    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(f.componentInstance.moved()).toEqual({ id: 'SES-1', date: '2026-12-14' });
    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(f.componentInstance.moved()).toEqual({ id: 'SES-1', date: '2026-11-30' });
    f.componentInstance.moved.set(null);
    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(f.componentInstance.moved()).toBeNull();
    // Drop without active drag emits nothing
    thu.dispatchEvent(new Event('drop', { bubbles: true }));
    expect(f.componentInstance.moved()).toBeNull();
  });

  it('handles multiple sessions/nights on one day, empty items and Sunday anchor dates', () => {
    @Component({
      imports: [BxCalendar],
      template: `
        <bx-calendar
          anchorDate="2026-12-13"
          [sessions]="sessions"
          [nightSlots]="nights"
        />
      `,
    })
    class EdgeHost {
      readonly sessions: CalendarSession[] = [
        { id: 'S1', date: '2026-12-13', label: 'A', items: [] },
        { id: 'S2', date: '2026-12-13', label: 'B', items: ['X'] },
      ];
      readonly nights: CalendarNightSlot[] = [
        { id: 'N1', date: '2026-12-13', items: [], hours: 2, model: 'm1' },
        { id: 'N2', date: '2026-12-13', items: ['Y'], hours: 3, model: 'm2' },
      ];
    }
    const f = TestBed.createComponent(EdgeHost);
    f.detectChanges();
    const sun = (f.nativeElement as HTMLElement).querySelector('[data-cal-day="2026-12-13"]')!;
    expect(sun.querySelectorAll('[data-cal-session]').length).toBe(2);
    expect(sun.querySelectorAll('[data-cal-night]').length).toBe(2);
  });
});

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar
      anchorDate="2026-12-07"
      [(view)]="view"
      [sessions]="sessions"
      [marks]="marks()"
      [markLabels]="labels()"
      (dayToggle)="toggled.set($event)"
    />
  `,
})
class MarkHost {
  readonly view = signal<CalendarView>('week');
  readonly toggled = signal<{ date: string; kind: CalendarMarkKind } | null>(null);
  readonly sessions: CalendarSession[] = [
    { id: 'SES-9', date: '2026-12-24', label: 'Plan review', items: [] },
  ];
  readonly marks = signal<CalendarDayMark[]>([
    { date: '2026-12-08', kind: 'off' },
    { date: '2026-12-25', kind: 'holiday', label: 'Christmas' },
  ]);
  readonly labels = signal<Partial<CalendarMarkLabels>>({});
}

describe('BxCalendar days off and holidays (F-034-T01)', () => {
  it('marks a day off and a holiday with an icon and words, not colour alone', () => {
    const f = TestBed.createComponent(MarkHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const off = el.querySelector('[data-cal-day="2026-12-08"]')!;
    expect(off.getAttribute('data-cal-marks')).toBe('off');
    expect(off.querySelector('[data-cal-mark="off"] bx-icon')).not.toBeNull();
    expect(off.querySelector('[data-cal-mark="off"]')!.textContent).toContain('Day off');

    f.componentInstance.view.set('month');
    f.detectChanges();
    const xmas = el.querySelector('[data-cal-day="2026-12-25"]')!;
    expect(xmas.getAttribute('data-cal-marks')).toBe('holiday');
    expect(xmas.querySelector('[data-cal-mark="holiday"]')!.textContent).toContain(
      'Holiday: Christmas',
    );
    expect(
      el.querySelector('[data-cal-day="2026-12-09"]')!.getAttribute('data-cal-marks'),
    ).toBeNull();
  });

  it('the month view draws each day as a small square with its marks and sessions', () => {
    const f = TestBed.createComponent(MarkHost);
    f.componentInstance.view.set('month');
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.bx-cal-grid')!.classList).toContain('bx-calendar-squares');
    const days = el.querySelectorAll('[data-cal-day]');
    expect(days.length).toBe(35);
    const eve = el.querySelector('[data-cal-day="2026-12-24"]')!;
    expect(eve.querySelector('.bx-cal-num')!.textContent!.trim()).toBe('24');
    expect(eve.querySelector('[data-cal-session="SES-9"]')!.textContent).toContain('Plan review');
  });

  it('a mark mode turns each day into a toggle that emits dayToggle; none leaves days plain', () => {
    const f = TestBed.createComponent(MarkHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-cal-toggle]')).toBeNull();

    const offMode = el.querySelector<HTMLButtonElement>('[data-cal-mark-mode="off"]')!;
    offMode.click();
    f.detectChanges();
    expect(offMode.getAttribute('aria-pressed')).toBe('true');
    const wed = el.querySelector<HTMLButtonElement>('[data-cal-toggle="2026-12-09"]')!;
    expect(wed.getAttribute('aria-pressed')).toBe('false');
    expect(wed.getAttribute('aria-label')).toBe('2026-12-09: day off');
    wed.click();
    expect(f.componentInstance.toggled()).toEqual({ date: '2026-12-09', kind: 'off' });
    expect(el.querySelector('[data-cal-toggle="2026-12-08"]')!.getAttribute('aria-pressed')).toBe(
      'true',
    );

    el.querySelector<HTMLButtonElement>('[data-cal-mark-mode="holiday"]')!.click();
    f.detectChanges();
    el.querySelector<HTMLButtonElement>('[data-cal-toggle="2026-12-08"]')!.click();
    expect(f.componentInstance.toggled()).toEqual({ date: '2026-12-08', kind: 'holiday' });

    el.querySelector<HTMLButtonElement>('[data-cal-mark-mode="holiday"]')!.click();
    f.detectChanges();
    expect(el.querySelector('[data-cal-toggle]')).toBeNull();
  });

  it('takes the host words for the marks and the mode buttons', () => {
    const f = TestBed.createComponent(MarkHost);
    f.componentInstance.labels.set({ off: 'Giorno libero', holiday: 'Festivo', mark: 'Segna' });
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-cal-mark="off"]')!.textContent).toContain('Giorno libero');
    expect(el.querySelector('[role="group"][aria-label="Segna"]')).not.toBeNull();
    expect(el.querySelector('[data-cal-mark-mode="holiday"]')!.textContent).toContain('Festivo');
  });
});

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar
      label="Sessioni"
      anchorDate="2026-12-07"
      [(view)]="view"
      [sessions]="sessions"
      [weekdayNames]="weekdays"
      moveHint="Usa le frecce o trascina per spostarla a un altro giorno."
    />
  `,
})
class WordsHost {
  readonly view = signal<CalendarView>('week');
  readonly weekdays = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  readonly sessions: CalendarSession[] = [
    { id: 'SES-1', date: '2026-12-07', label: 'Owner review', items: ['F-01', 'F-02'] },
  ];
}

describe('BxCalendar session names and words (B-010-T01)', () => {
  it("a session's name holds what it shows; the move instruction is a description", () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const card = el.querySelector<HTMLElement>('[data-cal-session="SES-1"] button')!;
    const name = card.getAttribute('aria-label')!;
    for (const shown of ['Owner review', 'F-01', 'F-02']) expect(name).toContain(shown);
    expect(name).not.toContain('arrow keys');
    const grid = el.querySelector<HTMLElement>('.bx-cal-grid')!;
    const hint = el.querySelector(`#${grid.getAttribute('aria-describedby')}`)!;
    expect(hint.textContent!.trim()).toBe(
      'Use arrow keys or drag to move a session to another day.',
    );
    f.componentInstance.view.set('month');
    f.detectChanges();
    const chip = el.querySelector<HTMLElement>('[data-cal-session="SES-1"]')!;
    expect(chip.getAttribute('aria-label')!.startsWith(chip.textContent!.trim())).toBe(true);
    expect(chip.getAttribute('aria-label')).not.toContain(' on ');
  });

  it('takes the host words for the weekdays and the move instruction', () => {
    const f = TestBed.createComponent(WordsHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect([...el.querySelectorAll('.bx-cal-wd')].map((d) => d.textContent!.trim())).toEqual([
      'Lun',
      'Mar',
      'Mer',
      'Gio',
      'Ven',
      'Sab',
      'Dom',
    ]);
    const grid = el.querySelector<HTMLElement>('.bx-cal-grid')!;
    expect(el.querySelector(`#${grid.getAttribute('aria-describedby')}`)!.textContent!.trim()).toBe(
      'Usa le frecce o trascina per spostarla a un altro giorno.',
    );
  });
});

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar
      label="Work schedule"
      anchorDate="2026-12-07"
      [sessions]="sessions"
      [nightSlots]="nightSlots"
      [lanes]="lanes()"
      (itemSelect)="picked.set($event)"
    />
  `,
})
class CardHost {
  readonly picked = signal<string | null>(null);
  readonly lanes = signal<CalendarLanes | null>({ sessions: 'You', nights: 'Night' });
  readonly sessions: CalendarSession[] = [
    {
      id: 'SES-1',
      date: '2026-12-07',
      label: 'Owner review',
      items: [
        {
          id: 'I-1',
          icon: '🛠',
          title: 'Review the contract',
          duration: '45 min',
          description: 'Read the draft and mark the open points',
        },
      ],
    },
  ];
  readonly nightSlots: CalendarNightSlot[] = [
    {
      id: 'N-1',
      date: '2026-12-07',
      items: [{ id: 'I-2', title: 'Build the index' }],
      hours: 4,
      model: 'gemma4:12b',
    },
  ];
}

describe('BxCalendar item cards and lanes (F-029-T08)', () => {
  it('draws each item as a card with its icon, title, duration and description; a click emits itemSelect', () => {
    const f = TestBed.createComponent(CardHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const card = el.querySelector<HTMLElement>('[data-cal-item="I-1"] button')!;
    for (const shown of [
      '🛠',
      'Review the contract',
      '45 min',
      'Read the draft and mark the open points',
    ])
      expect(card.textContent).toContain(shown);
    expect(card.getAttribute('aria-label')).toContain('Review the contract');
    // The session's own card no longer lists its object items as text.
    const session = el.querySelector<HTMLElement>('[data-cal-session="SES-1"] button')!;
    expect(session.textContent).not.toContain('Review the contract');
    card.click();
    expect(f.componentInstance.picked()).toBe('I-1');
    el.querySelector<HTMLElement>('[data-cal-item="I-2"] button')!.click();
    expect(f.componentInstance.picked()).toBe('I-2');
  });

  it('shows two lanes a day, each with its heading, only when the host names them', () => {
    const f = TestBed.createComponent(CardHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const day = el.querySelector<HTMLElement>('[data-cal-day="2026-12-07"]')!;
    const heads = [...day.querySelectorAll('.bx-cal-lane-head')].map((h) => h.textContent!.trim());
    expect(heads).toEqual(['You', 'Night']);
    expect(
      day.querySelector('[data-cal-lane="sessions"] [data-cal-session="SES-1"]'),
    ).not.toBeNull();
    expect(day.querySelector('[data-cal-lane="nights"] [data-cal-night="N-1"]')).not.toBeNull();
    expect(el.querySelector('[data-cal-day="2026-12-08"] .bx-cal-lane-head')).toBeNull();
    f.componentInstance.lanes.set(null);
    f.detectChanges();
    expect(day.querySelector('.bx-cal-lane-head')).toBeNull();
    expect(day.querySelector('[data-cal-session="SES-1"]')).not.toBeNull();
  });
});

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar
      label="Work schedule"
      anchorDate="2026-12-07"
      [(view)]="view"
      [sessions]="sessions"
      [nightSlots]="nightSlots"
      (sessionMove)="moved.set($event)"
    />
  `,
})
class TimeHost {
  readonly view = signal<CalendarView>('week');
  readonly moved = signal<{ id: string; date: string } | null>(null);
  readonly sessions: CalendarSession[] = [
    {
      id: 'SES-T',
      date: '2026-12-07',
      label: 'Owner check',
      items: [],
      time: { start: '19:00', end: '20:30' },
    },
    { id: 'SES-U', date: '2026-12-08', label: 'Any time', items: [] },
  ];
  readonly nightSlots: CalendarNightSlot[] = [
    {
      id: 'N-T',
      date: '2026-12-07',
      items: [],
      hours: 6,
      model: 'gemma4:12b',
      time: { start: '23:00', end: '05:00' },
    },
  ];
}

describe('BxCalendar times of day (F-029-T11)', () => {
  it('the week view places a timed session on an hour axis by its start and end', () => {
    const f = TestBed.createComponent(TimeHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    // The axis runs over the hours the shown items use: 00:00 (the night's end) to 24:00.
    const hours = [...el.querySelectorAll('[data-cal-hour]')].map((h) => h.textContent!.trim());
    expect(hours[0]).toBe('00:00');
    expect(hours.at(-1)).toBe('23:00');
    const seg = el
      .querySelector<HTMLElement>('[data-cal-at="2026-12-07"] [data-cal-session="SES-T"]')!
      .closest<HTMLElement>('[data-cal-at]')!;
    // Hour rows are 1-based from 00:00: 19:00–20:30 covers the rows of 19 and 20.
    expect(seg.style.gridRow).toBe('20 / 22');
    expect(seg.style.gridColumn).toBe('2');
    const card = el.querySelector<HTMLElement>('[data-cal-session="SES-T"] button')!;
    expect(card.textContent).toContain('19:00–20:30');
    expect(card.getAttribute('aria-label')).toContain('19:00–20:30');
    // A timed session no longer sits at the top of its day.
    expect(el.querySelector('[data-cal-day="2026-12-07"] [data-cal-session="SES-T"]')).toBeNull();
  });

  it('a night that crosses midnight runs from its start to the next morning as one named item', () => {
    const f = TestBed.createComponent(TimeHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const named = el.querySelectorAll('[data-cal-night="N-T"]');
    expect(named.length).toBe(1);
    const name = named[0].querySelector('button')!.getAttribute('aria-label')!;
    expect(name).toContain('23:00');
    expect(name).toContain('05:00');
    const first = named[0].closest<HTMLElement>('[data-cal-at]')!;
    expect(first.getAttribute('data-cal-at')).toBe('2026-12-07');
    expect(first.style.gridRow).toBe('24 / 25');
    const next = el.querySelector<HTMLElement>('[data-cal-at="2026-12-08"][data-cal-cont="N-T"]')!;
    expect(next.style.gridRow).toBe('1 / 6');
    expect(next.getAttribute('aria-hidden')).toBe('true');
    expect(next.textContent).toContain('05:00');
  });

  it('items without a time stay at the top of their day; keyboard moves still work', () => {
    const f = TestBed.createComponent(TimeHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(
      el.querySelector('[data-cal-day="2026-12-08"] [data-cal-session="SES-U"]'),
    ).not.toBeNull();
    const card = el.querySelector<HTMLElement>('[data-cal-session="SES-T"] button')!;
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(f.componentInstance.moved()).toEqual({ id: 'SES-T', date: '2026-12-08' });
  });

  it('the month view keeps whole days and shows each start time; no axis without times', () => {
    const f = TestBed.createComponent(TimeHost);
    f.componentInstance.view.set('month');
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-cal-hour]')).toBeNull();
    const chip = el.querySelector<HTMLElement>(
      '[data-cal-day="2026-12-07"] [data-cal-session="SES-T"]',
    )!;
    expect(chip.textContent!.trim()).toBe('19:00 Owner check');
    expect(chip.getAttribute('aria-label')).toContain('19:00 Owner check');
    expect(
      el.querySelector('[data-cal-day="2026-12-07"] [data-cal-night="N-T"]')!.textContent,
    ).toContain('23:00');
    const plain = TestBed.createComponent(Host);
    plain.detectChanges();
    expect((plain.nativeElement as HTMLElement).querySelector('[data-cal-hour]')).toBeNull();
  });
});

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar
      label="Work schedule"
      anchorDate="2026-12-07"
      [nightSlots]="nightSlots"
      [freeLabel]="freeLabel()"
      (slotSelect)="picked.set($event)"
    />
  `,
})
class FreeHost {
  readonly picked = signal<CalendarNightSlot | null>(null);
  readonly freeLabel = signal('h free');
  readonly nightSlots: CalendarNightSlot[] = [
    {
      id: 'N-F',
      date: '2026-12-07',
      items: [{ id: 'I-9', title: 'Build the index' }],
      hours: 6,
      model: 'gemma4:12b',
      free: 2,
    },
    {
      id: 'N-T',
      date: '2026-12-09',
      items: [],
      hours: 4,
      model: 'gemma4:12b',
      free: 1.5,
      time: { start: '23:00', end: '03:00' },
    },
    { id: 'N-0', date: '2026-12-10', items: [], hours: 4, model: 'gemma4:12b' },
  ];
}

describe('BxCalendar free night hours (F-029-T10)', () => {
  it("shows a night's free hours in words after its items; click or Enter emits slotSelect", () => {
    const f = TestBed.createComponent(FreeHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const lane = el.querySelector<HTMLElement>(
      '[data-cal-day="2026-12-07"] [data-cal-lane="nights"]',
    )!;
    const slot = lane.querySelector<HTMLButtonElement>('[data-cal-free="N-F"]')!;
    expect(slot.tagName).toBe('BUTTON');
    expect(slot.textContent!.trim()).toBe('2 h free');
    // After the night's item cards.
    const order = [...lane.querySelectorAll('[data-cal-item], [data-cal-free]')].map(
      (n) => n.getAttribute('data-cal-item') ?? `free:${n.getAttribute('data-cal-free')}`,
    );
    expect(order).toEqual(['I-9', 'free:N-F']);
    slot.click();
    expect(f.componentInstance.picked()?.id).toBe('N-F');
    // A timed night shows its free hours too; a night with none shows no slot.
    const timed = el.querySelector<HTMLButtonElement>(
      '[data-cal-at="2026-12-09"] [data-cal-free="N-T"]',
    )!;
    expect(timed.textContent!.trim()).toBe('1.5 h free');
    timed.click();
    expect(f.componentInstance.picked()?.id).toBe('N-T');
    expect(el.querySelector('[data-cal-free="N-0"]')).toBeNull();
  });

  it('takes the host words', () => {
    const f = TestBed.createComponent(FreeHost);
    f.componentInstance.freeLabel.set('h libere');
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-cal-free="N-F"]')!.textContent!.trim()).toBe('2 h libere');
  });
});

// F-033-T10 (NERV river v2, second pass): the river's planning calendar.
describe('BxCalendar planner (F-033-T10)', () => {
  const sessions: CalendarSession[] = [
    { id: 'SES-1', date: '2026-12-08', label: 'Review', items: [], state: 'kept' },
  ];
  const nights: CalendarNightSlot[] = [
    { id: 'N-1', date: '2026-12-08', items: [], hours: 6, model: 'night', state: 'planned' },
  ];
  function planner(inputs: Record<string, unknown> = {}) {
    const f = TestBed.createComponent(BxCalendar);
    f.componentRef.setInput('anchorDate', '2026-12-08');
    f.componentRef.setInput('planner', true);
    f.componentRef.setInput('sessions', sessions);
    f.componentRef.setInput('nightSlots', nights);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return { f, el: f.nativeElement as HTMLElement };
  }
  const day = (el: HTMLElement, iso = '2026-12-08') =>
    el.querySelector(`[data-cal-day="${iso}"]`) as HTMLElement;
  const drop = (target: Element, text: string) => {
    const ev = new Event('drop', { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(ev, 'dataTransfer', { value: { getData: () => text } });
    target.dispatchEvent(ev);
  };

  it('keeps the square cells of the month in the week too', () => {
    const { f, el } = planner();
    expect(el.querySelector('.bx-cal-grid')!.classList.contains('bx-calendar-squares')).toBe(true);
    f.componentRef.setInput('view', 'month');
    f.detectChanges();
    expect(el.querySelector('.bx-cal-grid')!.classList.contains('bx-calendar-squares')).toBe(true);
  });

  it('shows a night and a session side by side in a cell, each with its state in words', () => {
    const { el } = planner();
    const cell = day(el);
    expect(cell.classList.contains('bx-calendar-layers')).toBe(true);
    const session = cell.querySelector('[data-cal-session="SES-1"]')!;
    const night = cell.querySelector('[data-cal-night="N-1"]')!;
    expect(session.getAttribute('aria-label')).toContain('kept');
    expect(session.getAttribute('data-state')).toBe('kept');
    expect(night.querySelector('.bx-sr-only')?.textContent?.trim()).toBe('planned');
    expect(night.getAttribute('data-state')).toBe('planned');
  });

  it('keeps a timed night chip: its time, then its state words, inside the chip (B-044-T02)', () => {
    const { el } = planner({
      nightSlots: [
        {
          id: 'N-T',
          date: '2026-12-08',
          items: [],
          hours: 4,
          model: 'night',
          state: 'planned',
          time: { start: '23:30', end: '03:30' },
        },
      ],
    });
    const night = day(el).querySelector('[data-cal-night="N-T"]')!;
    const kids = [...night.children].map((c) => c.className.toString());
    expect(night.querySelector('.bx-cal-chip-time')?.textContent).toBe('23:30');
    expect(kids.findIndex((c) => c.includes('bx-cal-chip-time'))).toBeLessThan(
      kids.findIndex((c) => c.includes('bx-sr-only')),
    );
  });

  it('hides either layer', () => {
    const { el } = planner({ showNights: false });
    expect(el.querySelector('[data-cal-night]')).toBeNull();
    expect(el.querySelector('[data-cal-session]')).not.toBeNull();
    const other = planner({ showSessions: false }).el;
    expect(other.querySelector('[data-cal-session]')).toBeNull();
    expect(other.querySelector('[data-cal-night]')).not.toBeNull();
  });

  it('takes a dropped step on a day or a slot, outlined while a step is over it', () => {
    const { f, el } = planner();
    const drops: unknown[] = [];
    const moves: unknown[] = [];
    f.componentInstance.stepDrop.subscribe((d) => drops.push(d));
    f.componentInstance.sessionMove.subscribe((m) => moves.push(m));
    const cell = day(el, '2026-12-09');
    cell.dispatchEvent(new Event('dragover', { bubbles: true, cancelable: true }));
    f.detectChanges();
    expect(cell.hasAttribute('data-drop-over')).toBe(true);
    drop(cell, 'S-7');
    f.detectChanges();
    expect(cell.hasAttribute('data-drop-over')).toBe(false);
    drop(day(el).querySelector('[data-cal-night="N-1"]')!, 'S-8');
    expect(drops).toEqual([
      { stepId: 'S-7', date: '2026-12-09' },
      { stepId: 'S-8', date: '2026-12-08', slot: 'N-1' },
    ]);
    expect(moves).toEqual([]);
  });

  it('selects a day on a click, without a dialog', () => {
    const { f, el } = planner();
    const picked: (string | null)[] = []; // B-042-T01: daySelect may emit null
    f.componentInstance.daySelect.subscribe((d) => picked.push(d));
    const btn = day(el, '2026-12-10').querySelector('button.bx-cal-daybtn') as HTMLButtonElement;
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    btn.click();
    f.detectChanges();
    expect(picked).toEqual(['2026-12-10']);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(day(el, '2026-12-10').hasAttribute('data-selected')).toBe(true);
  });

  // B-042-T01 (𖣂 NERV owner 2026-12-11: "once i click a day i cannot deselect").
  it('deselects the selected day on a second click, Enter or Space, or Escape in the grid, in the week and the month', () => {
    for (const view of ['week', 'month'] as const) {
      const { f, el } = planner({ view });
      const picked: (string | null)[] = [];
      f.componentInstance.daySelect.subscribe((d) => picked.push(d));
      const btn = () =>
        day(el, '2026-12-10').querySelector('button.bx-cal-daybtn') as HTMLButtonElement;
      btn().click();
      f.detectChanges();
      btn().click();
      f.detectChanges();
      expect(picked, view).toEqual(['2026-12-10', null]);
      expect(f.componentInstance.selectedDay(), view).toBeNull();
      expect(btn().getAttribute('aria-pressed'), view).toBe('false');
      expect(day(el, '2026-12-10').hasAttribute('data-selected'), view).toBe(false);
      btn().click();
      f.detectChanges();
      el.querySelector('.bx-cal-grid')!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      f.detectChanges();
      expect(picked, view).toEqual(['2026-12-10', null, '2026-12-10', null]);
      expect(btn().getAttribute('aria-pressed'), view).toBe('false');
      f.destroy();
    }
  });

  it('keeps the week view as it was without planner', () => {
    const f = TestBed.createComponent(BxCalendar);
    f.componentRef.setInput('anchorDate', '2026-12-08');
    f.componentRef.setInput('sessions', sessions);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.bx-cal-grid')!.classList.contains('bx-calendar-squares')).toBe(false);
    expect(el.querySelector('button.bx-cal-daybtn')).toBeNull();
  });
});

// F-033-T38 (NERV F-221-T03): a night slot carries named icon-button actions and emits the chosen one with the slot.
describe('BxCalendar night actions (F-033-T38)', () => {
  const withActions: CalendarNightSlot = {
    id: 'N-ACT',
    date: '2026-12-08',
    items: [],
    hours: 6,
    model: 'night',
    actions: [
      { id: 'pause', icon: 'pause', label: 'Pause' },
      { id: 'stop', icon: 'stop', label: 'Stop' },
    ],
  };
  const plain: CalendarNightSlot = {
    id: 'N-PLAIN',
    date: '2026-12-09',
    items: [],
    hours: 4,
    model: 'night',
  };
  function calendar(inputs: Record<string, unknown> = {}) {
    const f = TestBed.createComponent(BxCalendar);
    f.componentRef.setInput('anchorDate', '2026-12-08');
    f.componentRef.setInput('nightSlots', [withActions, plain]);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    const chosen: { action: string; slot: CalendarNightSlot }[] = [];
    const selected: string[] = [];
    f.componentInstance.nightAction.subscribe((e) => chosen.push(e));
    f.componentInstance.nightSelect.subscribe((n) => selected.push(n.id));
    return { el: f.nativeElement as HTMLElement, chosen, selected };
  }

  it('draws a named icon button per action on the slot in the week, the month and the planner', () => {
    for (const inputs of [{}, { view: 'month' }, { planner: true }]) {
      const { el } = calendar(inputs);
      const buttons = el.querySelectorAll('[data-cal-night-action]');
      expect([...buttons].map((b) => b.getAttribute('data-cal-night-action'))).toEqual([
        'pause',
        'stop',
      ]);
      const names = [...buttons].map((b) => b.querySelector('button')!.getAttribute('aria-label'));
      expect(names).toEqual(['Pause', 'Stop']);
    }
  });

  it('emits nightAction with the action id and the slot, and not nightSelect', () => {
    for (const inputs of [{}, { view: 'month' }, { planner: true }]) {
      const { el, chosen, selected } = calendar(inputs);
      el.querySelector<HTMLButtonElement>('[data-cal-night-action="stop"] button')!.click();
      expect(chosen).toEqual([{ action: 'stop', slot: withActions }]);
      expect(selected).toEqual([]);
    }
  });

  it('a slot without actions draws none', () => {
    const { el } = calendar({ nightSlots: [plain], anchorDate: '2026-12-09' });
    expect(el.querySelector('[data-cal-night="N-PLAIN"]')).not.toBeNull();
    expect(el.querySelector('[data-cal-night-action]')).toBeNull();
  });
});

// F-033-T13 (NERV F-181-T10): a session or a night itself is clickable, so the host opens its group panel.
describe('BxCalendar session and night select (F-033-T13)', () => {
  const sessions: CalendarSession[] = [
    { id: 'S-A', date: '2026-12-08', label: 'Review', items: [] },
    {
      id: 'S-T',
      date: '2026-12-09',
      label: 'Timed',
      items: [],
      time: { start: '19:00', end: '20:00' },
    },
  ];
  const nights: CalendarNightSlot[] = [
    { id: 'N-A', date: '2026-12-08', items: [], hours: 6, model: 'night' },
    {
      id: 'N-T',
      date: '2026-12-10',
      items: [],
      hours: 4,
      model: 'night',
      time: { start: '23:00', end: '03:00' },
    },
  ];
  function calendar(inputs: Record<string, unknown> = {}) {
    const f = TestBed.createComponent(BxCalendar);
    f.componentRef.setInput('anchorDate', '2026-12-08');
    f.componentRef.setInput('sessions', sessions);
    f.componentRef.setInput('nightSlots', nights);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    const picked: string[] = [];
    f.componentInstance.sessionSelect.subscribe((s) => picked.push(`session:${s.id}`));
    f.componentInstance.nightSelect.subscribe((n) => picked.push(`night:${n.id}`));
    const moves: unknown[] = [];
    f.componentInstance.sessionMove.subscribe((m) => moves.push(m));
    return { f, el: f.nativeElement as HTMLElement, picked, moves };
  }
  const press = (sel: string, el: HTMLElement) => {
    const host = el.querySelector(sel)!;
    (host.tagName === 'BUTTON'
      ? (host as HTMLButtonElement)
      : host.querySelector('button')!
    ).click();
  };

  it('a click on a session or a night card in the week emits it, timed or not', () => {
    const { el, picked } = calendar();
    press('[data-cal-day="2026-12-08"] [data-cal-session="S-A"]', el);
    press('[data-cal-day="2026-12-08"] [data-cal-night="N-A"]', el);
    press('[data-cal-at="2026-12-09"] [data-cal-session="S-T"]', el);
    press('[data-cal-at="2026-12-10"] [data-cal-night="N-T"]', el);
    expect(picked).toEqual(['session:S-A', 'night:N-A', 'session:S-T', 'night:N-T']);
  });

  it('a click on a session or a night chip in the month and the planner emits it; a night chip is a button', () => {
    for (const inputs of [{ view: 'month' }, { planner: true }]) {
      const { el, picked } = calendar(inputs);
      expect(el.querySelector('[data-cal-night="N-A"]')!.tagName).toBe('BUTTON');
      press('[data-cal-session="S-A"]', el);
      press('[data-cal-night="N-A"]', el);
      expect(picked).toEqual(['session:S-A', 'night:N-A']);
    }
  });

  it('moving a session by arrow keys or by drag emits only sessionMove', () => {
    for (const inputs of [{}, { view: 'month' }]) {
      const { el, picked, moves } = calendar(inputs);
      const host = el.querySelector('[data-cal-session="S-A"]')!;
      const target = host.tagName === 'BUTTON' ? host : host.querySelector('button')!;
      target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      target.dispatchEvent(new Event('dragstart', { bubbles: true }));
      el.querySelector('[data-cal-day="2026-12-11"]')!.dispatchEvent(
        new Event('drop', { bubbles: true, cancelable: true }),
      );
      expect(moves).toContainEqual({ id: 'S-A', date: '2026-12-09' });
      expect(moves).toContainEqual({ id: 'S-A', date: '2026-12-11' });
      expect(picked).toEqual([]);
    }
  });

  // B-031-T01: the week card bound both its host's (keydown) and (cardKey), so one key emitted two moves.
  it('one arrow key on a session card emits exactly one sessionMove, in the week and the month', () => {
    for (const inputs of [{}, { view: 'month' }]) {
      const { el, moves } = calendar(inputs);
      const host = el.querySelector('[data-cal-session="S-A"]')!;
      const target = host.tagName === 'BUTTON' ? host : host.querySelector('button')!;
      target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(moves, JSON.stringify(inputs)).toEqual([{ id: 'S-A', date: '2026-12-09' }]);
    }
  });
});

// F-033-T23 (for 𖣂 NERV:F-181-T33, owner 2026-12-13 "panels, check ticks"): the planner as NERV's approved mock
// (docs/design/river-v2/mock2-1440.png): one head row, Week | Month on the left and the host's toggles on the right,
// seven days from the anchor day, no Day off or Holiday buttons, and a legend line in the host's words.
@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar
      label="Plan"
      anchorDate="2026-12-10"
      [planner]="true"
      [showLabel]="false"
      weekFrom="anchor"
      [dayMarks]="false"
      legend="☾ a night, a face your session; each says kept or planned in words."
    >
      <button type="button" bx-calendar-tools>Nights</button>
    </bx-calendar>
  `,
})
class MockHost {}

describe('BxCalendar planner as the mock (F-033-T23)', () => {
  function mock() {
    const f = TestBed.createComponent(MockHost);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  }

  it("puts the host's tools on the head row with Week | Month, and leaves the title and day-mark buttons out", () => {
    const el = mock();
    const head = el.querySelector('.bx-cal-head')!;
    expect(head.querySelector('.bx-cal-title')).toBeNull();
    expect(head.querySelector('[data-cal-view="week"]')).not.toBeNull();
    expect(head.querySelector('[bx-calendar-tools]')?.textContent?.trim()).toBe('Nights');
    expect(el.querySelector('[data-cal-mark-mode]')).toBeNull();
    // The grid keeps its name.
    expect(el.querySelector('.bx-cal-grid')!.getAttribute('aria-label')).toBe('Plan');
  });

  it('draws seven days from the anchor day, the weekday names in that order', () => {
    const el = mock();
    const days = [...el.querySelectorAll('[data-cal-day]')].map((d) =>
      d.getAttribute('data-cal-day'),
    );
    expect(days).toEqual([
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
    ]);
    expect([...el.querySelectorAll('.bx-cal-wd')].map((w) => w.textContent?.trim())).toEqual([
      'Thu',
      'Fri',
      'Sat',
      'Sun',
      'Mon',
      'Tue',
      'Wed',
    ]);
  });

  it("draws the host's legend under the days", () => {
    expect(mock().querySelector('.bx-cal-legend')?.textContent?.trim()).toBe(
      '☾ a night, a face your session; each says kept or planned in words.',
    );
  });

  it('keeps the Monday week, the title, the day-mark buttons and no legend by default', () => {
    const f = TestBed.createComponent(BxCalendar);
    f.componentRef.setInput('anchorDate', '2026-12-10');
    f.componentRef.setInput('planner', true);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('[data-cal-day]')!.getAttribute('data-cal-day')).toBe('2026-12-07');
    expect(el.querySelector('.bx-cal-title')).not.toBeNull();
    expect(el.querySelectorAll('[data-cal-mark-mode]').length).toBe(2);
    expect(el.querySelector('.bx-cal-legend')).toBeNull();
  });
});

describe('BxCalendar landings (F-073-T01)', () => {
  const landings: CalendarLanding[] = [
    { id: 'T-2', date: '2026-12-08', kind: 'pr', prs: 1, at: '18:00', state: 'failed' },
    { id: 'T-1', date: '2026-12-08', kind: 'train', prs: 3, at: '14:30', state: 'queued' },
    { id: 'T-3', date: '2026-12-09', kind: 'train', prs: 2, state: 'merged' },
  ];
  function render(view: CalendarView, extra: Record<string, unknown> = {}) {
    const f = TestBed.createComponent(BxCalendar);
    f.componentRef.setInput('anchorDate', '2026-12-07');
    f.componentRef.setInput('landings', landings);
    f.componentRef.setInput('view', view);
    for (const [k, v] of Object.entries(extra)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  }

  it('draws each landing in its own lane, by expected time, with its kind, PR count, time and state in words', () => {
    const el: HTMLElement = render('week').nativeElement;
    const lane = el.querySelector('[data-cal-day="2026-12-08"] [data-cal-lane="landings"]')!;
    const chips = [...lane.querySelectorAll<HTMLButtonElement>('[data-cal-landing]')];
    expect(chips.map((c) => c.dataset['calLanding'])).toEqual(['T-1', 'T-2']);
    expect(chips[0]!.textContent!.replace(/\s+/g, ' ').trim()).toBe('14:30 Train · 3 PRs · queued');
    expect(chips[0]!.getAttribute('aria-label')).toBe('14:30 Train · 3 PRs · queued, 2026-12-08');
    expect(chips[1]!.textContent).toContain('PR · failed');
    expect(chips[1]!.getAttribute('data-state')).toBe('failed');
    expect(chips[1]!.tagName).toBe('BUTTON');
    const merged = el.querySelector('[data-cal-landing="T-3"]')!;
    expect(merged.getAttribute('aria-label')).toBe('Train · 2 PRs · merged, 2026-12-09');
  });

  it('shows the lane heading from lanes and takes the host words', () => {
    const el: HTMLElement = render('week', {
      lanes: { sessions: 'You', nights: 'Night', landings: 'Landings' },
      landingLabels: { train: 'Treno', queued: 'in coda' },
    }).nativeElement;
    const lane = el.querySelector('[data-cal-day="2026-12-08"] [data-cal-lane="landings"]')!;
    expect(lane.querySelector('.bx-cal-lane-head')!.textContent).toBe('Landings');
    expect(el.querySelector('[data-cal-landing="T-1"]')!.textContent).toContain(
      'Treno · 3 PRs · in coda',
    );
  });

  it('emits landingSelect on a click, in the week and the month', () => {
    for (const view of ['week', 'month'] as const) {
      const f = render(view);
      const picked: string[] = [];
      f.componentInstance.landingSelect.subscribe((l) => picked.push(l.id));
      f.nativeElement.querySelector('[data-cal-landing="T-3"]').click();
      expect(picked).toEqual(['T-3']);
    }
  });

  it('draws no landings lane on a day without one', () => {
    const el: HTMLElement = render('week').nativeElement;
    expect(el.querySelector('[data-cal-day="2026-12-10"] [data-cal-lane="landings"]')).toBeNull();
  });
});

const DRAFT_NIGHTS: CalendarNightSlot[] = [
  {
    id: 'N-1',
    date: '2026-12-07',
    items: [
      { id: 'I-1', title: 'Tidy the logs', duration: '1 h', draft: true },
      { id: 'I-2', title: 'Build the index' },
    ],
    hours: 4,
    model: 'local',
  },
];

@Component({
  imports: [BxCalendar],
  template: `<bx-calendar label="Nights" anchorDate="2026-12-07" [nightSlots]="nights" />`,
})
class DraftHost {
  readonly nights = DRAFT_NIGHTS;
}

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar label="Notti" anchorDate="2026-12-07" [nightSlots]="nights" draftLabel="Bozza" />
  `,
})
class ItalianDraftHost {
  readonly nights = DRAFT_NIGHTS;
}

describe('BxCalendar draft steps in a night (F-029-T14)', () => {
  const card = (el: HTMLElement, id: string) =>
    el.querySelector<HTMLElement>(`[data-cal-item="${id}"] .bx-sc`)!;

  it('a draft step is drawn dashed and says Draft in words, in its name too; a confirmed step is not', () => {
    const f = TestBed.createComponent(DraftHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const draft = card(el, 'I-1');
    expect(draft.hasAttribute('data-draft')).toBe(true);
    expect(draft.querySelector('.bx-sc-draft')!.textContent!.trim()).toBe('Draft');
    expect(draft.querySelector('button')!.getAttribute('aria-label')).toMatch(
      /^Draft, Tidy the logs/,
    );
    const confirmed = card(el, 'I-2');
    expect(confirmed.hasAttribute('data-draft')).toBe(false);
    expect(confirmed.querySelector('.bx-sc-draft')).toBeNull();
    expect(confirmed.textContent).not.toContain('Draft');
  });

  it("says it in the host's words", () => {
    const f = TestBed.createComponent(ItalianDraftHost);
    f.detectChanges();
    const draft = card(f.nativeElement, 'I-1');
    expect(draft.querySelector('.bx-sc-draft')!.textContent!.trim()).toBe('Bozza');
    expect(draft.querySelector('button')!.getAttribute('aria-label')).toMatch(/^Bozza, /);
  });
});

@Component({
  imports: [BxCalendar],
  template: `
    <bx-calendar id="en" label="Sessions" anchorDate="2026-12-07" />
    <bx-calendar
      id="it"
      label="Sessioni"
      anchorDate="2026-12-07"
      [viewLabels]="{ week: 'Settimana', month: 'Mese', group: 'Vista delle sessioni' }"
    />
  `,
})
class ViewWordsHost {}

describe('BxCalendar view buttons in the host words (F-029-T15)', () => {
  it('says Week, Month and "<label> view" by default, and the host words when given', () => {
    const f = TestBed.createComponent(ViewWordsHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const words = (id: string) => ({
      week: el.querySelector(`#${id} [data-cal-view="week"]`)!.textContent!.trim(),
      month: el.querySelector(`#${id} [data-cal-view="month"]`)!.textContent!.trim(),
      group: el
        .querySelector(`#${id} [data-cal-view="week"]`)!
        .closest('[role="group"]')!
        .getAttribute('aria-label'),
    });
    expect(words('en')).toEqual({ week: 'Week', month: 'Month', group: 'Sessions view' });
    expect(words('it')).toEqual({
      week: 'Settimana',
      month: 'Mese',
      group: 'Vista delle sessioni',
    });
  });
});
