import { Component, signal, viewChild, type TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { VARIANT_THEMES } from '@voidbrain/bricks/themes';
import { BxDock, BxDockPanel, type DockLabels } from './dock';

// F-056-T05 (owner 2026-12-22, for 𖣂 NERV's River page): one column of panels; jsdom has no layout, so what depends on
// sizes (snap, room, the content beside) is in the browser suite.
@Component({
  imports: [BxDock, BxDockPanel],
  template: `
    <button type="button" id="opener" (click)="step.set('S-1')">Open step</button>
    <bx-dock label="Side panels" storageKey="bx-test-dock" [labels]="labels()">
      <ng-template bxDockPanel="run" heading="Run" summary="4 agents" folded>Run body</ng-template>
      <ng-template bxDockPanel="calendar" heading="Calendar" summary="Week" [control]="control()"
        >Week body</ng-template
      >
      <ng-template bxDockPanel="planned" heading="Planned" fill>Planned body</ng-template>
      @if (step(); as id) {
        <ng-template
          bxDockPanel="step"
          heading="Step"
          [summary]="id"
          closable
          (closed)="step.set(null)"
        >
          <button type="button" id="inside" (click)="batch.set('B-1')">Inside</button>
        </ng-template>
      }
      @if (batch()) {
        <ng-template bxDockPanel="batch" heading="Batch" closable (closed)="batch.set(null)" />
      }
    </bx-dock>
    <ng-template #view><button type="button" id="view">Week view</button></ng-template>
  `,
})
class Host {
  readonly dock = viewChild.required(BxDock);
  readonly view = viewChild.required<TemplateRef<unknown>>('view');
  readonly control = signal<TemplateRef<unknown> | null>(null);
  readonly step = signal<string | null>(null);
  readonly batch = signal<string | null>(null);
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
    expect(panel('calendar').querySelector('[data-dock-action="close"]')).toBeNull();
  });

  // F-056-T08: each panel shows two buttons beside its close button; they do what the title and the menu do.
  describe('minimise and detach buttons', () => {
    const button = (p: HTMLElement, action: string) =>
      p.querySelector<HTMLButtonElement>(`[data-dock-action="${action}"] button`)!;

    it('every panel has a fold and a detach button, named by its heading; the close button stays where it was', async () => {
      const { act, el, f, panel } = await render();
      expect(button(panel('run'), 'minimise').getAttribute('aria-label')).toBe('Unfold Run');
      expect(button(panel('calendar'), 'minimise').getAttribute('aria-label')).toBe(
        'Fold Calendar',
      );
      expect(button(panel('calendar'), 'detach').getAttribute('aria-label')).toBe(
        'Float Calendar over the page',
      );
      expect(panel('calendar').querySelector('[data-dock-action="close"]')).toBeNull();
      await act(() => el.querySelector<HTMLElement>('#opener')!.click());
      expect(f.componentInstance.step()).toBe('S-1');
      expect(button(panel('step'), 'close')).not.toBeNull();
    });

    it('the fold button folds and unfolds like the title, is kept, and keeps the focus', async () => {
      const { act, body, panel, title } = await render();
      const fold = button(panel('calendar'), 'minimise');
      fold.focus();
      await act(() => fold.click());
      expect(title('calendar').getAttribute('aria-expanded')).toBe('false');
      expect(body('calendar').hidden).toBe(true);
      expect(kept().folded).toEqual({ calendar: true });
      expect(button(panel('calendar'), 'minimise').getAttribute('aria-label')).toBe(
        'Unfold Calendar',
      );
      expect(document.activeElement).toBe(button(panel('calendar'), 'minimise'));
      await act(() => button(panel('calendar'), 'minimise').click());
      expect(body('calendar').hidden).toBe(false);
    });

    it('the detach button floats the panel and then puts it back, as the menu does, with the focus on it', async () => {
      const { act, names, panel, said } = await render();
      await act(() => button(panel('planned'), 'detach').click());
      expect(panel('planned').classList).toContain('bx-dock-floating');
      expect(Object.keys(kept().floats)).toEqual(['planned']);
      expect(said()).toBe('Planned floats over the page.');
      const back = button(panel('planned'), 'attach');
      expect(back.getAttribute('aria-label')).toBe('Put Planned back in the column');
      expect(document.activeElement).toBe(back);
      await act(() => back.click());
      expect(panel('planned').classList).not.toContain('bx-dock-floating');
      expect(kept().floats).toEqual({});
      expect(names()).toEqual(['run', 'calendar', 'planned']);
    });

    it('the labels a page gives name the buttons', async () => {
      const { act, f, panel } = await render();
      await act(() =>
        f.componentInstance.labels.set({
          fold: 'Riduci {panel}',
          unfold: 'Apri {panel}',
          detach: 'Stacca {panel}',
          attach: 'Riattacca {panel}',
        }),
      );
      expect(button(panel('calendar'), 'minimise').getAttribute('aria-label')).toBe(
        'Riduci Calendar',
      );
      expect(button(panel('run'), 'minimise').getAttribute('aria-label')).toBe('Apri Run');
      expect(button(panel('run'), 'detach').getAttribute('aria-label')).toBe('Stacca Run');
    });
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
    await act(() =>
      panel('step').querySelector<HTMLElement>('[data-dock-action="close"] button')!.click(),
    );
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

  it('show() unfolds a panel, brings it to the front and focuses it; closing it goes back to who asked', async () => {
    const { act, body, el, f, panel, title } = await render();
    const opener = el.querySelector<HTMLElement>('#opener')!;
    await act(() => opener.click());
    await act(() => title('step').click());
    expect(body('step').hidden).toBe(true);
    opener.focus();
    await act(() => {
      f.componentInstance.step.set('S-2');
      f.componentInstance.dock().show('step');
    });
    expect(body('step').hidden).toBe(false);
    expect(title('step').textContent).toContain('S-2');
    expect(panel('step').classList).toContain('bx-dock-front');
    expect(document.activeElement).toBe(title('step'));
    await act(() =>
      panel('step').querySelector<HTMLElement>('[data-dock-action="close"] button')!.click(),
    );
    expect(document.activeElement).toBe(opener);
    // Closed: the app adds it in the same click, and it opens by itself.
    await act(() => {
      f.componentInstance.step.set('S-3');
      f.componentInstance.dock().show('step');
    });
    expect(document.activeElement).toBe(title('step'));
  });

  it('closing a panel opened from inside another one gives the focus back there, never to the page body', async () => {
    const { act, el, f, key, title } = await render();
    await act(() => el.querySelector<HTMLElement>('#opener')!.click());
    const inside = el.querySelector<HTMLElement>('#inside')!;
    inside.focus();
    await act(() => inside.click());
    expect(document.activeElement).toBe(title('batch'));
    await key(title('batch'), 'Escape');
    expect(document.activeElement).toBe(inside);
    // The opener has gone meanwhile: the first panel gets it.
    await act(() => inside.click());
    await act(() => f.componentInstance.step.set(null));
    await key(title('batch'), 'Escape');
    expect(document.activeElement).toBe(title('run'));
  });

  it('a reset from the menu keeps the focus on the grip', async () => {
    const { menu, panel, names } = await render();
    await menu('planned', 'Move up');
    await menu('planned', 'Move up');
    await menu('planned', 'Reset all panels');
    expect(names()).toEqual(['run', 'calendar', 'planned']);
    expect(document.activeElement).toBe(panel('planned').querySelector('.bx-dock-grip'));
  });

  it('an open panel can carry a small control in its bar in place of the summary; it does not fold the panel', async () => {
    const { act, body, el, f, title } = await render();
    await act(() => f.componentInstance.control.set(f.componentInstance.view()));
    const control = el.querySelector<HTMLElement>('.bx-dock-bar #view')!;
    expect(title('calendar').contains(control)).toBe(false);
    expect(title('calendar').textContent!.trim()).toBe('Calendar');
    await act(() => control.click());
    expect(body('calendar').hidden).toBe(false);
    await act(() => title('calendar').click());
    expect(el.querySelector('.bx-dock-bar #view')).toBeNull();
    expect(title('calendar').textContent).toContain('Week');
  });

  it('a hover on the bar gives the whole heading and summary, which a narrow column cuts', async () => {
    const { title } = await render();
    expect(title('run').title).toBe('Run · 4 agents');
    expect(title('planned').title).toBe('Planned');
  });

  // F-056-T09 (owner 2026-12-30, NERV's River): the dashed drop place covered the panel being dragged back.
  it.each(VARIANT_THEMES)(
    'the dragged panel lies over the drop place, which lies over other floating panels (%s)',
    async (theme) => {
      document.documentElement.setAttribute('data-bx-theme', theme);
      try {
        const { act, el, panel } = await render();
        const z = (node: Element) => Number(getComputedStyle(node).zIndex);
        const bar = panel('planned').querySelector<HTMLElement>('.bx-dock-bar')!;
        const pointer = (type: string, x: number, y: number) =>
          act(() => {
            const e = new MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true });
            Object.defineProperty(e, 'pointerId', { value: 1 });
            bar.dispatchEvent(e);
          });
        await pointer('pointerdown', 0, 0);
        await pointer('pointermove', 20, 20);
        const drop = el.querySelector('.bx-dock-drop')!;
        expect(drop).not.toBeNull();
        expect(z(panel('planned'))).toBeGreaterThan(z(drop));
        // Other floating panels (15, the front one 16) stay under the drop place, as before.
        expect(z(drop)).toBeGreaterThan(16);
      } finally {
        document.documentElement.removeAttribute('data-bx-theme');
      }
    },
  );

  it('the arrow-key hints describe the titles and are not read on their own', async () => {
    const { title } = await render();
    const hint = document.getElementById(title('run').getAttribute('aria-describedby')!)!;
    expect(hint.textContent).toContain('arrow keys');
    expect(hint.hidden).toBe(true);
  });
});
