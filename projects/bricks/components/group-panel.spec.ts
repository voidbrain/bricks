import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxGroupPanel, type GroupPanelAction } from './group-panel';
import type { StepCardItem } from './step-card';
import { BxTimelineTicks } from './timeline-ticks';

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

describe('BxGroupPanel row detail (F-045-T02)', () => {
  @Component({
    imports: [BxGroupPanel],
    template: `
      <ng-template #paste let-step>
        <pre class="paste">paste for {{ step.id }}</pre>
      </ng-template>
      <bx-group-panel heading="Session" [steps]="steps" [details]="{ 'S-2': paste }" />
    `,
  })
  class Host {
    readonly steps = steps;
  }

  function host() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('gives only a row with a detail a toggle, closed by default, with no detail drawn', () => {
    const { el } = host();
    const rows = el.querySelectorAll('ul.bx-gp-steps > li');
    expect(rows[0]!.querySelector('.bx-gp-detail-toggle')).toBeNull();
    const toggle = rows[1]!.querySelector('.bx-gp-detail-toggle button') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Details for S-2 Check the phone');
    expect(el.querySelector('.paste')).toBeNull();
  });

  it('opens the detail on its own row, inside a box that scrolls sideways, and closes it again', () => {
    const { fixture, el } = host();
    const row = el.querySelectorAll('ul.bx-gp-steps > li')[1]!;
    const toggle = row.querySelector('.bx-gp-detail-toggle button') as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const detail = row.querySelector('.bx-gp-detail')!;
    expect(detail.id).toBe(toggle.getAttribute('aria-controls'));
    expect(detail.textContent?.trim()).toBe('paste for S-2');
    toggle.click();
    fixture.detectChanges();
    expect(row.querySelector('.bx-gp-detail')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('BxGroupPanel item actions (F-072-T01)', () => {
  const itemActions = {
    'S-2': [
      { value: 'park', label: 'Parcheggia' },
      { value: 'move-2', label: 'Sposta nella coda 2' },
    ],
  };

  it('gives an item with actions a named menu button; a chosen action emits the item and the action', async () => {
    const { fixture, el } = make({
      itemActions,
      labels: { close: 'Chiudi', itemActions: 'Azioni per' },
    });
    document.body.append(el);
    const picked: { stepId: string; action: string }[] = [];
    fixture.componentInstance.itemAction.subscribe((e) => picked.push(e));
    const rows = el.querySelectorAll('ul.bx-gp-steps > li');
    expect(rows[0]!.querySelector('.bx-gp-item-menu')).toBeNull();
    const opener = rows[1]!.querySelector('.bx-gp-item-menu button') as HTMLButtonElement;
    expect(opener.getAttribute('aria-label')).toBe('Azioni per S-2 Check the phone');
    opener.focus();
    opener.click();
    fixture.detectChanges();
    await fixture.whenStable();
    const menu = el.querySelector('[role="menu"]')!;
    expect(menu.getAttribute('aria-label')).toBe('Azioni per S-2 Check the phone');
    const items = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(items.map((i) => i.textContent?.trim())).toEqual(['Parcheggia', 'Sposta nella coda 2']);
    items[1]!.click();
    fixture.detectChanges();
    expect(picked).toEqual([{ stepId: 'S-2', action: 'move-2' }]);
    expect(el.querySelector('[role="menu"]')).toBeNull();
    el.remove();
  });

  it('Escape in an item menu closes the menu, not the panel; English names by default', async () => {
    const { fixture, el, events } = make({ itemActions });
    document.body.append(el);
    const opener = el.querySelector('.bx-gp-item-menu button') as HTMLButtonElement;
    expect(opener.getAttribute('aria-label')).toBe('Actions for S-2 Check the phone');
    opener.focus();
    opener.click();
    fixture.detectChanges();
    await fixture.whenStable();
    const item = el.querySelector<HTMLElement>('[role="menuitem"]')!;
    item.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.querySelector('[role="menu"]')).toBeNull();
    expect(events).toEqual([]);
    expect(document.activeElement).toBe(opener);
    el.remove();
  });
});

describe('BxGroupPanel row content (F-045-T03)', () => {
  @Component({
    imports: [BxGroupPanel, BxTimelineTicks],
    template: `
      <ng-template #ticks let-step>
        <button type="button" class="job" (click)="pressed.push(step.id)">
          <bx-timeline-ticks compact label="Job" [actions]="[]" />
        </button>
      </ng-template>
      <bx-group-panel
        heading="Batch"
        [steps]="steps"
        [rowContent]="{ 'S-2': ticks }"
        (stepOpen)="pressed.push('row ' + $event)"
      />
    `,
  })
  class Host {
    readonly steps = steps;
    readonly pressed: string[] = [];
  }

  it('shows it at once on its own row only, beside the step and never inside its button', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const rows = el.querySelectorAll('ul.bx-gp-steps > li');
    expect(rows[0]!.querySelector('.bx-gp-row-content')).toBeNull();
    expect(rows[1]!.querySelector('.bx-gp-row-content bx-timeline-ticks')).not.toBeNull();
    expect(el.querySelector('bx-step-card .job')).toBeNull();
    (rows[1]!.querySelector('.job') as HTMLButtonElement).click();
    expect(fixture.componentInstance.pressed).toEqual(['S-2']);
  });

  it('draws nothing more without it', () => {
    const { el } = make();
    expect(el.querySelector('.bx-gp-row-content')).toBeNull();
    expect([...el.querySelectorAll('li')].map((li) => li.children.length)).toEqual([1, 1]);
  });
});

// NERV:F-261: the dock's bar already names the panel, frames it and closes it.
describe('BxGroupPanel in a dock (F-107-T01)', () => {
  it('docked, it draws no title, no Close and no region of its own; the kind, meta, actions and steps stay', () => {
    const { el, events } = make({ docked: true });
    expect(el.querySelector('h2')).toBeNull();
    expect(el.querySelector('[role="region"]')).toBeNull();
    expect(el.querySelector('[aria-labelledby]')).toBeNull();
    expect(el.querySelector('.bx-gp-head bx-icon-button')).toBeNull();
    expect(el.textContent).not.toContain('Batch A·2');
    expect(el.querySelector('.bx-gp-kind')?.textContent?.trim()).toBe('Batch');
    expect(el.querySelectorAll('.bx-gp-meta > span')).toHaveLength(3);
    expect(el.querySelectorAll('.bx-gp-actions button')).toHaveLength(2);
    (el.querySelector('bx-step-card button') as HTMLButtonElement).click();
    expect(events).toEqual(['step:S-1']);
  });

  it('docked with no kind and no meta, it draws no empty head', () => {
    const { el } = make({ docked: true, kind: '', meta: [] });
    expect(el.querySelector('.bx-gp-head')).toBeNull();
  });

  it('docked, it leaves Escape to the dock: nothing closes twice', () => {
    const { el, events } = make({ docked: true });
    const key = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    el.querySelector('ul')!.dispatchEvent(key);
    expect(events).toEqual([]);
    expect(key.defaultPrevented).toBe(false);
  });
});
