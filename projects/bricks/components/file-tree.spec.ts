import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BxFileTree, truncateMiddle, type FileTreeDrag, type FileTreeEntry } from './file-tree';
import { BxMenu } from './menu';

@Component({
  imports: [BxFileTree],
  template: `
    <bx-file-tree
      label="Files"
      [entries]="entries()"
      [(expanded)]="expanded"
      [(selected)]="selected"
      (opened)="onOpened($event)"
    />
  `,
})
class Host {
  readonly expanded = signal<readonly string[]>([]);
  readonly selected = signal('');
  readonly opened: string[] = [];
  readonly entries = signal<readonly FileTreeEntry[]>([
    { path: 'src', name: 'src', kind: 'folder' },
    {
      path: 'docs',
      name: 'docs',
      kind: 'folder',
      children: [{ path: 'docs/guide.md', name: 'guide.md', kind: 'file' }],
    },
    { path: 'README.md', name: 'README.md', kind: 'file' },
  ]);
  onOpened(path: string) {
    this.opened.push(path);
    // The host loads a lazy folder's children when it opens.
    this.entries.update((list) =>
      list.map((e) =>
        e.path === path && !e.children
          ? {
              ...e,
              children: [
                {
                  path: 'src/a-very-long-file-name-for-the-middle.ts',
                  name: 'a-very-long-file-name-for-the-middle.ts',
                  kind: 'file' as const,
                },
              ],
            }
          : e,
      ),
    );
  }
}

async function setup() {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  await f.whenStable();
  const el: HTMLElement = f.nativeElement;
  document.body.append(el);
  const items = () => [...el.querySelectorAll<HTMLElement>('[role="treeitem"]')];
  const key = async (k: string) => {
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
    f.detectChanges();
    await f.whenStable();
  };
  return { f, el, items, key };
}

@Component({
  imports: [BxFileTree, BxMenu],
  template: `
    <bx-file-tree
      [entries]="entries"
      [(expanded)]="expanded"
      [(selected)]="selected"
      (menuRequest)="ask($event)"
    />
    <bx-menu [items]="items" [point]="point()" [(open)]="open" />
  `,
})
class MenuHost {
  readonly entries: readonly FileTreeEntry[] = [
    { path: 'docs', name: 'docs', kind: 'folder', children: [] },
    { path: 'README.md', name: 'README.md', kind: 'file' },
  ];
  readonly items = [{ label: 'Rename', value: 'rename' }];
  readonly expanded = signal<readonly string[]>([]);
  readonly selected = signal('');
  readonly open = signal(false);
  readonly point = signal<{ x: number; y: number } | null>(null);
  readonly asked: string[] = [];
  ask(request: { path: string; point: { x: number; y: number } }) {
    this.asked.push(request.path);
    this.point.set(request.point);
    this.open.set(true);
  }
}

const TOUCH = { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: 10, clientY: 10 };

