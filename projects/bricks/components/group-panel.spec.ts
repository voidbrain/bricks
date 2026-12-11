import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxGroupPanel, type GroupPanelAction } from './group-panel';
import type { StepCardItem } from './step-card';

// F-045-T01: one panel for any group of steps (a batch, an owner session, a night run).
const steps: StepCardItem[] = [
  {
    id: 'S-1',
    title: 'Draw the list',
    projectMark: '◆',
    projectLabel: 'Demo',
    meta: '2 h · agent',
  },
  {
    id: 'S-2',
    title: 'Check the phone',
    projectMark: '◆',
    projectLabel: 'Demo',
    meta: '1 h · owner',
  },
];
const actions: GroupPanelAction[] = [
  { id: 'pause', label: 'Pause' },
  { id: 'stop', label: 'Stop', tone: 'danger' },
];

function make(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(BxGroupPanel);
  fixture.componentRef.setInput('heading', 'Batch A·2');
  fixture.componentRef.setInput('kind', 'Batch');
  fixture.componentRef.setInput('meta', ['Queue A', 'starts 22:00', '3 h']);
  fixture.componentRef.setInput('steps', steps);
  fixture.componentRef.setInput('actions', actions);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  const events: string[] = [];
  const c = fixture.componentInstance;
  c.stepOpen.subscribe((id) => events.push(`step:${id}`));
  c.action.subscribe((id) => events.push(`action:${id}`));
  c.closed.subscribe(() => events.push('closed'));
  return { fixture, el: fixture.nativeElement as HTMLElement, events };
}

describe('BxGroupPanel', () => {
  it('is a region named by its heading, with the kind and the meta words', () => {
    const { el } = make();
    const region = el.querySelector('[role="region"]')!;
    const heading = el.querySelector('h2')!;
    expect(heading.textContent?.trim()).toBe('Batch A·2');
    expect(region.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(el.querySelector('.bx-gp-kind')?.textContent?.trim()).toBe('Batch');
    const meta = [...el.querySelectorAll('.bx-gp-meta > span')].map((s) => s.textContent?.trim());
    expect(meta).toEqual(['Queue A', 'starts 22:00', '3 h']);
  });

  it('draws one row-size step card per step in a list, and a row emits stepOpen with its id', () => {
    const { el, events } = make();
    const cards = el.querySelectorAll('ul.bx-gp-steps > li > bx-step-card');
    expect(cards).toHaveLength(2);
    expect(cards[0]!.querySelector('.bx-sc')?.getAttribute('data-size')).toBe('row');
    (cards[1]!.querySelector('button') as HTMLButtonElement).click();
    expect(events).toEqual(['step:S-2']);
  });

  it('draws the host actions as buttons with their tone and emits action with the id', () => {
    const { el, events } = make();
    const buttons = [
      ...el.querySelectorAll('.bx-gp-actions bx-button button'),
    ] as HTMLButtonElement[];
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Pause', 'Stop']);
    expect(buttons.map((b) => b.getAttribute('data-variant'))).toEqual(['secondary', 'danger']);
    buttons[1]!.click();
    expect(events).toEqual(['action:stop']);
  });

  it('draws no action bar without actions', () => {
    const { el } = make({ actions: [] });
    expect(el.querySelector('.bx-gp-actions')).toBeNull();
  });

  it('closes from its close button and from Escape; the button takes its name from labels (Italian)', () => {
    const { el, events } = make({ labels: { close: 'Chiudi' } });
    const close = el.querySelector('bx-icon-button button') as HTMLButtonElement;
    expect(close.getAttribute('aria-label')).toBe('Chiudi');
    close.click();
    el.querySelector('ul')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(events).toEqual(['closed', 'closed']);
  });

  it('names its close button Close by default', () => {
    const { el } = make();
    expect(el.querySelector('bx-icon-button button')?.getAttribute('aria-label')).toBe('Close');
  });
});
