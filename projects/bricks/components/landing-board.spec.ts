import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxLandingBoard, type LandingLander } from './landing-board';

// F-033-T43: the landing board: a lander row and a train row, one card per repository, trains under their lander.
function train(id: string, label: string): LandingLander['trains'][number] {
  return {
    id,
    label,
    state: 'running',
    prs: [
      { label: '#1', state: 'passed' },
      { label: '#2', state: 'running', checksDone: 2, checksTotal: 5 },
    ],
    jobs: [{ name: 'check', state: 'running' }],
  };
}

const landers: readonly LandingLander[] = [
  {
    id: 'ra',
    repository: 'repo-a',
    queues: ['Queue A', 'Queue B'],
    waiting: [{ label: '#9', why: 'checks running' }],
    trains: [train('t1', 'train #1'), train('t2', 'train #2')],
    noTrain: 'no train yet',
  },
  {
    id: 'rb',
    repository: 'repo-b',
    queues: ['Queue B'],
    waiting: [],
    trains: [],
    noTrain: 'no train yet: 5 PRs waiting on checks',
  },
];

function make(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(BxLandingBoard);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return fixture;
}

describe('BxLandingBoard', () => {
  it('draws one lander card and one train card per repository, the trains under their lander', () => {
    const el: HTMLElement = make({ queues: ['Queue A', 'Queue B'], landers }).nativeElement;
    const repos = el.querySelectorAll('.bx-lb-repo');
    expect(repos.length).toBe(2);
    for (const repo of Array.from(repos)) {
      const rows = Array.from(repo.querySelectorAll('section')).map((s) => s.dataset['row']);
      expect(rows).toEqual(['landers', 'trains']);
    }
  });

  it('holds 0, 1 or n trains in a repository card, with its PRs and checks in words', () => {
    const el: HTMLElement = make({ queues: ['Queue A', 'Queue B'], landers }).nativeElement;
    expect(el.querySelectorAll('[data-repo="ra"] [data-train-id]').length).toBe(2);
    const text = el.querySelector('[data-repo="ra"]')?.textContent ?? '';
    expect(text).toContain('checks 2 of 5');
    expect(text).toContain('check');
    expect(text).toContain('checks running');
  });

  it('says why a repository has no train, in the host words', () => {
    const el: HTMLElement = make({ queues: ['Queue A', 'Queue B'], landers }).nativeElement;
    const empty = el.querySelector('[data-repo="rb"] [data-row="trains"]');
    expect(empty?.getAttribute('data-empty')).toBe('');
    expect(empty?.textContent).toContain('no train yet: 5 PRs waiting on checks');
  });

  it('draws an arrow from each queue to each lander its PRs went to (many to many)', () => {
    const el: HTMLElement = make({ queues: ['Queue A', 'Queue B'], landers }).nativeElement;
    // A to repo-a; B to repo-a and repo-b.
    expect(el.querySelectorAll('.bx-lb-arrows line').length).toBe(3);
  });

  it('shows neither card for a repository with no lander, and nothing with no landers', () => {
    const el: HTMLElement = make({ queues: ['Queue A'], landers: [] }).nativeElement;
    expect(el.querySelector('.bx-lb-card')).toBeNull();
    expect(el.querySelector('svg')).toBeNull();
  });

  it('says "fed by" the queues in words, and uses the host labels', () => {
    const el: HTMLElement = make({
      queues: ['Queue A', 'Queue B'],
      landers,
      labels: { fedBy: 'riceve da', board: 'Bacheca' },
    }).nativeElement;
    expect(el.querySelector('[data-repo="ra"] .bx-lb-from')?.textContent).toContain(
      'riceve da Queue A, Queue B',
    );
    expect(el.getAttribute('aria-label')).toBe('Bacheca');
  });

  // B-093 (for 𖣂 NERV:F-238-T04): the repository name is a heading at the level the host's page needs.
  it('names each repository in a heading, level 4 unless the host sets another', () => {
    const f = make({ queues: ['Queue A', 'Queue B'], landers });
    const el: HTMLElement = f.nativeElement;
    const levels = () =>
      [...el.querySelectorAll('.bx-lb-name')].map((h) => [
        h.getAttribute('role'),
        h.getAttribute('aria-level'),
        h.textContent?.trim(),
      ]);
    expect(levels()).toEqual([
      ['heading', '4', 'repo-a'],
      ['heading', '4', 'repo-b'],
    ]);
    f.componentRef.setInput('headingLevel', 2);
    f.detectChanges();
    expect(levels().map((l) => l[1])).toEqual(['2', '2']);
    expect(el.querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
  });

  it('puts a space on each side of the middle dot in every line, and after its icon (B-093)', () => {
    const el: HTMLElement = make({ queues: ['Queue A', 'Queue B'], landers }).nativeElement;
    const lines = (sel: string) =>
      [...el.querySelectorAll(`[data-repo="ra"] ${sel}`)].map((n) =>
        n.textContent?.replace(/\s+/g, ' ').trim(),
      );
    expect(lines('[data-row="landers"] li')).toEqual(['#9 · checks running']);
    expect(lines('[data-train-id="t1"] .bx-lb-train-head')).toEqual(['train #1 · running']);
    expect(lines('[data-train-id="t1"] li')).toEqual([
      '#1 · passed',
      '#2 · checks 2 of 5',
      'check · running',
    ]);
    const icon = el.querySelector('[data-train-id="t1"] li bx-icon')!;
    expect(icon.nextSibling?.textContent).toMatch(/^\s+$/);
  });
});
