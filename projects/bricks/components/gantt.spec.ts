import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxGantt, type GanttItem, type GanttMarker, type GanttZoom } from './gantt';

@Component({
  imports: [BxGantt],
  template: `
    <bx-gantt
      label="Forecast schedule"
      [items]="items"
      [markers]="markers"
      [(zoom)]="zoom"
      (itemSelect)="picked.set($event)"
    />
  `,
})
class Host {
  readonly zoom = signal<GanttZoom>('all');
  readonly picked = signal<string | null>(null);
  readonly items: GanttItem[] = [
    {
      id: 'S-01',
      label: 'Design tokens',
      group: 'Library',
      start: '2026-12-07',
      end: '2026-12-10',
      tone: 'accent',
    },
    {
      id: 'S-02',
      label: 'Weekend build',
      group: 'Library',
      start: '2026-12-12',
      end: '2026-12-14',
      tone: 'ok',
    },
    {
      id: 'S-03',
      label: 'Release notes',
      group: 'Docs',
      start: '2026-12-15',
      end: '2026-12-18',
    },
  ];
  readonly markers: GanttMarker[] = [
    { id: 'M-1', label: 'Beta milestone', date: '2026-12-14', kind: 'milestone' },
    { id: 'G-1', label: 'Launch goal', date: '2026-12-18', kind: 'goal' },
  ];
}

describe('BxGantt (F-024-T01)', () => {
  it('renders grouped rows with one bar per item, markers, zoom controls and working weekends', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;

    expect(el.querySelectorAll('[data-testid="bx-gantt-bar"]').length).toBe(3);
    expect(el.querySelectorAll('[data-testid="bx-gantt-marker"]').length).toBe(2);
    // Zoom levels: week, month, 3m, 6m, all
    const zooms = [...el.querySelectorAll<HTMLButtonElement>('[data-gantt-zoom]')].map((b) =>
      b.getAttribute('data-gantt-zoom'),
    );
    // F-029-T03 (deliberate): a Day zoom comes first.
    expect(zooms).toEqual(['day', 'week', 'month', '3m', '6m', 'all']);
    // Weekends are ordinary working days: no weekend-off shading
    expect(el.querySelector('.weekend-off')).toBeNull();
  });

  it('collapses a group into one summary bar spanning its items and emits itemSelect', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;

    const toggle = el.querySelector<HTMLButtonElement>('[data-gantt-group="Library"]')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    toggle.click();
    f.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    // 1 summary bar for Library + 1 item bar for Docs
    expect(el.querySelectorAll('[data-testid="bx-gantt-summary"]').length).toBe(1);
    expect(el.querySelectorAll('[data-testid="bx-gantt-bar"]').length).toBe(1);

    el.querySelector<HTMLButtonElement>('[data-testid="bx-gantt-bar"]')!.click();
    expect(f.componentInstance.picked()).toBe('S-03');
  });

  it('switches zoom levels and provides an accessible table fallback', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;

    el.querySelector<HTMLButtonElement>('[data-gantt-zoom="month"]')!.click();
    f.detectChanges();
    expect(f.componentInstance.zoom()).toBe('month');

    el.querySelector<HTMLButtonElement>('[data-testid="bx-gantt-view-table"]')!.click();
    f.detectChanges();
    const table = el.querySelector('table[data-testid="bx-gantt-table"]');
    expect(table).not.toBeNull();
    expect(table!.querySelectorAll('tbody tr').length).toBe(3);
  });
});

@Component({
  imports: [BxGantt],
  template: `<bx-gantt label="Forecast" [items]="items" endLabel="finisce" locale="it-IT" />`,
})
class ItalianHost {
  readonly items: GanttItem[] = [
    { id: 'S-01', label: 'Tokens', group: 'Library', start: '2026-12-07', end: '2026-12-14' },
  ];
}

