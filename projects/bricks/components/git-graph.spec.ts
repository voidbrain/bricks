import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import {
  BxGitGraph,
  type GitCommit,
  type GitGraphLabels,
  type GitGraphMenuRequest,
  layoutGitGraph,
} from './git-graph';

const c = (hash: string, parents: string[], extra: Partial<GitCommit> = {}): GitCommit => ({
  hash,
  parents,
  subject: `Commit ${hash}`,
  author: 'Robin Vale',
  date: '2026-12-01',
  ...extra,
});

// Newest first: a feature branch (f2, f1) forked from b and merged back in m.
const HISTORY: readonly GitCommit[] = [
  c('m', ['c', 'f2'], {
    refs: [
      { name: 'main', kind: 'branch' },
      { name: 'v1.0', kind: 'tag' },
    ],
  }),
  c('f2', ['f1'], { refs: [{ name: 'feature', kind: 'branch' }] }),
  c('c', ['b']),
  c('f1', ['b']),
  c('b', ['a']),
  c('a', []),
];

describe('layoutGitGraph (F-006-T12)', () => {
  it('keeps a straight history in one lane', () => {
    const rows = layoutGitGraph([c('b', ['a']), c('a', [])]);
    expect(rows.map((r) => r.lane)).toEqual([0, 0]);
    expect(rows[0]!.lines).toEqual([{ from: 0, to: 0, part: 'down' }]);
    expect(rows[1]!.lines).toEqual([{ from: 0, to: 0, part: 'up' }]);
  });

  it('gives a merged branch its own lane, a merge curve out of the merge and a fork curve into its base', () => {
    const rows = layoutGitGraph(HISTORY);
    expect(rows.map((r) => [r.commit.hash, r.lane])).toEqual([
      ['m', 0],
      ['f2', 1],
      ['c', 0],
      ['f1', 1],
      ['b', 0],
      ['a', 0],
    ]);
    // The merge goes down into lane 0 (first parent) and curves out to lane 1 (second parent).
    expect(rows[0]!.lines).toContainEqual({ from: 0, to: 1, part: 'down' });
    // At b the feature lane curves back into lane 0: the fork.
    expect(rows[4]!.lines).toContainEqual({ from: 1, to: 0, part: 'up' });
    expect(Math.max(...rows.map((r) => r.width))).toBe(2);
  });
});

@Component({
  imports: [BxGitGraph],
  template: `
    <div style="height: 280px">
      <bx-git-graph
        label="Relay history"
        [commits]="commits()"
        [(selected)]="selected"
        [rowHeight]="28"
        [labels]="labels()"
        [menu]="menu()"
        [(marked)]="marked"
        (menuRequest)="requests.push($event)"
      />
    </div>
  `,
})
class Host {
  readonly menu = signal(true);
  readonly marked = signal<string | null>(null);
  readonly requests: GitGraphMenuRequest[] = [];
  readonly commits = signal<readonly GitCommit[]>(HISTORY);
  readonly selected = signal<string | null>(null);
  readonly labels = signal<Partial<GitGraphLabels>>({});
}

