import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxMenu, type MenuItem } from './menu';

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
