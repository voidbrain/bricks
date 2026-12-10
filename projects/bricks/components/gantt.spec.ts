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
    expect(zooms).toEqual(['week', 'month', '3m', '6m', 'all']);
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
