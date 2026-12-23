import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxTabPanel, BxTabs, type TabItem } from './tabs';

const TABS: readonly TabItem[] = [
  { id: 'status', label: 'Status' },
  { id: 'queue', label: 'Queue' },
  { id: 'log', label: 'Log', disabled: true },
];

@Component({
  imports: [BxTabs, BxTabPanel],
  template: `
    <bx-tabs
      label="Relay views"
      [tabs]="tabs()"
      [selected]="selected()"
      (selectedChange)="onSelect($event)"
    >
      <ng-template bxTabPanel="status"><p>Status panel</p></ng-template>
      <ng-template bxTabPanel="queue"><p>Queue panel</p></ng-template>
      <ng-template bxTabPanel="log"><p>Log panel</p></ng-template>
    </bx-tabs>
  `,
})
class Host {
  readonly tabs = signal<readonly TabItem[]>(TABS);
  readonly selected = signal('status');
  readonly emitted = signal<string | null>(null);
  onSelect(id: string): void {
    this.emitted.set(id);
    this.selected.set(id);
  }
}

@Component({
  imports: [BxTabs],
  template: `<bx-tabs label="Many" [tabs]="tabs()" [(selected)]="selected" [oneLine]="true" />`,
})
class OneLineHost {
  readonly tabs = signal<readonly TabItem[]>([
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ]);
  readonly selected = signal('a');
}

@Component({
  imports: [BxTabs, BxTabPanel],
  template: `
    <bx-tabs label="First" [tabs]="tabs" selected="a">
      <ng-template bxTabPanel="a"><p>A</p></ng-template>
    </bx-tabs>
    <bx-tabs label="Second" [tabs]="tabs" selected="a">
      <ng-template bxTabPanel="a"><p>A</p></ng-template>
    </bx-tabs>
  `,
})
class PairHost {
  readonly tabs: readonly TabItem[] = [{ id: 'a', label: 'Alpha' }];
}

@Component({
  imports: [BxTabs, BxTabPanel],
  template: `
    <bx-tabs label="Queues" [tabs]="tabs" selected="Queue 1">
      <ng-template bxTabPanel="Queue 1"><p>One</p></ng-template>
      <ng-template bxTabPanel="Queue 2"><p>Two</p></ng-template>
    </bx-tabs>
  `,
})
class SpacedHost {
  readonly tabs: readonly TabItem[] = [
    { id: 'Queue 1', label: 'Queue 1' },
    { id: 'Queue 2', label: 'Queue 2' },
  ];
}

// F-003-T10 (for NERV:F-178-T03): the tablist alone on a title line; the host draws the views and names their ids.
@Component({
  imports: [BxTabs],
  template: `
    <h2>Workshop</h2>
    <bx-tabs
      #views
      label="Workshop views"
      [tabs]="tabs"
      [tablistOnly]="true"
      [selected]="selected()"
      (selectedChange)="selected.set($event)"
    />
    @for (tab of tabs; track tab.id) {
      <section
        role="tabpanel"
        [id]="tab.controls"
        [attr.aria-labelledby]="views.tabId(tab.id)"
        [hidden]="tab.id !== selected()"
      >
        {{ tab.label }} view
      </section>
    }
  `,
})
class TablistOnlyHost {
  readonly tabs: readonly TabItem[] = [
    { id: 'river', label: 'River', controls: 'view-river', testId: 'workshop-tab-river' },
    { id: 'board', label: 'Board', controls: 'view-board', testId: 'workshop-tab-board' },
    { id: 'list', label: 'List', controls: 'view-list', testId: 'workshop-tab-list' },
  ];
  readonly selected = signal('river');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const tab = (id: string) =>
    el.querySelector<HTMLButtonElement>(`[role="tab"][id$="-tab-${id}"]`)!;
  const panel = (id: string) =>
    el.querySelector<HTMLElement>(`[role="tabpanel"][id$="-panel-${id}"]`)!;
  const key = (target: HTMLElement, k: string) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };
  return { fixture, el, tab, panel, key };
}