describe('BxGitGraph (F-006-T12)', () => {
  function setup(commits: readonly GitCommit[] = HISTORY) {
    const f = TestBed.createComponent(Host);
    f.componentInstance.commits.set(commits);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const graph = f.debugElement.children[0]!.children[0]!.componentInstance as BxGitGraph;
    graph.measure(280);
    f.detectChanges();
    return { f, el };
  }

  it('is a named list of commits: subject, short hash, author, date, and branch and tag chips in words', () => {
    const { el } = setup();
    const list = el.querySelector('[role="listbox"]')!;
    expect(list.getAttribute('aria-label')).toBe('Relay history');
    const first = el.querySelector<HTMLElement>('[role="option"]')!;
    expect(first.querySelector('.bx-gg-subject')!.textContent!.trim()).toBe('Commit m');
    expect(first.querySelector('.bx-gg-hash')!.textContent!.trim()).toBe('m');
    expect(first.textContent).toContain('Robin Vale');
    const chips = [...first.querySelectorAll('.bx-gg-chip')].map((x) =>
      x.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(chips).toEqual(['branch main', 'tag v1.0']);
    expect(first.getAttribute('aria-setsize')).toBe('6');
    expect(first.getAttribute('aria-posinset')).toBe('1');
    expect(first.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('takes the chip words from labels (Italian), English by default', () => {
    const { f, el } = setup();
    f.componentInstance.labels.set({ branch: 'ramo', tag: 'etichetta', head: 'testa' });
    f.detectChanges();
    const first = el.querySelector<HTMLElement>('[role="option"]')!;
    const chips = [...first.querySelectorAll('.bx-gg-chip')].map((x) =>
      x.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(chips).toEqual(['ramo main', 'etichetta v1.0']);
  });

  it('selects a commit by click and by keyboard (arrows, Home, End, Enter)', () => {
    const { f, el } = setup();
    el.querySelectorAll<HTMLElement>('[role="option"]')[2]!.click();
    f.detectChanges();
    expect(f.componentInstance.selected()).toBe('c');
    const list = el.querySelector<HTMLElement>('[role="listbox"]')!;
    const key = (k: string) => {
      list.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      f.detectChanges();
    };
    key('ArrowDown');
    key('Enter');
    expect(f.componentInstance.selected()).toBe('f1');
    key('End');
    key(' ');
    expect(f.componentInstance.selected()).toBe('a');
    key('Home');
    expect(list.getAttribute('aria-activedescendant')).toBe(
      el.querySelector('[role="option"]')!.id,
    );
  });

  it('draws only the rows in view for a long history', () => {
    const long: GitCommit[] = Array.from({ length: 5000 }, (_, i) =>
      c(`h${i}`, i < 4999 ? [`h${i + 1}`] : []),
    );
    const { el } = setup(long);
    const shown = el.querySelectorAll('[role="option"]').length;
    expect(shown).toBeGreaterThan(5);
    expect(shown).toBeLessThan(40);
    expect(el.querySelector<HTMLElement>('.bx-gg-spacer')!.style.height).toBe(`${5000 * 28}px`);
  });
});

describe('BxGitGraph menu and mark (F-006-T31)', () => {
  function setup() {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const graph = f.debugElement.children[0]!.children[0]!.componentInstance as BxGitGraph;
    graph.measure(280);
    f.detectChanges();
    const list = el.querySelector<HTMLElement>('[role="listbox"]')!;
    const rows = () => el.querySelectorAll<HTMLElement>('[role="option"]');
    return { f, el, graph, list, rows };
  }
  const ctx = (target: HTMLElement) => {
    const ev = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 40,
      clientY: 50,
    });
    target.dispatchEvent(ev);
    return ev;
  };

  it('asks for a menu on a right click, selects the commit and takes the browser menu away', () => {
    const { f, rows } = setup();
    const ev = ctx(rows()[2]!);
    f.detectChanges();
    expect(ev.defaultPrevented).toBe(true);
    expect(f.componentInstance.requests).toEqual([{ hash: 'c', ref: null, x: 40, y: 50 }]);
    expect(f.componentInstance.selected()).toBe('c');
  });

  it('names the chip a right click was on', () => {
    const { f, rows } = setup();
    ctx(rows()[0]!.querySelectorAll<HTMLElement>('.bx-gg-chip')[1]!);
    expect(f.componentInstance.requests[0]).toMatchObject({
      hash: 'm',
      ref: { name: 'v1.0', kind: 'tag' },
    });
  });

  it('leaves the browser menu alone when the menu is off', () => {
    const { f, rows } = setup();
    f.componentInstance.menu.set(false);
    f.detectChanges();
    const ev = ctx(rows()[2]!);
    expect(ev.defaultPrevented).toBe(false);
    expect(f.componentInstance.requests).toEqual([]);
  });

  it('asks for a menu on the active commit with Shift+F10 and the menu key', () => {
    const { f, list } = setup();
    const key = (init: KeyboardEventInit) => {
      const ev = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
      list.dispatchEvent(ev);
      f.detectChanges();
      return ev;
    };
    key({ key: 'ArrowDown' });
    const a = key({ key: 'F10', shiftKey: true });
    const b = key({ key: 'ContextMenu' });
    const plain = key({ key: 'F10' });
    expect(a.defaultPrevented && b.defaultPrevented).toBe(true);
    expect(plain.defaultPrevented).toBe(false);
    expect(f.componentInstance.requests.map((r) => r.hash)).toEqual(['f2', 'f2']);
    expect(f.componentInstance.requests[0]!.ref).toBeNull();
    expect(f.componentInstance.selected()).toBe('f2');
  });

  it('asks for a menu on a long touch press, once, and not on a short one', () => {
    vi.useFakeTimers();
    try {
      const { f, rows } = setup();
      const touch = (type: string, target: HTMLElement) =>
        target.dispatchEvent(
          Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
            pointerType: 'touch',
            pointerId: 1,
            clientX: 5,
            clientY: 6,
          }),
        );
      touch('pointerdown', rows()[1]!);
      touch('pointerup', rows()[1]!);
      vi.advanceTimersByTime(600);
      expect(f.componentInstance.requests).toEqual([]);
      touch('pointerdown', rows()[1]!);
      vi.advanceTimersByTime(600);
      ctx(rows()[1]!);
      expect(f.componentInstance.requests).toEqual([{ hash: 'f2', ref: null, x: 5, y: 6 }]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('gives the focus back to the graph with focus()', () => {
    const { graph, list } = setup();
    graph.focus();
    expect(document.activeElement).toBe(list);
  });

  it('marks one commit with a word, not only a colour, and keeps it while the selection moves', () => {
    const { f, el, rows } = setup();
    f.componentInstance.marked.set('f2');
    f.detectChanges();
    const mark = rows()[1]!.querySelector('.bx-gg-mark')!;
    expect(mark.textContent).toContain('compare from');
    expect(el.querySelectorAll('.bx-gg-mark').length).toBe(1);
    rows()[3]!.click();
    f.detectChanges();
    expect(rows()[1]!.querySelector('.bx-gg-mark')).not.toBeNull();
    f.componentInstance.marked.set('c');
    f.detectChanges();
    expect(el.querySelectorAll('.bx-gg-mark').length).toBe(1);
    expect(rows()[2]!.querySelector('.bx-gg-mark')).not.toBeNull();
  });

  it('keeps the mark while its row is scrolled away and back', () => {
    const long: GitCommit[] = Array.from({ length: 500 }, (_, i) =>
      c(`h${i}`, i < 499 ? [`h${i + 1}`] : []),
    );
    const f = TestBed.createComponent(Host);
    f.componentInstance.commits.set(long);
    f.componentInstance.marked.set('h2');
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const graph = f.debugElement.children[0]!.children[0]!.componentInstance as BxGitGraph;
    graph.measure(280);
    f.detectChanges();
    const box = el.querySelector<HTMLElement>('.bx-gg-scroll')!;
    const scrollTo = (top: number) => {
      box.scrollTop = top;
      box.dispatchEvent(new Event('scroll'));
      f.detectChanges();
    };
    scrollTo(28 * 300);
    expect(el.querySelector('.bx-gg-mark')).toBeNull();
    expect(f.componentInstance.marked()).toBe('h2');
    scrollTo(0);
    expect(el.querySelector('.bx-gg-mark')).not.toBeNull();
  });
});
