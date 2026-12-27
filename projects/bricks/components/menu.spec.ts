import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxMenu, type MenuEntry, type MenuItem } from './menu';

@Component({
  imports: [BxMenu],
  template: `
    <button #opener type="button" class="opener" (click)="open.set(true)">Actions</button>
    <bx-menu label="Step actions" [items]="items" [anchor]="opener" [(open)]="open" (chosen)="chosen.set($event)" />
    <p class="outside">Outside</p>
  `,
})
class Host {
  readonly open = signal(false);
  readonly chosen = signal('');
  readonly items: MenuItem[] = [
    { label: 'Open', value: 'open' },
    { label: 'Archive', value: 'archive', disabled: true },
    { label: 'Rename', value: 'rename' },
    { label: 'Delete', value: 'delete' },
  ];
}

async function opened() {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  const el: HTMLElement = f.nativeElement;
  document.body.append(el);
  const opener = el.querySelector<HTMLButtonElement>('.opener')!;
  opener.focus();
  opener.click();
  f.detectChanges();
  await f.whenStable();
  const items = [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')];
  const key = async (k: string, target: HTMLElement = document.activeElement as HTMLElement) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    f.detectChanges();
    await f.whenStable();
  };
  return { f, el, opener, items, key };
}

describe('BxMenu (F-030-T01)', () => {
  it('renders nothing closed; open, a named role=menu of menuitems with the first one focused', async () => {
    const { el, items } = await opened();
    const menu = el.querySelector('[role="menu"]')!;
    expect(menu.getAttribute('aria-label')).toBe('Step actions');
    expect(items.map((i) => i.textContent!.trim())).toEqual([
      'Open',
      'Archive',
      'Rename',
      'Delete',
    ]);
    expect(items[1].getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(items[0]);
    el.remove();
  });

  it('ArrowDown and ArrowUp skip disabled items and wrap; Home and End jump', async () => {
    const { el, items, key } = await opened();
    await key('ArrowDown');
    expect(document.activeElement).toBe(items[2]);
    await key('ArrowDown');
    expect(document.activeElement).toBe(items[3]);
    await key('ArrowDown');
    expect(document.activeElement).toBe(items[0]);
    await key('ArrowUp');
    expect(document.activeElement).toBe(items[3]);
    await key('Home');
    expect(document.activeElement).toBe(items[0]);
    await key('End');
    expect(document.activeElement).toBe(items[3]);
    el.remove();
  });

  it('Enter and Space choose, close and return focus to the opener; a disabled item chooses nothing', async () => {
    const first = await opened();
    await first.key('ArrowDown');
    await first.key('Enter');
    expect(first.f.componentInstance.chosen()).toBe('rename');
    expect(first.el.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(first.opener);
    first.el.remove();

    const second = await opened();
    await second.key(' ');
    expect(second.f.componentInstance.chosen()).toBe('open');
    second.el.remove();

    const third = await opened();
    third.items[1].click();
    third.f.detectChanges();
    expect(third.f.componentInstance.chosen()).toBe('');
    expect(third.el.querySelector('[role="menu"]')).not.toBeNull();
    third.el.remove();
  });

  it('Escape, Tab and an outside click close it and return focus to the opener', async () => {
    for (const close of ['Escape', 'Tab', 'outside']) {
      const { f, el, opener, key } = await opened();
      if (close === 'outside') {
        el.querySelector('.outside')!.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true }),
        );
        f.detectChanges();
        await f.whenStable();
      } else await key(close);
      expect(el.querySelector('[role="menu"]'), close).toBeNull();
      expect(f.componentInstance.open(), close).toBe(false);
      expect(document.activeElement, close).toBe(opener);
      expect(f.componentInstance.chosen()).toBe('');
      el.remove();
    }
  });
});

@Component({
  imports: [BxMenu],
  template: `
    <button type="button" class="opener" (click)="open.set(true)">Suggest</button>
    <bx-menu label="Runner" [items]="items()" [point]="{ x: 20, y: 500 }" [(open)]="open" />
  `,
})
class GrowingHost {
  readonly open = signal(false);
  readonly items = signal<MenuItem[]>([
    { label: 'Local', value: 'local' },
    { label: 'Cloud', value: 'cloud' },
  ]);
}