describe('BxFileTree menu (F-006-T29)', () => {
  let f: ComponentFixture<MenuHost>;
  let el: HTMLElement;
  const rows = () => [...el.querySelectorAll<HTMLElement>('[role="treeitem"]')];
  const settle = async () => {
    f.detectChanges();
    await f.whenStable();
  };
  const fire = (target: Element, event: Event) => {
    target.dispatchEvent(event);
    return event.defaultPrevented;
  };

  beforeEach(async () => {
    f = TestBed.createComponent(MenuHost);
    el = f.nativeElement;
    document.body.append(el);
    await settle();
  });
  afterEach(() => {
    vi.useRealTimers();
    el.remove();
  });

  it('a right click asks at the pointer, selects the row and opens nothing; the closed menu gives the focus back to the row', async () => {
    const right = { bubbles: true, cancelable: true, clientX: 40, clientY: 50 };
    expect(fire(rows()[0]!, new MouseEvent('contextmenu', right))).toBe(true);
    await settle();
    const host = f.componentInstance;
    expect(host.asked).toEqual(['docs']);
    expect(host.point()).toEqual({ x: 40, y: 50 });
    expect(host.selected()).toBe('docs');
    expect(host.expanded()).toEqual([]);
    const item = el.querySelector('[role="menuitem"]')!;
    expect(document.activeElement).toBe(item);
    fire(item, new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await settle();
    expect(el.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(rows()[0]);
  });

  it.each([{ key: 'ContextMenu' }, { key: 'F10', shiftKey: true }])(
    'the key $key asks at the focused row',
    async (init) => {
      const row = rows()[1]!;
      row.getBoundingClientRect = () => new DOMRect(12, 100, 200, 28);
      row.focus();
      const key = new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true });
      expect(fire(row, key)).toBe(true);
      const host = f.componentInstance;
      expect(host.asked).toEqual(['README.md']);
      expect(host.point()).toEqual({ x: 12, y: 128 });
      expect(host.selected()).toBe('README.md');
    },
  );

  it('F10 alone asks for nothing', () => {
    rows()[0]!.focus();
    expect(
      fire(
        rows()[0]!,
        new KeyboardEvent('keydown', { key: 'F10', bubbles: true, cancelable: true }),
      ),
    ).toBe(false);
    expect(f.componentInstance.asked).toEqual([]);
  });

  it('a long press asks once, and lifting the finger does not click the row', () => {
    vi.useFakeTimers();
    const row = rows()[0]!;
    const lift = () => {
      fire(row, new PointerEvent('pointerup', TOUCH));
      return fire(row, new Event('touchend', { bubbles: true, cancelable: true }));
    };
    fire(row, new PointerEvent('pointerdown', TOUCH));
    vi.advanceTimersByTime(600);
    const host = f.componentInstance;
    expect(host.asked).toEqual(['docs']);
    expect(host.point()).toEqual({ x: 10, y: 10 });
    expect(document.activeElement).toBe(row);
    // The browser's own contextmenu for the same press.
    expect(fire(row, new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))).toBe(
      true,
    );
    expect(lift()).toBe(true);
    expect(host.asked).toEqual(['docs']);
    // The next tap is a plain one.
    fire(row, new PointerEvent('pointerdown', TOUCH));
    expect(lift()).toBe(false);
  });

  it('asks once when the browser sends its contextmenu before the long press ends', () => {
    vi.useFakeTimers();
    const row = rows()[0]!;
    fire(row, new PointerEvent('pointerdown', TOUCH));
    vi.advanceTimersByTime(400);
    fire(row, new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    vi.advanceTimersByTime(600);
    expect(f.componentInstance.asked).toEqual(['docs']);
    expect(fire(row, new Event('touchend', { bubbles: true, cancelable: true }))).toBe(true);
  });

  it('a short tap, a finger that moves, a cancelled touch and a held mouse ask for nothing', () => {
    vi.useFakeTimers();
    const row = rows()[0]!;
    const press = (init: PointerEventInit, then?: PointerEvent) => {
      fire(row, new PointerEvent('pointerdown', { ...TOUCH, ...init }));
      if (then) fire(row, then);
      vi.advanceTimersByTime(600);
      fire(row, new PointerEvent('pointerup', TOUCH));
    };
    press({}, new PointerEvent('pointerup', TOUCH));
    press({}, new PointerEvent('pointermove', { ...TOUCH, clientY: 30 }));
    press({}, new PointerEvent('pointercancel', TOUCH));
    press({ pointerType: 'mouse' });
    expect(f.componentInstance.asked).toEqual([]);
  });

  it("keeps the browser's own menu when the page does not listen", async () => {
    const plain = await setup();
    const row = plain.items()[2]!;
    row.focus();
    expect(fire(row, new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))).toBe(
      false,
    );
    const key = { key: 'ContextMenu', bubbles: true, cancelable: true };
    expect(fire(row, new KeyboardEvent('keydown', key))).toBe(false);
    vi.useFakeTimers();
    fire(row, new PointerEvent('pointerdown', TOUCH));
    vi.advanceTimersByTime(600);
    expect(fire(row, new Event('touchend', { bubbles: true, cancelable: true }))).toBe(false);
    expect(plain.f.componentInstance.selected()).toBe('');
    plain.el.remove();
  });
});

@Component({
  imports: [BxFileTree],
  template: `<bx-file-tree [entries]="entries" [maxName]="12" [dragData]="data" />`,
})
class DragHost {
  readonly entries: readonly FileTreeEntry[] = [
    { path: 'docs', name: 'docs', kind: 'folder' },
    { path: 'a-very-long-name.md', name: 'a-very-long-name.md', kind: 'file' },
  ];
  readonly data = (e: FileTreeEntry): FileTreeDrag | null =>
    e.kind === 'file' ? { type: 'application/x-app-path', text: `/home/${e.path}` } : null;
}

/** jsdom has no DataTransfer: this one keeps what the row puts in. */
function dragEvent(type: string) {
  const data: Record<string, string> = {};
  const pictures: string[] = [];
  const dataTransfer = {
    effectAllowed: 'uninitialized',
    setData: (kind: string, text: string) => (data[kind] = text),
    setDragImage: (el: Element) => pictures.push(el.textContent.trim()),
  };
  const event = new Event(type, { bubbles: true, cancelable: true });
  return { event: Object.assign(event, { dataTransfer }), data, pictures, dataTransfer };
}

