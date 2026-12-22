import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BxDock, BxDockPanel, type DockLabels } from './dock';

// F-056-T05 (owner 2026-12-22, for 𖣂 NERV's River page): one column of panels; jsdom has no layout, so what depends on
// sizes (snap, room, the content beside) is in the browser suite.
@Component({
  imports: [BxDock, BxDockPanel],
  template: `
    <button type="button" id="opener" (click)="step.set('S-1')">Open step</button>
    <bx-dock label="Side panels" storageKey="bx-test-dock" [labels]="labels()">
      <ng-template bxDockPanel="run" heading="Run" summary="4 agents" folded>Run body</ng-template>
      <ng-template bxDockPanel="calendar" heading="Calendar" summary="Week">Week body</ng-template>
      <ng-template bxDockPanel="planned" heading="Planned" fill>Planned body</ng-template>
      @if (step(); as id) {
        <ng-template
          bxDockPanel="step"
          heading="Step"
          [summary]="id"
          closable
          (closed)="step.set(null)"
        >
          <button type="button" id="inside">Inside</button>
        </ng-template>
      }
    </bx-dock>
  `,
})
class Host {
  readonly step = signal<string | null>(null);
  readonly labels = signal<Partial<DockLabels>>({});
}

async function render() {
  const f = TestBed.createComponent(Host);
  document.body.append(f.nativeElement);
  await f.whenStable();
  const el: HTMLElement = f.nativeElement;
  const panel = (id: string) => el.querySelector<HTMLElement>(`[data-panel="${id}"]`)!;
  const title = (id: string) => panel(id).querySelector<HTMLButtonElement>('.bx-dock-title')!;
  return {
    f,
    el,
    panel,
    title,
    names: () =>
      [...el.querySelectorAll<HTMLElement>('[data-panel]')].map((p) => p.dataset['panel']),
    body: (id: string) => panel(id).querySelector<HTMLElement>('.bx-dock-body')!,
    said: () => el.querySelector('bx-dock [role="status"]')!.textContent!.trim(),
    act: async (what: () => void) => {
      what();
      await f.whenStable();
    },
    key: async (target: HTMLElement, key: string, shiftKey = false) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }),
      );
      await f.whenStable();
    },
    menu: async (id: string, item: string) => {
      panel(id).querySelector<HTMLButtonElement>('.bx-dock-grip')!.click();
      await f.whenStable();
      [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')]
        .find((i) => i.textContent!.trim() === item)!
        .click();
      await f.whenStable();
    },
  };
}

const kept = () => JSON.parse(localStorage.getItem('bx-test-dock') ?? 'null');