describe('BxMenu items change while open (B-063-T01)', () => {
  it('re-places an open menu inside the viewport when its items change and keeps focus', async () => {
    const f = TestBed.createComponent(GrowingHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    document.body.append(el);
    // Each item is 100 px tall; the viewport's height is the test window's.
    const rect = function (this: HTMLElement) {
      const rows = this.querySelectorAll('[role="menuitem"]').length;
      return new DOMRect(0, 0, 160, rows * 100);
    };
    const opener = el.querySelector<HTMLButtonElement>('.opener')!;
    opener.focus();
    const original = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      return this.getAttribute('role') === 'menu' ? rect.call(this) : original.call(this);
    };
    try {
      opener.click();
      f.detectChanges();
      await f.whenStable();
      const open = () => el.querySelector<HTMLElement>('[role="menu"]')!;
      const limit = window.innerHeight - 8;
      expect(parseFloat(open().style.top)).toBe(Math.min(500, limit - 200));
      const second = el.querySelectorAll<HTMLElement>('[role="menuitem"]')[1]!;
      second.focus();

      f.componentInstance.items.set([
        { label: 'Local', value: 'local' },
        { label: 'Cloud', value: 'cloud' },
        { label: 'Night', value: 'night' },
        { label: 'Laptop', value: 'laptop' },
        { label: 'Server', value: 'server' },
      ]);
      f.detectChanges();
      await f.whenStable();
      f.detectChanges();

      expect(parseFloat(open().style.top) + 500).toBeLessThanOrEqual(limit);
      expect(document.activeElement?.textContent?.trim()).toBe('Cloud');
    } finally {
      HTMLElement.prototype.getBoundingClientRect = original;
      el.remove();
    }
  });
});

@Component({
  imports: [BxMenu],
  template: `
    @if (shown()) {
      <bx-menu [items]="items()" [anchor]="own() ? mine : plain ? card : opener" [(open)]="open" />
    }
    <button #opener type="button" class="opener">Actions</button>
    <button #mine type="button" class="mine" aria-expanded="true">Own state</button>
    <article #card tabindex="0">A card</article>
  `,
})
class AnchorHost {
  readonly shown = signal(true);
  readonly own = signal(false);
  plain = false;
  readonly open = signal(true);
  readonly items = signal<MenuItem[]>([{ label: 'Move', value: 'move', disabled: true }]);
}

describe('BxMenu on its anchor (B-097-T01)', () => {
  const mount = async (set: (h: AnchorHost) => void = () => {}) => {
    const f = TestBed.createComponent(AnchorHost);
    set(f.componentInstance);
    document.body.append(f.nativeElement);
    const settle = async () => {
      f.detectChanges();
      await f.whenStable();
    };
    await settle();
    return { f, el: f.nativeElement as HTMLElement, settle };
  };

  it('takes its open state away from the button with it', async () => {
    const { f, el, settle } = await mount();
    const opener = el.querySelector('.opener')!;
    expect(opener.getAttribute('aria-expanded')).toBe('true');
    expect(opener.getAttribute('aria-haspopup')).toBe('menu');
    f.componentInstance.shown.set(false);
    await settle();
    expect(opener.hasAttribute('aria-expanded')).toBe(false);
    expect(opener.hasAttribute('aria-haspopup')).toBe(false);
    el.remove();
  });

  it('leaves a button that says its own state, and an anchor that is no button, as they are', async () => {
    const own = await mount((h) => h.own.set(true));
    own.f.componentInstance.open.set(false);
    await own.settle();
    expect(own.el.querySelector('.mine')!.getAttribute('aria-expanded')).toBe('true');
    own.el.remove();
    const card = await mount((h) => (h.plain = true));
    expect(card.el.querySelector('article')!.hasAttribute('aria-expanded')).toBe(false);
    card.el.remove();
  });

  it('moves the focus from the menu to its first item that becomes enabled', async () => {
    const { f, el, settle } = await mount();
    expect(document.activeElement).toBe(el.querySelector('[role="menu"]'));
    f.componentInstance.items.set([{ label: 'Move', value: 'move' }]);
    await settle();
    expect(document.activeElement).toBe(el.querySelector('[role="menuitem"]'));
    el.remove();
  });
});

@Component({
  imports: [BxMenu],
  template: `
    <button #step type="button" class="step" aria-haspopup="dialog">Step</button>
    <button #next type="button" class="next" aria-haspopup="dialog">Next step</button>
    <article #card>
      <button type="button" class="one">Open</button>
      <button type="button" class="two" (click)="more.set(true)">More</button>
    </article>
    <button #both type="button" class="both">Both</button>
    <bx-menu [items]="items" [anchor]="onNext() ? next : step" [(open)]="open" />
    <bx-menu [items]="items" [anchor]="card" [(open)]="more" />
    <bx-menu [items]="items" [anchor]="both" [(open)]="first" />
    <bx-menu [items]="items" [anchor]="both" [(open)]="second" />
  `,
})
class SharedHost {
  readonly onNext = signal(false);
  readonly open = signal(false);
  readonly more = signal(false);
  readonly first = signal(false);
  readonly second = signal(false);
  readonly items: MenuItem[] = [{ label: 'Move', value: 'move' }];
}