describe('BxGantt collapsed group end (F-029-T09)', () => {
  it('a collapsed group marks its end on its own row, named with the date in words, not colour alone', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-testid="bx-gantt-group-end"]')).toBeNull();
    el.querySelector<HTMLButtonElement>('[data-gantt-group="Library"]')!.click();
    f.detectChanges();
    const ends = el.querySelectorAll<HTMLElement>('[data-testid="bx-gantt-group-end"]');
    expect(ends.length).toBe(1);
    const end = ends[0]!;
    expect(
      end.closest('.bx-gantt-group-row')!.querySelector('[data-gantt-group="Library"]'),
    ).not.toBeNull();
    expect(end.getAttribute('role')).toBe('img');
    expect(end.getAttribute('aria-label')).toBe('Library ends 14 Dec 2026');
    expect(end.getAttribute('title')).toBe('Library ends 14 Dec 2026');
    expect(end.textContent!.trim()).toBe('◆');
    expect(end.style.left).not.toBe('');
  });

  it('takes the host words and date format', () => {
    const f = TestBed.createComponent(ItalianHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    el.querySelector<HTMLButtonElement>('[data-gantt-group="Library"]')!.click();
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-gantt-group-end"]')!.getAttribute('aria-label')).toBe(
      'Library finisce 14 dic 2026',
    );
  });
});

@Component({
  imports: [BxGantt],
  template: `
    <bx-gantt
      label="Forecast"
      [items]="items"
      [(zoom)]="zoom"
      [(from)]="from"
      [locale]="locale()"
      today="2026-12-20"
    />
  `,
})
class NavHost {
  readonly zoom = signal<GanttZoom>('week');
  readonly from = signal<string | null>(null);
  readonly locale = signal('en-GB');
  readonly items: GanttItem[] = [
    { id: 'S-01', label: 'Tokens', group: 'Library', start: '2026-12-07', end: '2026-12-09' },
    { id: 'S-02', label: 'Notes', group: 'Docs', start: '2026-12-15', end: '2026-12-16' },
  ];
}

const tickTexts = (el: HTMLElement) =>
  [...el.querySelectorAll('.bx-gantt-tick')].map((t) => t.textContent!.trim());

