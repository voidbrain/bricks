import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxGantt,
  type GanttItem,
  type GanttLabels,
  type GanttMarker,
  type GanttZoom,
} from './gantt';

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

// F-029-T02: compact rows (an icon and a short label on the left), details on hover, focus or click, and the folded
// groups as a model a consumer can set.
@Component({
  imports: [BxGantt],
  template: `<bx-gantt label="Compact" [items]="items" [(collapsed)]="collapsed" />`,
})
class CompactHost {
  readonly collapsed = signal<ReadonlySet<string>>(new Set(['Docs']));
  readonly items: GanttItem[] = [
    {
      id: 'S-10',
      label: 'Tokens for every theme',
      group: 'Library',
      start: '2026-12-07',
      end: '2026-12-09',
      icon: 'check',
      short: 'S-10',
      detail: 'Tokens for every theme, with their contrast checks',
    },
    {
      id: 'S-11',
      label: 'Weekend build',
      group: 'Library',
      start: '2026-12-08',
      end: '2026-12-10',
      icon: '🧱',
      short: 'S-11',
    },
    { id: 'S-12', label: 'Guide', group: 'Docs', start: '2026-12-09', end: '2026-12-11' },
  ];
}

describe('BxGantt compact rows (F-029-T02)', () => {
  it('shows the icon and the short label on the left when given, and starts with the groups the model folds', () => {
    const f = TestBed.createComponent(CompactHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const labels = [...el.querySelectorAll<HTMLElement>('.bx-gantt-item-label')];
    expect(labels.map((l) => l.textContent!.trim())).toEqual(['S-10', '🧱 S-11']);
    expect(labels[0]!.querySelector('bx-icon')).not.toBeNull();
    expect(labels[1]!.querySelector('bx-icon')).toBeNull();
    // Docs starts folded; a consumer folds every group at once, and a click writes back to the model.
    expect(el.querySelectorAll('[data-testid="bx-gantt-summary"]').length).toBe(1);
    f.componentInstance.collapsed.set(new Set(['Library', 'Docs']));
    f.detectChanges();
    expect(el.querySelectorAll('[data-testid="bx-gantt-summary"]').length).toBe(2);
    el.querySelector<HTMLButtonElement>('[data-gantt-group="Docs"]')!.click();
    f.detectChanges();
    expect([...f.componentInstance.collapsed()]).toEqual(['Library']);
  });

  it('opens a bar’s details on focus or hover, with its dates; Escape closes them and focus stays on the bar', () => {
    const f = TestBed.createComponent(CompactHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const [first, second] = [
      ...el.querySelectorAll<HTMLButtonElement>('[data-testid="bx-gantt-bar"]'),
    ];
    const popover = () => el.querySelector<HTMLElement>('[data-testid="bx-gantt-popover"]');
    expect(popover()).toBeNull();
    first!.focus();
    f.detectChanges();
    expect(popover()!.getAttribute('role')).toBe('tooltip');
    expect(popover()!.textContent).toContain('Tokens for every theme, with their contrast checks');
    expect(popover()!.textContent).toContain('7 Dec 2026 – 9 Dec 2026');
    expect(first!.getAttribute('aria-describedby')).toBe(popover()!.id);
    first!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    f.detectChanges();
    expect(popover()).toBeNull();
    expect(document.activeElement).toBe(first);
    expect(first!.getAttribute('aria-describedby')).toBeNull();
    // Hover: an item without detail shows its label.
    second!.closest('bx-step-card')!.dispatchEvent(new MouseEvent('mouseenter'));
    f.detectChanges();
    expect(popover()!.textContent).toContain('Weekend build');
    second!.closest('bx-step-card')!.dispatchEvent(new MouseEvent('mouseleave'));
    f.detectChanges();
    expect(popover()).toBeNull();
  });
});

// F-049-T01 (for 𖣂 NERV B-327: the Timeline's own controls in the gantt's bar): a slot for the host's controls,
// and the visible title left out while `label` still names the groups and the region.
@Component({
  imports: [BxGantt],
  template: `
    <bx-gantt label="Plan" [showTitle]="false" [items]="items">
      <button bx-gantt-actions type="button">Filter</button>
    </bx-gantt>
  `,
})
class GanttActionsHost {
  readonly items: GanttItem[] = [
    { id: 'S-01', label: 'Tokens', group: 'Library', start: '2026-12-07', end: '2026-12-09' },
  ];
}

describe('BxGantt bar actions and title (F-049-T01)', () => {
  it("draws the host's controls in its bar after its own groups, and leaves the title out", () => {
    const f = TestBed.createComponent(GanttActionsHost);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const controls = el.querySelector('.bx-gantt-controls')!;
    expect(controls.lastElementChild?.textContent?.trim()).toBe('Filter');
    expect(controls.lastElementChild?.previousElementSibling?.getAttribute('aria-label')).toBe(
      'Plan view',
    );
    expect(el.querySelector('.bx-gantt-title')).toBeNull();
    expect(el.querySelector('.bx-gantt-group')?.getAttribute('aria-label')).toBe('Plan zoom');
    expect(el.querySelector('.bx-gantt-grid')?.getAttribute('aria-label')).toBe('Plan');
  });

  it('shows the title by default', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('.bx-gantt-title')?.textContent).toBe(
      'Forecast schedule',
    );
  });
});