describe('bx-dock (F-056-T05)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('draws each panel with its title, summary and state, in the order given', async () => {
    const { names, title, body, panel, el } = await render();
    expect(names()).toEqual(['run', 'calendar', 'planned']);
    expect(el.querySelector('.bx-dock')!.getAttribute('aria-label')).toBe('Side panels');
    expect(title('run').textContent!.replace(/\s+/g, ' ').trim()).toBe('Run 4 agents');
    expect(title('run').getAttribute('aria-expanded')).toBe('false');
    expect(title('calendar').getAttribute('aria-expanded')).toBe('true');
    expect(title('calendar').getAttribute('aria-controls')).toBe(body('calendar').id);
    expect(body('run').hidden).toBe(true);
    expect(body('calendar').textContent!.trim()).toBe('Week body');
    const name = panel('calendar').getAttribute('aria-labelledby')!;
    expect(document.getElementById(name)!.textContent).toBe('Calendar');
    expect(panel('calendar').querySelector('bx-icon-button')).toBeNull();
  });

  it('a click on the title folds a panel to its line and opens it again, and it is kept', async () => {
    const { act, title, body } = await render();
    await act(() => title('calendar').click());
    expect(title('calendar').getAttribute('aria-expanded')).toBe('false');
    expect(title('calendar').textContent).toContain('Week');
    expect(body('calendar').hidden).toBe(true);
    expect(kept().folded).toEqual({ calendar: true });
    await act(() => title('calendar').click());
    expect(body('calendar').hidden).toBe(false);
  });

  it('the app opens a panel on top with the focus in it; closing it returns the focus to the opener', async () => {
    const { act, el, f, names, title, panel } = await render();
    const opener = el.querySelector<HTMLElement>('#opener')!;
    opener.focus();
    await act(() => opener.click());
    expect(names()).toEqual(['step', 'run', 'calendar', 'planned']);
    expect(document.activeElement).toBe(title('step'));
    await act(() => panel('step').querySelector<HTMLElement>('bx-icon-button button')!.click());
    expect(f.componentInstance.step()).toBeNull();
    expect(names()).toEqual(['run', 'calendar', 'planned']);
    expect(document.activeElement).toBe(opener);
  });

  it('Escape inside a closable panel closes it; a panel without a close button stays', async () => {
    const { act, el, names, key, title } = await render();
    const opener = el.querySelector<HTMLElement>('#opener')!;
    opener.focus();
    await act(() => opener.click());
    el.querySelector<HTMLElement>('#inside')!.focus();
    await key(el.querySelector<HTMLElement>('#inside')!, 'Escape');
    expect(names()).not.toContain('step');
    expect(document.activeElement).toBe(opener);
    await key(title('run'), 'Escape');
    expect(names()).toContain('run');
  });

  it('the app closing a panel leaves the focus alone when it is elsewhere', async () => {
    const { act, el, f } = await render();
    const opener = el.querySelector<HTMLElement>('#opener')!;
    await act(() => opener.click());
    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    elsewhere.focus();
    await act(() => f.componentInstance.step.set(null));
    expect(document.activeElement).toBe(elsewhere);
    elsewhere.remove();
  });

  it('arrow keys on the title move a docked panel in the column, announced, with the focus kept', async () => {
    const { key, names, said, title } = await render();
    title('planned').focus();
    await key(title('planned'), 'ArrowUp');
    expect(names()).toEqual(['run', 'planned', 'calendar']);
    expect(said()).toBe('Planned moved to position 2 of 3.');
    expect(document.activeElement).toBe(title('planned'));
    await key(title('planned'), 'ArrowDown');
    await key(title('planned'), 'ArrowDown');
    expect(names()).toEqual(['run', 'calendar', 'planned']);
    expect(kept().order).toEqual(['run', 'calendar', 'planned']);
  });

  it('the menu on the grip moves, floats, docks and resets, so nothing needs a drag', async () => {
    const { menu, names, panel, said, title, key } = await render();
    await menu('run', 'Move down');
    expect(names()).toEqual(['calendar', 'run', 'planned']);
    expect(document.activeElement).toBe(panel('run').querySelector('.bx-dock-grip'));
    await menu('planned', 'Float over the page');
    expect(panel('planned').classList).toContain('bx-dock-floating');
    expect(panel('planned').textContent).toContain('floating');
    expect(said()).toBe('Planned floats over the page.');
    const x = parseFloat(panel('planned').style.left);
    await key(title('planned'), 'ArrowRight', true);
    expect(parseFloat(panel('planned').style.left)).toBe(x + 50);
    expect(kept().floats.planned.x).toBe(x + 50);
    await menu('planned', 'Put back in the column');
    expect(panel('planned').classList).not.toContain('bx-dock-floating');
    expect(said()).toBe('Planned is back in the column, position 3 of 3.');
    await menu('planned', 'Reset all panels');
    expect(names()).toEqual(['run', 'calendar', 'planned']);
    expect(kept()).toEqual({ width: 320, order: [], folded: {}, heights: {}, floats: {} });
    expect(said()).toBe('Panels are back as they were at first.');
  });

  it('restores the kept arrangement, and ignores a panel it does not know', async () => {
    localStorage.setItem(
      'bx-test-dock',
      JSON.stringify({
        width: 400,
        order: ['ghost', 'planned', 'run', 'calendar'],
        folded: { run: false, ghost: true },
        heights: { calendar: 200 },
        floats: { ghost: { x: 1, y: 1, width: 300 } },
      }),
    );
    const { names, title, el, panel } = await render();
    expect(names()).toEqual(['planned', 'run', 'calendar']);
    expect(title('run').getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector<HTMLElement>('.bx-dock')!.style.inlineSize).toBe('400px');
    expect(panel('calendar').style.flexBasis).toBe('200px');
  });

  it('has a named separator for the column width that the arrow keys move within limits', async () => {
    const { el, key } = await render();
    const handle = el.querySelector<HTMLElement>('.bx-dock-width')!;
    expect(handle.getAttribute('role')).toBe('separator');
    expect(handle.getAttribute('aria-label')).toBe('Column width');
    expect(handle.getAttribute('aria-valuenow')).toBe('320');
    await key(handle, 'ArrowLeft');
    expect(handle.getAttribute('aria-valuenow')).toBe('336');
    await key(handle, 'End');
    expect(handle.getAttribute('aria-valuenow')).toBe(handle.getAttribute('aria-valuemax'));
    await key(handle, 'Home');
    expect(handle.getAttribute('aria-valuenow')).toBe('240');
    expect(kept().width).toBe(240);
  });

  it('takes every word from the app', async () => {
    const { act, el, f, key, panel, said, title } = await render();
    await act(() =>
      f.componentInstance.labels.set({
        arrange: 'Disponi {panel}',
        moved: '{panel} in posizione {position} di {count}.',
        width: 'Larghezza della colonna',
      }),
    );
    expect(panel('run').querySelector('.bx-dock-grip')!.getAttribute('aria-label')).toBe(
      'Disponi Run',
    );
    expect(el.querySelector('.bx-dock-width')!.getAttribute('aria-label')).toBe(
      'Larghezza della colonna',
    );
    await key(title('run'), 'ArrowDown');
    expect(said()).toBe('Run in posizione 2 di 3.');
  });
});