describe('BxGantt readable dates and navigation (F-029-T01)', () => {
  it('ticks fit the view and are written in the locale, never as a raw date', () => {
    const f = TestBed.createComponent(NavHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(tickTexts(el)).toEqual([
      'Mon 7',
      'Tue 8',
      'Wed 9',
      'Thu 10',
      'Fri 11',
      'Sat 12',
      'Sun 13',
    ]);
    f.componentInstance.zoom.set('month');
    f.detectChanges();
    expect(tickTexts(el)).toEqual(['7 Dec', '12 Dec', '17 Dec', '22 Dec', '27 Dec', '1 Jan']);
    f.componentInstance.zoom.set('3m');
    f.detectChanges();
    expect(tickTexts(el)).toEqual(['Jan 2027', 'Feb', 'Mar']);
    f.componentInstance.locale.set('it-IT');
    f.detectChanges();
    expect(tickTexts(el)).toEqual(['gen 2027', 'feb', 'mar']);
    for (const t of tickTexts(el)) expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it('Previous, Today and Next move one window at a time and keep the window start in `from`', () => {
    const f = TestBed.createComponent(NavHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const nav = (name: string) =>
      el.querySelector<HTMLButtonElement>(`[data-gantt-nav="${name}"]`)!;
    expect(nav('previous').textContent!.trim()).toBe('Previous');
    nav('next').click();
    f.detectChanges();
    expect(f.componentInstance.from()).toBe('2026-12-14');
    expect(tickTexts(el)[0]).toBe('Mon 14');
    // Only the Docs bar is in this week; it starts on its second day.
    const bars = el.querySelectorAll<HTMLElement>('.bx-gantt-bar-host');
    expect(bars.length).toBe(1);
    expect(parseFloat(bars[0]!.style.left)).toBeCloseTo((1 / 7) * 100, 2);
    nav('previous').click();
    nav('previous').click();
    f.detectChanges();
    expect(f.componentInstance.from()).toBe('2026-11-30');
    nav('today').click();
    f.detectChanges();
    expect(f.componentInstance.from()).toBe('2026-12-20');
    // All shows everything: nothing to move.
    f.componentInstance.zoom.set('all');
    f.detectChanges();
    expect(el.querySelector('[data-gantt-nav]')).toBeNull();
  });

  it('a sideways scroll moves the window by the days it covers', () => {
    const f = TestBed.createComponent(NavHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const scroll = el.querySelector<HTMLElement>('.bx-gantt-scroll')!;
    // jsdom has no layout: the track's width per day falls back to 1 px.
    const wheel = (deltaX: number, deltaY = 0, shiftKey = false) => {
      const ev = new WheelEvent('wheel', {
        deltaX,
        deltaY,
        shiftKey,
        cancelable: true,
        bubbles: true,
      });
      scroll.dispatchEvent(ev);
      f.detectChanges();
      return ev.defaultPrevented;
    };
    expect(wheel(0, 30)).toBe(false);
    expect(f.componentInstance.from()).toBeNull();
    expect(wheel(3)).toBe(true);
    expect(f.componentInstance.from()).toBe('2026-12-10');
    expect(wheel(0, -2, true)).toBe(true);
    expect(f.componentInstance.from()).toBe('2026-12-08');
  });
});

@Component({
  imports: [BxGantt],
  template: `
    <bx-gantt label="Forecast" [items]="items" [(zoom)]="zoom" [(from)]="from" today="2026-12-20" />
  `,
})
class DayHost {
  readonly zoom = signal<GanttZoom>('day');
  readonly from = signal<string | null>('2026-12-07');
  readonly items: GanttItem[] = [
    {
      id: 'S-01',
      label: 'Morning run',
      group: 'Night',
      start: '2026-12-07T09:00:00Z',
      end: '2026-12-07T12:00:00Z',
    },
    { id: 'S-02', label: 'All day', group: 'Night', start: '2026-12-07', end: '2026-12-08' },
  ];
}

describe('BxGantt day view (F-029-T03)', () => {
  it('a Day zoom shows one day with hour ticks and places an item at its hours', () => {
    const f = TestBed.createComponent(DayHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const day = el.querySelector<HTMLButtonElement>('[data-gantt-zoom="day"]')!;
    expect(day.textContent!.trim()).toBe('Day');
    expect(day.getAttribute('aria-pressed')).toBe('true');
    expect(tickTexts(el)).toEqual([
      '00:00',
      '03:00',
      '06:00',
      '09:00',
      '12:00',
      '15:00',
      '18:00',
      '21:00',
    ]);
    const bars = el.querySelectorAll<HTMLElement>('.bx-gantt-bar-host');
    expect(bars.length).toBe(2);
    expect(parseFloat(bars[0]!.style.left)).toBeCloseTo((9 / 24) * 100, 2);
    expect(parseFloat(bars[0]!.style.width)).toBeCloseTo((3 / 24) * 100, 2);
    // A plain day fills the whole day.
    expect(parseFloat(bars[1]!.style.left)).toBe(0);
    expect(parseFloat(bars[1]!.style.width)).toBeCloseTo(100, 2);
    // Next moves one day.
    el.querySelector<HTMLButtonElement>('[data-gantt-nav="next"]')!.click();
    f.detectChanges();
    expect(f.componentInstance.from()).toBe('2026-12-08');
    expect(el.querySelectorAll('.bx-gantt-bar-host').length).toBe(1);
  });

  it('in the other views an item with a time sits on its day', () => {
    const f = TestBed.createComponent(DayHost);
    f.componentInstance.zoom.set('week');
    f.detectChanges();
    const bars = (f.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      '.bx-gantt-bar-host',
    );
    expect(parseFloat(bars[0]!.style.left)).toBe(0);
    expect(parseFloat(bars[0]!.style.width)).toBeCloseTo((1 / 7) * 100, 2);
    expect(parseFloat(bars[1]!.style.width)).toBeCloseTo((2 / 7) * 100, 2);
  });
});