describe('BxFileTree drag (F-006-T33)', () => {
  it('no row can be dragged while the app gives no data', async () => {
    const { items, el } = await setup();
    expect(items().some((r) => r.hasAttribute('draggable'))).toBe(false);
    expect(el.querySelector('.bx-ft-picture')).toBeNull();
    el.remove();
  });

  it("a row the app gives data for carries it, with its name as the picture; the others don't move", async () => {
    const f = TestBed.createComponent(DragHost);
    await f.whenStable();
    const el: HTMLElement = f.nativeElement;
    const [folder, file] = [...el.querySelectorAll<HTMLElement>('[role="treeitem"]')];
    expect(folder!.hasAttribute('draggable')).toBe(false);
    expect(file!.getAttribute('draggable')).toBe('true');

    const start = dragEvent('dragstart');
    file!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
    file!.dispatchEvent(start.event);
    await f.whenStable();
    expect(start.event.defaultPrevented).toBe(false);
    expect(start.data).toEqual({ 'application/x-app-path': '/home/a-very-long-name.md' });
    expect(start.dataTransfer.effectAllowed).toBe('copy');
    expect(start.pictures).toEqual(['a-very…me.md']);
    expect(file!.classList).toContain('bx-ft-dragged');
    expect(file!.getAttribute('aria-selected')).toBe('false');

    file!.dispatchEvent(dragEvent('dragend').event);
    await f.whenStable();
    expect(file!.classList).not.toContain('bx-ft-dragged');
  });

  it('a finger starts no drag; the mouse after it does', async () => {
    const f = TestBed.createComponent(DragHost);
    await f.whenStable();
    const file = f.nativeElement.querySelectorAll('[role="treeitem"]')[1] as HTMLElement;
    file.dispatchEvent(new PointerEvent('pointerdown', TOUCH));
    const touch = dragEvent('dragstart');
    file.dispatchEvent(touch.event);
    await f.whenStable();
    expect(touch.event.defaultPrevented).toBe(true);
    expect(touch.data).toEqual({});
    expect(file.classList).not.toContain('bx-ft-dragged');

    file.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
    const mouse = dragEvent('dragstart');
    file.dispatchEvent(mouse.event);
    expect(mouse.event.defaultPrevented).toBe(false);
  });
});

describe('truncateMiddle (F-006-T10)', () => {
  it('keeps short text and cuts long text in the middle, keeping both ends', () => {
    expect(truncateMiddle('README.md', 20)).toBe('README.md');
    const cut = truncateMiddle('a-very-long-file-name-for-the-middle.ts', 20);
    expect(cut.length).toBe(20);
    expect(cut.startsWith('a-very-')).toBe(true);
    expect(cut.endsWith('middle.ts')).toBe(true);
    expect(cut).toContain('…');
  });
});

describe('BxFileTree (F-006-T10)', () => {
  it('is a named tree of treeitems with levels, one tab stop, folders closed', async () => {
    const { el, items } = await setup();
    expect(el.querySelector('[role="tree"]')!.getAttribute('aria-label')).toBe('Files');
    expect(items().map((i) => i.getAttribute('aria-level'))).toEqual(['1', '1', '1']);
    expect(items()[0].getAttribute('aria-expanded')).toBe('false');
    expect(items()[2].hasAttribute('aria-expanded')).toBe(false);
    expect(items().map((i) => i.tabIndex)).toEqual([0, -1, -1]);
    el.remove();
  });

  it('arrows move, Right opens a lazy folder (the host loads it), Left goes back to the parent and closes it', async () => {
    const { f, el, items, key } = await setup();
    items()[0].focus();
    await key('ArrowRight');
    expect(f.componentInstance.opened).toEqual(['src']);
    expect(f.componentInstance.expanded()).toEqual(['src']);
    expect(items()[0].getAttribute('aria-expanded')).toBe('true');
    expect(items()).toHaveLength(4);
    await key('ArrowRight');
    expect(document.activeElement).toBe(items()[1]);
    expect(items()[1].getAttribute('aria-level')).toBe('2');
    await key('ArrowLeft');
    expect(document.activeElement).toBe(items()[0]);
    await key('ArrowLeft');
    expect(f.componentInstance.expanded()).toEqual([]);
    expect(items()).toHaveLength(3);
    await key('ArrowDown');
    expect(document.activeElement).toBe(items()[1]);
    await key('End');
    expect(document.activeElement).toBe(items()[2]);
    await key('Home');
    expect(document.activeElement).toBe(items()[0]);
    el.remove();
  });

  it('Enter selects a file; clicking a folder toggles it; a long name shows cut in the middle with its full name for screen readers', async () => {
    const { f, el, items, key } = await setup();
    items()[2].focus();
    await key('Enter');
    expect(f.componentInstance.selected()).toBe('README.md');
    expect(items()[2].getAttribute('aria-selected')).toBe('true');
    expect(items()[0].getAttribute('aria-selected')).toBe('false');
    items()[0].click();
    f.detectChanges();
    await f.whenStable();
    const long = items()[1];
    expect(long.getAttribute('title')).toBe('src/a-very-long-file-name-for-the-middle.ts');
    expect(long.querySelector('[aria-hidden="true"].bx-ft-name')!.textContent!.trim()).toContain(
      '…',
    );
    expect(long.querySelector('.bx-sr-only')!.textContent!.trim()).toBe(
      'a-very-long-file-name-for-the-middle.ts',
    );
    el.remove();
  });
});