describe('BxTabs (F-003-T02)', () => {
  it('renders the ARIA tabs pattern: tablist, tabs and panels labelled by their tab', () => {
    const { el, tab, panel } = setup();
    const tablist = el.querySelector('[role="tablist"]')!;
    expect(tablist.getAttribute('aria-label')).toBe('Relay views');
    expect(el.querySelectorAll('[role="tab"]')).toHaveLength(3);
    expect(tab('status').getAttribute('aria-selected')).toBe('true');
    expect(tab('status').tabIndex).toBe(0);
    expect(tab('queue').getAttribute('aria-selected')).toBe('false');
    expect(tab('queue').tabIndex).toBe(-1);
    expect(tab('log').disabled).toBe(true);
    expect(tab('status').textContent).toContain('Status');
    expect(el.querySelectorAll('[role="tabpanel"]')).toHaveLength(3);
    expect(panel('status').hidden).toBe(false);
    expect(panel('queue').hidden).toBe(true);
    expect(panel('log').hidden).toBe(true);
    expect(panel('status').tabIndex).toBe(0);
    expect(panel('status').getAttribute('aria-labelledby')).toBe(tab('status').id);
    expect(tab('status').getAttribute('aria-controls')).toBe(panel('status').id);
    expect(panel('status').textContent).toContain('Status panel');
    expect(panel('queue').textContent).toContain('Queue panel');
  });

  it('a click selects the tab, emits selectedChange and switches the panel', () => {
    const { fixture, el, tab, panel } = setup();
    tab('queue').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBe('queue');
    expect(tab('queue').getAttribute('aria-selected')).toBe('true');
    expect(tab('queue').tabIndex).toBe(0);
    expect(tab('status').tabIndex).toBe(-1);
    expect(panel('queue').hidden).toBe(false);
    expect(panel('status').hidden).toBe(true);
    expect(el.querySelector('.bx-tabs-tablist')!.getAttribute('aria-label')).toBe('Relay views');
  });

  it('clicking the selected tab or a disabled one emits nothing', () => {
    const { fixture, tab } = setup();
    tab('status').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBeNull();
    tab('log').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBeNull();
    expect(tab('status').getAttribute('aria-selected')).toBe('true');
  });

  it('ArrowRight and ArrowLeft move focus and select, skipping disabled tabs and wrapping', () => {
    const { fixture, tab, panel, key } = setup();
    tab('status').focus();
    key(tab('status'), 'ArrowRight');
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBe('queue');
    expect(document.activeElement).toBe(tab('queue'));
    expect(tab('queue').getAttribute('aria-selected')).toBe('true');
    expect(panel('queue').hidden).toBe(false);

    key(tab('queue'), 'ArrowRight');
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBe('status');
    expect(document.activeElement).toBe(tab('status'));

    key(tab('status'), 'ArrowLeft');
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBe('queue');
    expect(document.activeElement).toBe(tab('queue'));
  });

  it('Home and End select the first and last enabled tab', () => {
    const { fixture, tab, key } = setup();
    tab('status').focus();
    key(tab('status'), 'End');
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBe('queue');
    expect(document.activeElement).toBe(tab('queue'));
    key(tab('queue'), 'Home');
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBe('status');
    expect(document.activeElement).toBe(tab('status'));
  });

  it('another key is left to the browser', () => {
    const { fixture, tab, key } = setup();
    const event = key(tab('status'), 'ArrowDown');
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.emitted()).toBeNull();
  });

  it('an arrow with every tab disabled does nothing', () => {
    const { fixture, tab, key } = setup();
    fixture.componentInstance.tabs.set(TABS.map((t) => ({ ...t, disabled: true })));
    fixture.detectChanges();
    const event = key(tab('status'), 'ArrowRight');
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.emitted()).toBeNull();
  });

  it('takes a new selected id from the consumer', () => {
    const { fixture, tab, panel } = setup();
    fixture.componentInstance.selected.set('queue');
    fixture.detectChanges();
    expect(tab('queue').getAttribute('aria-selected')).toBe('true');
    expect(panel('queue').hidden).toBe(false);
    expect(fixture.componentInstance.emitted()).toBeNull();
  });

  it('a tab without a panel template renders an empty panel', () => {
    const { fixture, panel } = setup();
    fixture.componentInstance.tabs.set([{ id: 'bare', label: 'Bare' }]);
    fixture.componentInstance.selected.set('bare');
    fixture.detectChanges();
    expect(panel('bare').textContent?.trim()).toBe('');
    expect(panel('bare').hidden).toBe(false);
  });

  it('two instances generate distinct tab and panel ids', () => {
    const fixture = TestBed.createComponent(PairHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const ids = Array.from(el.querySelectorAll('[role="tab"]')).map((node) => node.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    const panels = Array.from(el.querySelectorAll('[role="tabpanel"]')).map((node) => node.id);
    expect(new Set(panels).size).toBe(2);
  });

  // B-014: a tab id with a space (a queue named "Queue 1") must still give valid, matching ids: aria-controls and
  // aria-labelledby are lists split on spaces, so each must name exactly the one element it points to.
  it('keeps tab and panel ids valid whatever a tab id holds', () => {
    const fixture = TestBed.createComponent(SpacedHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    document.body.appendChild(el);
    const tabs = [...el.querySelectorAll<HTMLElement>('[role="tab"]')];
    expect(tabs.length).toBe(2);
    for (const tab of tabs) {
      expect(tab.id).not.toMatch(/\s/);
      const panel = document.getElementById(tab.getAttribute('aria-controls')!);
      expect(panel?.getAttribute('role')).toBe('tabpanel');
      expect(document.getElementById(panel!.getAttribute('aria-labelledby')!)).toBe(tab);
    }
    expect(new Set(tabs.map((t) => t.id)).size).toBe(2);
    el.remove();
  });
  it("draws a tab's icon before its label, and its note in the tooltip (F-033-T44)", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.tabs.set([
      { id: 'status', label: 'Status', icon: 'warning', note: 'stuck since 12:54' },
      { id: 'queue', label: 'Queue' },
    ]);
    fixture.detectChanges();
    const tabs = [...(fixture.nativeElement as HTMLElement).querySelectorAll('[role="tab"]')];
    expect(tabs.map((t) => t.querySelectorAll('bx-icon svg[aria-hidden]').length)).toEqual([1, 0]);
    expect(tabs[0]!.firstElementChild?.tagName).toBe('BX-ICON');
    expect(tabs.map((t) => t.getAttribute('title'))).toEqual(['Status stuck since 12:54', null]);
  });

  describe('tablist only (F-003-T10)', () => {
    function only() {
      const fixture = TestBed.createComponent(TablistOnlyHost);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;
      document.body.appendChild(el);
      const tab = (testId: string) =>
        el.querySelector<HTMLButtonElement>(`[data-testid="${testId}"]`)!;
      return { fixture, el, tab };
    }

    it('draws the named tablist and no panel of its own', () => {
      const { el } = only();
      const bx = el.querySelector('bx-tabs')!;
      expect(bx.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe(
        'Workshop views',
      );
      expect(bx.querySelectorAll('[role="tab"]')).toHaveLength(3);
      expect(bx.querySelectorAll('[role="tabpanel"]')).toHaveLength(0);
      el.remove();
    });

    it('gives each tab its host test id and points aria-controls at the host panel', () => {
      const { el, tab } = only();
      const river = tab('workshop-tab-river');
      expect(river.getAttribute('role')).toBe('tab');
      expect(river.getAttribute('aria-controls')).toBe('view-river');
      const panel = document.getElementById(river.getAttribute('aria-controls')!)!;
      expect(panel.getAttribute('aria-labelledby')).toBe(river.id);
      expect(tab('workshop-tab-board').getAttribute('aria-controls')).toBe('view-board');
      el.remove();
    });

    it('keeps the roving tabindex, arrows, Home and End, and emits the selection', () => {
      const { fixture, el, tab } = only();
      const river = tab('workshop-tab-river');
      expect(river.getAttribute('aria-selected')).toBe('true');
      expect(river.tabIndex).toBe(0);
      expect(tab('workshop-tab-board').tabIndex).toBe(-1);
      river.focus();
      river.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      fixture.detectChanges();
      expect(fixture.componentInstance.selected()).toBe('board');
      expect(document.activeElement).toBe(tab('workshop-tab-board'));
      expect(tab('workshop-tab-board').tabIndex).toBe(0);
      tab('workshop-tab-board').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      );
      fixture.detectChanges();
      expect(fixture.componentInstance.selected()).toBe('list');
      tab('workshop-tab-list').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
      );
      fixture.detectChanges();
      expect(fixture.componentInstance.selected()).toBe('river');
      tab('workshop-tab-list').click();
      fixture.detectChanges();
      expect(fixture.componentInstance.selected()).toBe('list');
      expect(el.querySelector('#view-list')?.hasAttribute('hidden')).toBe(false);
      expect(el.querySelector('#view-river')?.hasAttribute('hidden')).toBe(true);
      el.remove();
    });

    it('leaves aria-controls out for a tab with no host panel id', () => {
      const fixture = TestBed.createComponent(TablistOnlyHost);
      Object.assign(fixture.componentInstance, { tabs: [{ id: 'bare', label: 'Bare' }] });
      fixture.componentInstance.selected.set('bare');
      fixture.detectChanges();
      const tab = (fixture.nativeElement as HTMLElement).querySelector('[role="tab"]')!;
      expect(tab.hasAttribute('aria-controls')).toBe(false);
      expect(tab.hasAttribute('data-testid')).toBe(false);
    });
  });

  it('the default form keeps its own panels and no test id', () => {
    const { tab } = setup();
    expect(tab('status').getAttribute('aria-controls')).toMatch(/-panel-status$/);
    expect(tab('status').hasAttribute('data-testid')).toBe(false);
  });
});