@Component({
  imports: [BxGantt],
  template: `<bx-gantt label="Areas" [items]="items" [areaOrder]="order" [collapsed]="folded" />`,
})
class AreaHost {
  readonly order = ['docs', 'library', 'a2', 'a3', 'a4', 'a5', 'stripe-area'];
  folded: ReadonlySet<string> = new Set();
  readonly items: GanttItem[] = [
    {
      id: 'A-01',
      label: 'Tokens',
      group: 'library',
      groupLabel: 'Library',
      start: '2026-12-07',
      end: '2026-12-09',
      tone: 'ok',
    },
    {
      id: 'A-02',
      label: 'Guide',
      group: 'library',
      groupLabel: 'Library',
      colorKey: 'docs',
      start: '2026-12-08',
      end: '2026-12-10',
    },
    { id: 'A-03', label: 'Seventh', group: 'stripe-area', start: '2026-12-09', end: '2026-12-11' },
  ];
}

describe('BxGantt area colours and patterns (F-029-T04)', () => {
  it('with areaOrder, each bar takes its area colour and pattern as the work graph does', () => {
    const f = TestBed.createComponent(AreaHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const cards = [...el.querySelectorAll<HTMLElement>('.bx-sc[data-size="bar"]')];
    expect(cards.map((c) => c.style.getPropertyValue('--bx-sc-tone'))).toEqual([
      'var(--bx-series-green)', // library, the second area: the area wins over the tone
      'var(--bx-series-blue)', // colorKey docs, the first area
      'var(--bx-series-blue)', // the seventh area: the first colour again, with the second pattern
    ]);
    expect(cards.map((c) => c.getAttribute('data-area-pattern'))).toEqual([
      'solid',
      'solid',
      'stripe',
    ]);
  });

  it('a group shows its display label and a swatch of its area; its key stays the key', () => {
    const f = TestBed.createComponent(AreaHost);
    f.componentInstance.folded = new Set(['library']);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const btn = el.querySelector<HTMLElement>('[data-gantt-group="library"]')!;
    expect(btn.textContent).toContain('Library');
    expect(btn.textContent).not.toContain('library');
    const swatch = btn.querySelector<HTMLElement>('[data-testid="bx-gantt-swatch"]')!;
    expect(swatch.style.getPropertyValue('--bx-gantt-area')).toBe('var(--bx-series-green)');
    const summary = el.querySelector<HTMLElement>('[data-testid="bx-gantt-summary"]')!;
    expect(summary.textContent!.trim()).toBe('Library (2)');
    expect(summary.style.getPropertyValue('--bx-gantt-area')).toBe('var(--bx-series-green)');
    expect(
      el.querySelector('[data-testid="bx-gantt-group-end"]')!.getAttribute('aria-label'),
    ).toMatch(/^Library ends /);
  });

  it('without areaOrder, bars keep their tone and no swatch is drawn', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-testid="bx-gantt-swatch"]')).toBeNull();
    expect(
      el.querySelector<HTMLElement>('.bx-sc[data-size="bar"]')!.getAttribute('data-area-pattern'),
    ).toBeNull();
  });
});

