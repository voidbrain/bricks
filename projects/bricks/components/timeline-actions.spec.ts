import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { isIconName } from '@voidbrain/bricks/foundations';
import { BxTimeline, BxTimelineDetail, type TimelineAction } from './timeline';

const ACTIONS: readonly TimelineAction[] = [
  { id: '1', kind: 'read', title: 'src/relay.ts', time: '09:00' },
  { id: '2', kind: 'read', title: 'src/queue.ts', time: '09:00' },
  { id: '3', kind: 'read', title: 'src/mast.ts', time: '09:01' },
  { id: '4', kind: 'run', title: 'npm test', result: 'exit 1', time: '09:02' },
  {
    id: '5',
    kind: 'test-fail',
    title: 'relay.spec.ts',
    result: '12 passed, 2 failed',
    time: '09:03',
  },
  {
    id: '6',
    kind: 'pull-request',
    title: 'Relay health panel',
    result: 'opened #42',
    time: '09:10',
  },
];

@Component({
  imports: [BxTimeline, BxTimelineDetail],
  template: `
    <bx-timeline label="Job steps" [actions]="actions()">
      <ng-template bxTimelineDetail let-action>
        <pre class="detail-{{ action.id }}">details of {{ action.title }}</pre>
      </ng-template>
    </bx-timeline>
  `,
})
class Host {
  readonly actions = signal<readonly TimelineAction[]>(ACTIONS);
}

function setup() {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const rows = () => [...el.querySelectorAll<HTMLElement>('bx-timeline-item[data-action-id]')];
  const row = (id: string) =>
    el.querySelector<HTMLElement>(`bx-timeline-item[data-action-id="${id}"]`)!;
  const isOpen = (r: HTMLElement) => r.querySelector('details')!.open;
  return { f, el, rows, row, isOpen };
}

describe('bx-timeline action rows (F-058-T01)', () => {
  it('has the ten action icons in the set', () => {
    for (const name of [
      'read',
      'edit',
      'write',
      'terminal',
      'test-pass',
      'test-fail',
      'commit',
      'pull-request',
      'thinking',
      'waiting',
    ])
      expect(isIconName(name), name).toBe(true);
  });

  it('draws each action as a row: an icon named in words with a tooltip, the title, the result and the time', () => {
    const { row } = setup();
    const pr = row('6');
    const icon = pr.querySelector<HTMLElement>('.bx-tl-kind')!;
    expect(icon.getAttribute('title')).toBe('Pull request');
    expect(icon.querySelector('bx-icon')!.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector('.bx-sr-only')!.textContent!.trim()).toBe('Pull request');
    expect(pr.querySelector('.bx-tl-title')!.textContent!.trim()).toBe('Relay health panel');
    expect(pr.querySelector('.bx-tl-result')!.textContent!.trim()).toBe('opened #42');
    expect(pr.querySelector('time')!.textContent!.trim()).toBe('09:10');
    expect(pr.querySelector('summary')).not.toBeNull();
  });

  it('marks an error and a failed test with the danger tone and a word, and starts them open', () => {
    const { row, isOpen } = setup();
    const failed = row('5');
    expect(failed.getAttribute('data-tone')).toBe('danger');
    expect(failed.querySelector('.bx-tl-problem')!.textContent!.trim()).toBe('failed');
    expect(isOpen(failed)).toBe(true);
    expect(failed.querySelector('.detail-5')!.textContent).toContain('details of relay.spec.ts');
    expect(isOpen(row('6'))).toBe(false);
  });

  it('folds a run of the same kind into one row that opens to its rows', () => {
    const { el, f } = setup();
    const fold = el.querySelector<HTMLElement>('bx-timeline-item[data-fold]')!;
    expect(fold.querySelector('.bx-tl-title')!.textContent!.trim()).toBe('read 3 files');
    const details = fold.querySelector('details')!;
    expect(details.open).toBe(false);
    expect(fold.querySelectorAll('bx-timeline-item[data-action-id]').length).toBe(3);
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    f.detectChanges();
    expect(details.open).toBe(true);
  });

  it('Expand all and Collapse all act on every row and fold', () => {
    const { el, f, rows, isOpen } = setup();
    const button = (name: string) =>
      [...el.querySelectorAll<HTMLButtonElement>('bx-icon-button button')].find(
        (b) => b.getAttribute('aria-label') === name,
      )!;
    button('Expand all').click();
    f.detectChanges();
    expect(rows().every(isOpen)).toBe(true);
    expect(el.querySelector<HTMLDetailsElement>('[data-fold] details')!.open).toBe(true);
    button('Collapse all').click();
    f.detectChanges();
    expect(rows().some(isOpen)).toBe(false);
    expect(el.querySelector<HTMLDetailsElement>('[data-fold] details')!.open).toBe(false);
  });
});