describe('BxMenu on buttons with another use (B-097-T01)', () => {
  const mount = async () => {
    const f = TestBed.createComponent(SharedHost);
    document.body.append(f.nativeElement);
    const settle = async () => {
      f.detectChanges();
      await f.whenStable();
    };
    await settle();
    const said = (name: string) => {
      const b = (f.nativeElement as HTMLElement).querySelector(name)!;
      return [b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded')];
    };
    return { h: f.componentInstance, el: f.nativeElement as HTMLElement, settle, said };
  };

  it('leaves a button that opens a dialog as it is, also when the menu moves to another', async () => {
    const { h, el, settle, said } = await mount();
    for (const [open, onNext] of [
      [true, false],
      [true, true],
      [false, true],
    ] as const) {
      h.open.set(open);
      h.onNext.set(onNext);
      await settle();
      expect(said('.step')).toEqual(['dialog', null]);
      expect(said('.next')).toEqual(['dialog', null]);
    }
    el.remove();
  });

  it('marks the button of a card that opened it, not the first one', async () => {
    const { h, el, settle, said } = await mount();
    const two = el.querySelector<HTMLButtonElement>('.two')!;
    two.focus();
    two.click();
    await settle();
    expect(said('.two')).toEqual(['menu', 'true']);
    expect(said('.one')).toEqual([null, null]);
    h.more.set(false);
    await settle();
    expect(said('.two')).toEqual(['menu', 'false']);
    expect(said('.one')).toEqual([null, null]);
    el.remove();
  });

  it('says open on a button while either of its two menus is', async () => {
    const { h, el, settle, said } = await mount();
    expect(said('.both')).toEqual(['menu', 'false']);
    for (const menu of [h.first, h.second]) {
      menu.set(true);
      await settle();
      expect(said('.both')).toEqual(['menu', 'true']);
      menu.set(false);
      await settle();
      expect(said('.both')).toEqual(['menu', 'false']);
    }
    el.remove();
  });
});

@Component({
  imports: [BxMenu],
  template: `
    <button #opener type="button" class="opener" (click)="open.set(true)">Layer actions</button>
    <bx-menu
      label="Layer actions"
      [items]="items()"
      [anchor]="opener"
      [(open)]="open"
      (chosen)="chosen.set($event)"
    />
  `,
})
class GroupedHost {
  readonly open = signal(false);
  readonly chosen = signal('');
  readonly items = signal<readonly MenuEntry[]>([
    { kind: 'heading', label: 'Arrange' },
    { label: 'Duplicate', value: 'duplicate' },
    { label: 'Lock layer', value: 'lock', disabled: true },
    { label: 'Rename', value: 'rename' },
    { kind: 'separator' },
    { kind: 'heading', label: 'Remove' },
    { label: 'Delete layer', value: 'delete', danger: true },
  ]);
}

async function openGrouped(entries?: readonly MenuEntry[]) {
  const f = TestBed.createComponent(GroupedHost);
  if (entries) f.componentInstance.items.set(entries);
  f.detectChanges();
  const el: HTMLElement = f.nativeElement;
  document.body.append(el);
  const opener = el.querySelector<HTMLButtonElement>('.opener')!;
  opener.focus();
  opener.click();
  f.detectChanges();
  await f.whenStable();
  const key = async (k: string, target: HTMLElement = document.activeElement as HTMLElement) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    f.detectChanges();
    await f.whenStable();
  };
  return { f, el, opener, key };
}