describe('bx-tabs on one line (F-095-T05)', () => {
  it('scrolls to the selected tab when the selection or the tabs change, not when a label does', () => {
    const f = TestBed.createComponent(OneLineHost);
    document.body.appendChild(f.nativeElement);
    const el: HTMLElement = f.nativeElement;
    const rect = (left: number, right: number) => ({ left, right }) as DOMRect;
    f.detectChanges();
    const line = el.querySelector<HTMLElement>('[role="tablist"]')!;
    line.getBoundingClientRect = () => rect(0, 100);
    const tab = (i: number) => el.querySelectorAll<HTMLElement>('[role="tab"]')[i]!;
    tab(1).getBoundingClientRect = () => rect(150 - line.scrollLeft, 200 - line.scrollLeft);
    f.componentInstance.selected.set('b');
    f.detectChanges();
    expect(line.scrollLeft).toBe(100);
    // The reader scrolls back; a new label leaves the line where it is.
    line.scrollLeft = 0;
    f.componentInstance.tabs.update((all) => all.map((t) => ({ ...t, label: `${t.label} 2` })));
    f.detectChanges();
    expect(line.scrollLeft).toBe(0);
    f.componentInstance.tabs.update((all) => [...all, { id: 'c', label: 'C' }]);
    f.detectChanges();
    expect(line.scrollLeft).toBe(100);
    f.nativeElement.remove();
  });
});
