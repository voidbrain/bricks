import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxCalendar,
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