describe('BxMenu headings, separators and danger items (F-094-T07)', () => {
  it('groups items under headings, draws separators, and marks danger items', async () => {
    const { el } = await openGrouped();
    const menu = el.querySelector('[role="menu"]')!;
    const groups = [...menu.querySelectorAll('[role="group"]')];
    expect(groups).toHaveLength(2);

    const firstHeading = menu.querySelector(`#${groups[0]!.getAttribute('aria-labelledby')}`)!;
    expect(firstHeading.getAttribute('role')).toBe('presentation');
    expect(firstHeading.textContent!.trim()).toBe('Arrange');
    expect(
      [...groups[0]!.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent!.trim()),
    ).toEqual(['Duplicate', 'Lock layer', 'Rename']);

    const secondHeading = menu.querySelector(`#${groups[1]!.getAttribute('aria-labelledby')}`)!;
    expect(secondHeading.getAttribute('role')).toBe('presentation');
    expect(secondHeading.textContent!.trim()).toBe('Remove');
    expect(
      [...groups[1]!.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent!.trim()),
    ).toEqual(['Delete layer']);

    const separators = [...menu.querySelectorAll('[role="separator"]')];
    expect(separators).toHaveLength(1);
    expect(separators[0]!.parentElement).toBe(menu);

    const items = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(items[0]!.hasAttribute('data-danger')).toBe(false);
    expect(items[3]!.hasAttribute('data-danger')).toBe(true);
    expect(document.activeElement).toBe(items[0]);
    el.remove();

    const plain = await opened();
    expect(plain.el.querySelectorAll('[role="group"]')).toHaveLength(0);
    expect(plain.el.querySelectorAll('[role="separator"]')).toHaveLength(0);
    expect(plain.el.querySelectorAll('[data-danger]')).toHaveLength(0);
    plain.el.remove();
  });

  it('arrows, Home and End skip headings and separators; Enter and Space choose', async () => {
    const first = await openGrouped();
    const items = [...first.el.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(document.activeElement).toBe(items[0]);
    await first.key('ArrowDown');
    expect(document.activeElement).toBe(items[2]);
    await first.key('ArrowDown');
    expect(document.activeElement).toBe(items[3]);
    await first.key('ArrowDown');
    expect(document.activeElement).toBe(items[0]);
    await first.key('ArrowUp');
    expect(document.activeElement).toBe(items[3]);
    await first.key('Home');
    expect(document.activeElement).toBe(items[0]);
    await first.key('End');
    expect(document.activeElement).toBe(items[3]);
    await first.key('Enter');
    expect(first.f.componentInstance.chosen()).toBe('delete');
    expect(first.el.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(first.opener);
    first.el.remove();

    const second = await openGrouped();
    await second.key('ArrowDown');
    await second.key(' ');
    expect(second.f.componentInstance.chosen()).toBe('rename');
    expect(second.el.querySelector('[role="menu"]')).toBeNull();
    second.el.remove();
  });

  it('clicking a heading or separator chooses nothing and leaves the menu open', async () => {
    const { f, el } = await openGrouped();
    el.querySelector<HTMLElement>('.bx-menu-heading')!.click();
    el.querySelector<HTMLElement>('[role="separator"]')!.click();
    f.detectChanges();
    await f.whenStable();
    expect(f.componentInstance.chosen()).toBe('');
    expect(el.querySelector('[role="menu"]')).not.toBeNull();
    el.remove();
  });

  it('separator ends a group, empty heading makes no group, disabled danger is off', async () => {
    const { f, el } = await openGrouped([
      { kind: 'heading', label: 'Empty' },
      { kind: 'separator' },
      { kind: 'heading', label: 'Edit' },
      { label: 'Duplicate', value: 'duplicate' },
      { kind: 'separator' },
      { label: 'Delete layer', value: 'delete', danger: true, disabled: true },
    ]);
    const menu = el.querySelector('[role="menu"]')!;
    const groups = [...menu.querySelectorAll('[role="group"]')];
    expect(groups).toHaveLength(1);
    expect(
      [...groups[0]!.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent!.trim()),
    ).toEqual(['Duplicate']);

    const headings = [...menu.querySelectorAll('.bx-menu-heading')];
    expect(headings.map((h) => h.textContent!.trim())).toEqual(['Empty', 'Edit']);
    expect(headings[0]!.parentElement).toBe(menu);

    const danger = menu.querySelector<HTMLElement>('[data-danger]')!;
    expect(danger.parentElement).toBe(menu);
    expect(danger.getAttribute('aria-disabled')).toBe('true');
    danger.click();
    f.detectChanges();
    expect(f.componentInstance.chosen()).toBe('');
    expect(el.querySelector('[role="menu"]')).not.toBeNull();
    el.remove();
  });
});

describe('BxMenu colour marks (F-094-T08)', () => {
  it('draws a mark before the words of an item that has one, hidden from screen readers', async () => {
    const { el } = await openGrouped([
      { label: 'Alpha', value: 'alpha', mark: 'rgb(1, 2, 3)' },
      { kind: 'heading', label: 'More' },
      { label: 'Beta', value: 'beta', mark: 'rgb(4, 5, 6)', disabled: true },
      { label: 'Gamma', value: 'gamma' },
    ]);
    const items = [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const marks = items.map((i) => i.querySelector<HTMLElement>('.bx-menu-mark'));
    expect(marks.map((m) => m?.style.getPropertyValue('--bx-menu-mark') ?? null)).toEqual([
      'rgb(1, 2, 3)',
      'rgb(4, 5, 6)',
      null,
    ]);
    expect(marks[0]!.getAttribute('aria-hidden')).toBe('true');
    expect(items.map((i) => i.textContent!.trim())).toEqual(['Alpha', 'Beta', 'Gamma']);
    el.remove();
  });
});
