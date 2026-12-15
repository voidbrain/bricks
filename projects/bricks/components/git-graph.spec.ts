import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxGitGraph, type GitCommit, type GitGraphLabels, layoutGitGraph } from './git-graph';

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
      />
    </div>
  `,
})
class Host {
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
