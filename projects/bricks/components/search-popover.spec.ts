import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxSearchPopover, type SearchResult } from './search-popover';

// F-035-T01: a search box whose popover lists results by kind, with field and project toggles inside.
const kinds = [
  { id: 'record', label: 'Records' },
  { id: 'step', label: 'Steps' },
  { id: 'idea', label: 'Ideas' },
];
const results: readonly SearchResult[] = [
  { kind: 'record', id: 'F-10', title: 'Search the river', icon: '🧱' },
  { kind: 'step', id: 'F-10-T01', title: 'River search box', detail: 'One search for all' },
  { kind: 'step', id: 'F-10-T02', title: 'River lanes' },
  { kind: 'step', id: 'F-10-T03', title: 'River blockers' },
];

function make(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(BxSearchPopover);
  fixture.componentRef.setInput('kinds', kinds);
  fixture.componentRef.setInput('results', results);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const box = el.querySelector('input') as HTMLInputElement;
  const type = (text: string) => {
    box.value = text;
    box.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const key = (k: string) => {
    box.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    fixture.detectChanges();
  };
  return { fixture, el, box, type, key };
}

describe('BxSearchPopover', () => {
  it('is a closed combobox until something is typed', () => {
    const { el, box } = make();
    expect(box.getAttribute('role')).toBe('combobox');
    expect(box.getAttribute('aria-expanded')).toBe('false');
    expect(box.getAttribute('aria-label')).toBe('Search');
    expect(el.querySelector('[role="listbox"]')).toBeNull();
  });

  it('open with no result, aria-controls names the popup that holds the empty text (B-015-T01)', () => {
    const { el, box, type } = make({ results: [] });
    type('zzzz');
    expect(box.getAttribute('aria-expanded')).toBe('true');
    const id = box.getAttribute('aria-controls');
    expect(id).toBeTruthy();
    expect(el.querySelector(`#${id}`)?.textContent).toContain('No results');
  });

  it('open with results, aria-controls names the listbox (B-015-T01)', () => {
    const { el, box, type } = make();
    type('river');
    expect(box.getAttribute('aria-controls')).toBe(el.querySelector('[role="listbox"]')?.id);
  });

  it('typing opens one group per kind with its count, skipping a kind without matches', () => {
    const { el, box, type, fixture } = make();
    type('river');
    expect(box.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.componentInstance.query()).toBe('river');
    const groups = [...el.querySelectorAll('[role="group"] .bx-listbox-group-heading')].map((g) =>
      g.textContent?.trim(),
    );
    expect(groups).toEqual(['Records (1)', 'Steps (3)']);
  });

  it('shows the icon, ID and title, with the matched words marked', () => {
    const { el, type } = make();
    type('river');
    const first = el.querySelector('[role="option"]')!;
    expect(first.textContent?.replace(/\s+/g, ' ').trim()).toBe('🧱 F-10 Search the river');
    expect(first.querySelector('mark')?.textContent).toBe('river');
  });

  it('lists the first few of a kind and a "more" row that shows the rest', () => {
    const { el, type } = make({ limit: 2 });
    type('river');
    const options = () =>
      [...el.querySelectorAll('[role="option"]')].map((o) =>
        o.querySelector('.bx-listbox-label')?.textContent?.trim(),
      );
    expect(options()).toEqual([
      '🧱 F-10 Search the river',
      'F-10-T01 River search box',
      'F-10-T02 River lanes',
      '1 more',
    ]);
    (el.querySelectorAll('[role="option"]')[3] as HTMLElement).click();
    expect(options()).toHaveLength(4);
  });

  it('arrows move, Enter emits the kind and id, Escape closes, focus stays in the box', () => {
    const { fixture, box, type, key } = make();
    const opened: unknown[] = [];
    fixture.componentInstance.resultOpen.subscribe((r) => opened.push(r));
    type('river');
    key('ArrowDown');
    key('ArrowDown');
    expect(box.getAttribute('aria-activedescendant')).toMatch(/-option-1$/);
    key('Enter');
    expect(opened).toEqual([{ kind: 'step', id: 'F-10-T01' }]);
    type('river');
    key('Escape');
    expect(box.getAttribute('aria-expanded')).toBe('false');
  });

  it('draws a result with a step item as a step card row, without a button in the option (F-100-T01)', () => {
    const item = {
      id: 'F-10-T01',
      title: 'River search box',
      projectMark: '🧱',
      projectLabel: 'Bricks',
      state: 'available' as const,
      stateWord: 'to do',
      meta: '2 h',
    };
    const { fixture, el, type, key } = make({
      results: [results[0], { ...results[1], item }, results[2]],
    });
    const opened: unknown[] = [];
    fixture.componentInstance.resultOpen.subscribe((r) => opened.push(r));
    type('river');
    const options = [...el.querySelectorAll('[role="option"]')];
    expect(options.map((o) => !!o.querySelector('bx-step-card'))).toEqual([false, true, false]);
    const card = options[1]!;
    expect(el.querySelector('[role="option"] button')).toBeNull();
    expect(card.querySelector('[aria-label]')).toBeNull();
    expect(card.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Bricks 🧱 F-10-T01 River search box to do 2 h One search for all',
    );
    expect(card.querySelector('.bx-sc-title mark')?.textContent).toBe('River');
    key('ArrowDown');
    key('ArrowDown');
    key('Enter');
    type('river');
    (el.querySelectorAll('[role="option"]')[1] as HTMLElement).click();
    expect(opened).toEqual([
      { kind: 'step', id: 'F-10-T01' },
      { kind: 'step', id: 'F-10-T01' },
    ]);
  });

  it('a click on a result emits it', () => {
    const { fixture, el, type } = make();
    const opened: unknown[] = [];
    fixture.componentInstance.resultOpen.subscribe((r) => opened.push(r));
    type('river');
    (el.querySelector('[role="option"]') as HTMLElement).click();
    expect(opened).toEqual([{ kind: 'record', id: 'F-10' }]);
  });

  it('field and project toggles are pressed buttons that report their state', () => {
    const { fixture, el, type } = make({
      fields: [
        { id: 'id', label: 'ID' },
        { id: 'title', label: 'Title' },
      ],
      fieldsOn: ['id', 'title'],
      projects: [
        { id: 'nerv', label: 'NERV', icon: '𖣂' },
        { id: 'bricks', label: 'Bricks', icon: '🧱' },
      ],
      projectsOn: ['nerv', 'bricks'],
    });
    type('river');
    const fieldGroup = el.querySelector('[role="group"][aria-label="Search in"]')!;
    const fieldButtons = fieldGroup.querySelectorAll('button');
    expect([...fieldButtons].map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
    (fieldButtons[0] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.fieldsOn()).toEqual(['title']);
    expect(fieldButtons[0]!.getAttribute('aria-pressed')).toBe('false');

    const projectButtons = el.querySelectorAll('[role="group"][aria-label="Projects"] button');
    // B-024-T01 (requirement changed): the icon is hidden and the name is visually hidden text, no aria-label.
    expect(projectButtons[1]!.querySelector('[aria-hidden="true"]')!.textContent?.trim()).toBe(
      '🧱',
    );
    expect(projectButtons[1]!.querySelector('.bx-sr-only')!.textContent?.trim()).toBe('Bricks');
    expect(projectButtons[1]!.hasAttribute('aria-label')).toBe(false);
    expect(projectButtons[1]!.getAttribute('title')).toBe('Bricks');
    (projectButtons[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.projectsOn()).toEqual(['nerv']);
  });

  it('says so when nothing matches, with its words from inputs', () => {
    const { el, type } = make({ results: [], emptyText: 'Nessun risultato' });
    type('zzz');
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('Nessun risultato');
  });
});