@Component({
  imports: [BxGantt],
  template: `
    <bx-gantt
      label="Plan"
      [items]="items"
      [movable]="movable()"
      [draft]="draft()"
      [moveLabels]="{ draft: 'Bozza' }"
      (itemMove)="moves.push($event)"
      (groupMove)="moves.push($event)"
      (itemSelect)="picked.push($event)"
    />
  `,
})
class MoveHost {
  readonly movable = signal(true);
  readonly draft = signal<readonly string[]>([]);
  readonly moves: unknown[] = [];
  readonly picked: string[] = [];
  readonly items: GanttItem[] = [
    { id: 'S-01', label: 'Tokens', group: 'Library', start: '2026-12-07', end: '2026-12-08' },
    { id: 'S-02', label: 'Build', group: 'Library', start: '2026-12-08', end: '2026-12-09' },
    { id: 'S-03', label: 'Guide', group: 'Docs', start: '2026-12-09', end: '2026-12-10' },
  ];
}

describe('BxGantt drag and keyboard move (F-029-T05)', () => {
  const setup = () => {
    const f = TestBed.createComponent(MoveHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const key = (selector: string, k: string) => {
      el.querySelector<HTMLElement>(selector)!.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
      );
      f.detectChanges();
    };
    const rows = () =>
      [...el.querySelectorAll<HTMLElement>('[data-gantt-row]')].map((r) =>
        r.getAttribute('data-gantt-row'),
      );
    const live = () => el.querySelector('[data-testid="bx-gantt-live"]')!.textContent!.trim();
    return { f, el, key, rows, live };
  };

  it('a handle per bar and per group, named in words, only when movable', () => {
    const { f, el } = setup();
    expect(el.querySelector('[data-gantt-handle="S-02"]')!.getAttribute('aria-label')).toBe(
      'Move Build',
    );
    expect(el.querySelector('[data-gantt-group-handle="Docs"]')!.getAttribute('aria-label')).toBe(
      'Move Docs',
    );
    f.componentInstance.movable.set(false);
    f.detectChanges();
    expect(el.querySelector('[data-gantt-handle]')).toBeNull();
    expect(el.querySelector('[data-gantt-group-handle]')).toBeNull();
  });

  it('Space picks a bar up, arrows show where it lands, Space drops it and emits itemMove; nothing commits', () => {
    const { f, key, rows, live } = setup();
    const handle = '[data-gantt-handle="S-03"]';
    key(handle, ' ');
    expect(live()).toContain('Guide picked up');
    key(handle, 'ArrowUp');
    expect(rows()).toEqual(['group:Library', 'S-01', 'S-02', 'S-03', 'group:Docs']);
    expect(live()).toBe('Guide at the end of Library.');
    key(handle, 'ArrowUp');
    expect(rows()).toEqual(['group:Library', 'S-01', 'S-03', 'S-02', 'group:Docs']);
    expect(live()).toBe('Guide before Build.');
    key(handle, ' ');
    expect(f.componentInstance.moves).toEqual([{ id: 'S-03', group: 'Library', before: 'S-02' }]);
    // The consumer's items did not change: the rows go back until it sends new ones.
    expect(rows()).toEqual(['group:Library', 'S-01', 'S-02', 'group:Docs', 'S-03']);
  });

  it('Escape cancels a move, and a drop where it started emits nothing', () => {
    const { f, key, rows, live } = setup();
    const handle = '[data-gantt-handle="S-01"]';
    key(handle, 'Enter');
    key(handle, 'ArrowDown');
    expect(rows()).toEqual(['group:Library', 'S-02', 'S-01', 'group:Docs', 'S-03']);
    key(handle, 'Escape');
    expect(live()).toBe('Move of Tokens cancelled.');
    expect(rows()).toEqual(['group:Library', 'S-01', 'S-02', 'group:Docs', 'S-03']);
    key(handle, ' ');
    key(handle, 'ArrowUp');
    key(handle, ' ');
    expect(f.componentInstance.moves).toEqual([]);
  });

  it('focus leaving the handle (a click elsewhere) ends a keyboard move, and the chart never takes focus back', async () => {
    const { f, el, key, rows, live } = setup();
    const outside = document.createElement('button');
    document.body.append(outside);
    const handle = '[data-gantt-handle="S-01"]';
    key(handle, ' ');
    key(handle, 'ArrowDown');
    outside.focus();
    await Promise.resolve();
    f.detectChanges();
    expect(live()).toBe('Move of Tokens cancelled.');
    expect(rows()).toEqual(['group:Library', 'S-01', 'S-02', 'group:Docs', 'S-03']);
    // A later redraw (a fold) leaves the focus where the user put it.
    el.querySelector<HTMLButtonElement>('[data-gantt-group="Docs"]')!.click();
    f.detectChanges();
    expect(document.activeElement).toBe(outside);
    outside.remove();
  });

  it('a group row moves with its bars and emits groupMove', () => {
    const { f, key, rows, live } = setup();
    const handle = '[data-gantt-group-handle="Docs"]';
    key(handle, ' ');
    key(handle, 'ArrowUp');
    expect(rows()).toEqual(['group:Docs', 'S-03', 'group:Library', 'S-01', 'S-02']);
    expect(live()).toBe('Docs before Library.');
    key(handle, ' ');
    expect(f.componentInstance.moves).toEqual([{ group: 'Docs', before: 'Library' }]);
  });

  it('draft marks the moved bars and rows with a dashed outline and the word, not colour alone', () => {
    const { f, el } = setup();
    expect(el.querySelector('.bx-gantt-draft')).toBeNull();
    f.componentInstance.draft.set(['S-02', 'Docs']);
    f.detectChanges();
    const marked = [...el.querySelectorAll<HTMLElement>('.bx-gantt-draft')];
    expect(marked.map((r) => r.getAttribute('data-gantt-row'))).toEqual(['S-02', 'group:Docs']);
    expect(marked.map((r) => r.querySelector('.bx-gantt-draft-word')!.textContent!.trim())).toEqual(
      ['Bozza', 'Bozza'],
    );
  });
});

