import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxFileTree, truncateMiddle, type FileTreeEntry } from './file-tree';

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