@Component({
  imports: [BxGantt],
  template: `<bx-gantt label="Areas" [items]="items" [areaOrder]="order" [collapsed]="folded" />`,
})
class TokenHost {
  order: string[] | null = ['docs', 'library'];
  folded: ReadonlySet<string> = new Set();
  readonly items: GanttItem[] = [
    {
      id: 'T-01',
      label: 'Tokens',
      group: 'library',
      colorToken: '--app-area-2',
      start: '2026-12-07',
      end: '2026-12-09',
    },
    { id: 'T-02', label: 'Guide', group: 'docs', start: '2026-12-08', end: '2026-12-10' },
    {
      id: 'T-03',
      label: 'Bad',
      group: 'docs',
      colorToken: 'red; x: y',
      start: '2026-12-08',
      end: '2026-12-10',
    },
  ];
}

describe('BxGantt colorToken (F-029-T16)', () => {
  it("a bar and its group take the item's colour token; the pattern still comes from areaOrder", () => {
    const f = TestBed.createComponent(TokenHost);
    f.componentInstance.folded = new Set(['library']);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const swatch = el.querySelector<HTMLElement>(
      '[data-gantt-group="library"] [data-testid="bx-gantt-swatch"]',
    )!;
    expect(swatch.style.getPropertyValue('--bx-gantt-area')).toBe('var(--app-area-2)');
    expect(swatch.getAttribute('data-area-pattern')).toBe('solid');
    const summary = el.querySelector<HTMLElement>('[data-testid="bx-gantt-summary"]')!;
    expect(summary.style.getPropertyValue('--bx-gantt-area')).toBe('var(--app-area-2)');
  });

  it('a bar without a token, or with one that is not a custom property, keeps its area slot', () => {
    const f = TestBed.createComponent(TokenHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const cards = [...el.querySelectorAll<HTMLElement>('.bx-sc[data-size="bar"]')];
    expect(cards.map((c) => c.style.getPropertyValue('--bx-sc-tone'))).toEqual([
      'var(--app-area-2)',
      'var(--bx-series-blue)',
      'var(--bx-series-blue)',
    ]);
  });

  it('a group whose first item has an invalid token keeps its slot on the swatch', () => {
    const f = TestBed.createComponent(TokenHost);
    f.componentInstance.items.reverse();
    f.detectChanges();
    const swatch = (f.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '[data-gantt-group="docs"] [data-testid="bx-gantt-swatch"]',
    )!;
    expect(swatch.style.getPropertyValue('--bx-gantt-area')).toBe('var(--bx-series-blue)');
  });

  it('without areaOrder the token is ignored and the bar keeps its tone', () => {
    const f = TestBed.createComponent(TokenHost);
    f.componentInstance.order = null;
    f.detectChanges();
    const card = (f.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.bx-sc[data-size="bar"]',
    )!;
    expect(card.style.getPropertyValue('--bx-sc-tone')).not.toContain('--app-area-2');
  });
});

@Component({
  imports: [BxGantt],
  template: `
    <bx-gantt
      label="Cronologia"
      locale="it-IT"
      [labels]="labels"
      [items]="items"
      [markers]="markers"
      [areaOrder]="order"
      [collapsed]="folded"
    />
  `,
})
class WordsHost {
  readonly labels: Partial<GanttLabels> = {
    zoomLevels: {
      day: 'Giorno',
      week: 'Settimana',
      month: 'Mese',
      '3m': '3 mesi',
      '6m': '6 mesi',
      all: 'Tutto',
    },
    zoom: 'ingrandimento',
    navigation: 'navigazione',
    view: 'vista',
    timeline: 'Cronologia',
    table: 'Tabella',
    axis: 'Gruppo / Voce',
    group: 'Gruppo',
    item: 'Voce',
    start: 'Inizio',
    end: 'Fine',
  };
  readonly order = ['docs', 'library'];
  folded: ReadonlySet<string> = new Set();
  readonly markers: GanttMarker[] = [{ id: 'M', label: 'Lancio', date: '2026-12-10' }];
  readonly items: GanttItem[] = [
    {
      id: 'W-01',
      label: 'Gettoni',
      group: 'library',
      start: '2026-12-07T09:00',
      end: '2026-12-09',
    },
    {
      id: 'W-02',
      label: 'Guida',
      group: 'Coda 1',
      colorKey: 'docs',
      start: '2026-12-08',
      end: '2026-12-10',
    },
    {
      id: 'W-03',
      label: 'Ora',
      group: 'area-x',
      colorKey: 'library',
      start: '2026-12-08',
      end: '2026-12-10',
    },
  ];
}

describe('BxGantt words and area rows (F-029-T12)', () => {
  it("shows the host's words for every zoom level, group name, view switch and head", () => {
    const f = TestBed.createComponent(WordsHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect([...el.querySelectorAll('[data-gantt-zoom]')].map((b) => b.textContent!.trim())).toEqual(
      ['Giorno', 'Settimana', 'Mese', '3 mesi', '6 mesi', 'Tutto'],
    );
    expect(
      [...el.querySelectorAll('[role="group"]')].map((g) => g.getAttribute('aria-label')),
    ).toEqual(['Cronologia ingrandimento', 'Cronologia vista']);
    expect(el.querySelector('[data-testid="bx-gantt-view-chart"]')!.textContent!.trim()).toBe(
      'Cronologia',
    );
    expect(el.querySelector('.bx-gantt-axis-label')!.textContent!.trim()).toBe('Gruppo / Voce');
    expect(el.querySelector('[data-testid="bx-gantt-marker"]')!.textContent).toContain(
      '(10 dic 2026)',
    );
    el.querySelector<HTMLButtonElement>('[data-gantt-zoom="week"]')!.click();
    f.detectChanges();
    expect(el.querySelectorAll('[role="group"]')[1]!.getAttribute('aria-label')).toBe(
      'Cronologia navigazione',
    );
    el.querySelector<HTMLButtonElement>('[data-testid="bx-gantt-view-table"]')!.click();
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-gantt-view-table"]')!.textContent!.trim()).toBe(
      'Tabella',
    );
    expect([...el.querySelectorAll('th')].map((t) => t.textContent!.trim())).toEqual([
      'Gruppo',
      'Voce',
      'Inizio',
      'Fine',
    ]);
    expect(el.querySelector('tbody td:nth-child(3)')!.textContent!.trim()).toBe(
      '7 dic 2026, 09:00',
    );
  });

  it('English by default, with no raw date in the table', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-gantt-zoom="3m"]')!.textContent!.trim()).toBe('3 months');
    expect(el.querySelector('.bx-gantt-axis-label')!.textContent!.trim()).toBe('Group / Item');
    el.querySelector<HTMLButtonElement>('[data-testid="bx-gantt-view-table"]')!.click();
    f.detectChanges();
    expect([...el.querySelectorAll('th')].map((t) => t.textContent!.trim())).toEqual([
      'Group',
      'Item',
      'Start',
      'End',
    ]);
    expect(el.querySelector('tbody td:nth-child(3)')!.textContent!.trim()).toBe('7 Dec 2026');
  });

  it("writes the details' dates in the locale's words, with the time on a timed item", () => {
    const f = TestBed.createComponent(WordsHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    el.querySelector<HTMLButtonElement>('[data-testid="bx-gantt-bar"]')!.focus();
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-gantt-popover"]')!.textContent).toContain(
      '7 dic 2026, 09:00 – 9 dic 2026',
    );
  });

  it('only a group whose key is an area draws a swatch and an area colour', () => {
    const f = TestBed.createComponent(WordsHost);
    f.componentInstance.folded = new Set(['library', 'Coda 1', 'area-x']);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const swatch = (g: string) =>
      el.querySelector<HTMLElement>(`[data-gantt-group="${g}"] [data-testid="bx-gantt-swatch"]`);
    expect(swatch('library')!.style.getPropertyValue('--bx-gantt-area')).toBe(
      'var(--bx-series-green)',
    );
    expect(swatch('Coda 1')).toBeNull();
    expect(swatch('area-x')).toBeNull();
    const summaries = [...el.querySelectorAll<HTMLElement>('[data-testid="bx-gantt-summary"]')];
    expect(summaries.map((s) => s.classList.contains('bx-gantt-area'))).toEqual([
      true,
      false,
      false,
    ]);
    expect(summaries[1]!.style.getPropertyValue('--bx-gantt-area')).toBe('');
  });

  it("an area group takes its item's colorKey, the group key only when absent", () => {
    @Component({
      imports: [BxGantt],
      template: `<bx-gantt label="A" [items]="items" [areaOrder]="['docs', 'library']" />`,
    })
    class KeyHost {
      readonly items: GanttItem[] = [
        {
          id: 'K',
          label: 'K',
          group: 'library',
          colorKey: 'docs',
          start: '2026-12-07',
          end: '2026-12-08',
        },
      ];
    }
    const f = TestBed.createComponent(KeyHost);
    f.detectChanges();
    const swatch = (f.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '[data-testid="bx-gantt-swatch"]',
    )!;
    expect(swatch.style.getPropertyValue('--bx-gantt-area')).toBe('var(--bx-series-blue)');
  });
});
