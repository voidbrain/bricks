import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxWorkGraph } from './work-graph';
import {
  groupTreeRows,
  layoutTreeRows,
  type WorkGraphEdge,
  type WorkGraphNode,
} from './work-graph-layout';

const node = (id: string, rank: number, group?: string, patch: Partial<WorkGraphNode> = {}) =>
  ({
    id,
    label: `Task ${id}`,
    rank,
    remainingHours: 1,
    actualHours: null,
    slack: 0,
    state: 'available',
    critical: false,
    group,
    ...patch,
  }) as WorkGraphNode;

const shape = (nodes: readonly WorkGraphNode[], edges: readonly WorkGraphEdge[], goal?: string) =>
  groupTreeRows(layoutTreeRows(nodes, edges, goal)).map((g) => [
    g.group,
    ...g.rows.map((r) => `${'-'.repeat(r.depth)}${r.node.id}`),
  ]);

describe('groupTreeRows (F-017-T35)', () => {
  it('is one group with no name when no node names a group', () => {
    const edges = [{ from: 'A', to: 'B' }];
    expect(shape([node('A', 1), node('B', 2)], edges)).toEqual([[null, 'A', '-B']]);
    expect(groupTreeRows([])).toEqual([]);
  });

  it('orders groups by their first step, the steps with no group first', () => {
    const nodes = [node('A', 2, 'Q-02'), node('B', 1, 'Q-01'), node('C', 3, 'Q-01'), node('D', 9)];
    expect(shape(nodes, [])).toEqual([
      [null, 'D'],
      ['Q-01', 'B', 'C'],
      ['Q-02', 'A'],
    ]);
  });

  it('indents a step under what it waits on only inside its own group, in queue order', () => {
    const nodes = [
      node('A', 1, 'Q-01'),
      node('B', 4, 'Q-02'),
      node('C', 5, 'Q-02'),
      node('D', 3, 'Q-02'),
    ];
    const edges = [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
    ];
    expect(shape(nodes, edges)).toEqual([
      ['Q-01', 'A'],
      ['Q-02', 'D', 'B', '-C'],
    ]);
  });

  it('keeps a goal tree to the steps that lead to the goal', () => {
    const nodes = [node('A', 1, 'Q-01'), node('B', 2, 'Q-01'), node('C', 3, 'Q-02')];
    expect(shape(nodes, [{ from: 'A', to: 'C' }], 'C')).toEqual([
      ['Q-01', 'A'],
      ['Q-02', 'C'],
    ]);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      label="Plan"
      layoutMode="tree"
      [nodes]="nodes()"
      [movable]="movable()"
      [rowDrag]="rowDrag()"
      [labels]="labels()"
      (groupMove)="groups.push($event)"
      (rowMove)="rows.push($event)"
    />
  `,
})
class GroupHost {
  readonly movable = signal(true);
  readonly rowDrag = signal(true);
  readonly labels = signal({});
  readonly nodes = signal([
    node('A', 1, 'Q-01'),
    node('B', 2, 'Q-01'),
    node('C', 3, 'Q-02'),
    node('D', 4, 'Q-02', { state: 'done' }),
    node('E', 5, 'Q-03'),
  ]);
  readonly groups: { group: string; direction: string }[] = [];
  readonly rows: { id: string; group: string | null; before: string | null }[] = [];
}

function setup() {
  const f = TestBed.createComponent(GroupHost);
  document.body.append(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const tree = () => el.querySelector<HTMLElement>('[data-testid="bx-wg-tree"]')!;
  const head = (g: string) => tree().querySelector<HTMLElement>(`[data-tree-group="${g}"]`)!;
  const row = (id: string) => tree().querySelector<HTMLElement>(`[data-node-id="${id}"]`)!;
  const handle = (id: string) => row(id).querySelector<HTMLButtonElement>('.bx-wg-row-drag')!;
  const key = (id: string, ...keys: string[]) => {
    for (const k of keys) {
      handle(id).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      f.detectChanges();
    }
  };
  /** Lays the tree's items out 20 px each, as jsdom has no layout, then sends a pointer event at `y`. */
  const pointer = (id: string, type: string, y: number) => {
    Array.from(tree().children).forEach((li, i) => {
      li.getBoundingClientRect = () => new DOMRect(0, i * 20, 100, 20);
    });
    handle(id).dispatchEvent(
      new PointerEvent(type, { button: 0, pointerId: 1, clientY: y, bubbles: true }),
    );
    f.detectChanges();
  };
  const said = () => el.querySelector('[data-testid="bx-wg-drag-status"]')!.textContent!.trim();
  return { f, host: f.componentInstance, el, tree, head, row, handle, key, pointer, said };
}

describe('BxWorkGraph tree group rows move (F-017-T35)', () => {
  it('heads each group with its name and step count, and moves the whole group', () => {
    const { host, head, tree } = setup();
    expect(Array.from(tree().children, (li) => li.getAttribute('data-node-id'))).toEqual([
      null,
      'A',
      'B',
      null,
      'C',
      'D',
      null,
      'E',
    ]);
    expect(head('Q-01').textContent).toContain('Q-01');
    expect(head('Q-01').textContent).toContain('2 steps');
    expect(head('Q-03').textContent).toContain('1 step');
    const button = (g: string, way: string) =>
      head(g).querySelector<HTMLButtonElement>(`[data-testid="bx-wg-group-${way}"] button`)!;
    expect(button('Q-02', 'later').getAttribute('aria-label')).toBe('Move later Q-02');
    button('Q-02', 'later').click();
    button('Q-02', 'earlier').click();
    expect(host.groups).toEqual([
      { group: 'Q-02', direction: 'later' },
      { group: 'Q-02', direction: 'earlier' },
    ]);
    expect(button('Q-01', 'earlier').getAttribute('aria-disabled')).toBe('true');
    expect(button('Q-03', 'later').getAttribute('aria-disabled')).toBe('true');
  });

  it('has no group row without groups, no move button without movable, no handle without rowDrag', () => {
    const { f, host, el } = setup();
    host.movable.set(false);
    host.rowDrag.set(false);
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-wg-group-later"]')).toBeNull();
    expect(el.querySelector('.bx-wg-row-drag')).toBeNull();
    host.nodes.set([node('A', 1)]);
    f.detectChanges();
    expect(el.querySelector('[data-tree-group]')).toBeNull();
  });
});

describe('BxWorkGraph tree rows drag (F-017-T35)', () => {
  it('drops a row between rows and onto a group with the pointer', () => {
    const { host, head, row, pointer } = setup();
    // items: 0 Q-01, 1 A, 2 B, 3 Q-02, 4 C, 5 D, 6 Q-03, 7 E
    pointer('A', 'pointerdown', 30);
    pointer('A', 'pointermove', 84);
    expect(row('C').getAttribute('data-drop')).toBe('before');
    pointer('A', 'pointermove', 97);
    expect(row('D').getAttribute('data-drop')).toBe('before');
    pointer('A', 'pointermove', 84);
    pointer('A', 'pointerup', 84);
    expect(host.rows).toEqual([{ id: 'A', group: 'Q-02', before: 'C' }]);
    expect(row('C').hasAttribute('data-drop')).toBe(false);

    pointer('A', 'pointerdown', 30);
    pointer('A', 'pointermove', 130);
    expect(head('Q-03').getAttribute('data-drop')).toBe('onto');
    pointer('A', 'pointerup', 130);
    expect(host.rows.at(-1)).toEqual({ id: 'A', group: 'Q-03', before: null });
  });

  it('emits nothing when the row is dropped where it was, on its own group or the drag is cancelled', () => {
    const { host, pointer, key } = setup();
    for (const y of [30, 45, 10]) {
      pointer('A', 'pointerdown', 30);
      pointer('A', 'pointermove', y);
      pointer('A', 'pointerup', y);
    }
    pointer('A', 'pointerdown', 30);
    pointer('A', 'pointermove', 84);
    pointer('A', 'pointercancel', 84);
    pointer('A', 'pointerup', 84);
    pointer('A', 'pointerdown', 30);
    pointer('A', 'pointermove', 84);
    key('A', 'Escape');
    pointer('A', 'pointerup', 84);
    expect(host.rows).toEqual([]);
  });

  it('moves a row by keyboard across groups, and says each place', () => {
    const { host, handle, key, said, row, head } = setup();
    expect(handle('A').getAttribute('aria-label')).toBe('Move A');
    expect(document.getElementById(handle('A').getAttribute('aria-describedby')!)).not.toBeNull();
    key('A', ' ');
    expect(handle('A').getAttribute('aria-pressed')).toBe('true');
    expect(said()).toContain('A picked up');
    key('A', 'ArrowDown');
    expect(row('B').getAttribute('data-drop')).toBe('after');
    expect(said()).toBe('A: at the end of Q-01.');
    key('A', 'ArrowDown');
    expect(said()).toBe('A: before C, in Q-02.');
    key('A', ' ');
    expect(host.rows).toEqual([{ id: 'A', group: 'Q-02', before: 'C' }]);
    expect(handle('A').getAttribute('aria-pressed')).toBe('false');
    // the only step of its group leaves an empty group behind, still a place to go back to
    key('E', 'Enter', 'ArrowUp');
    expect(said()).toBe('E: at the end of Q-02.');
    key('E', 'ArrowDown');
    expect(head('Q-03').hasAttribute('data-drop')).toBe(false);
    key('E', 'Enter');
    expect(host.rows).toHaveLength(1);
  });

  it('cancels a keyboard move with Escape or when the focus leaves', () => {
    const { f, host, key, handle, said } = setup();
    key('A', ' ', 'ArrowDown', 'Escape');
    expect(said()).toBe('A stays where it was.');
    handle('A').focus();
    key('A', ' ', 'ArrowDown');
    handle('B').focus();
    f.detectChanges();
    expect(handle('A').getAttribute('aria-pressed')).toBe('false');
    key('A', 'ArrowDown');
    expect(host.rows).toEqual([]);
  });

  it('keeps the focus on the handle after the host moves the row', async () => {
    const { f, host, key, handle } = setup();
    handle('A').focus();
    key('A', ' ', 'ArrowDown', 'ArrowDown', ' ');
    host.nodes.update((ns) =>
      ns.map((n) => (n.id === 'A' ? { ...n, group: 'Q-02', rank: 2.5 } : n)),
    );
    f.detectChanges();
    await f.whenStable();
    expect(document.activeElement).toBe(handle('A'));
  });

  it('gives a done row no handle', () => {
    expect(setup().handle('D')).toBeNull();
  });

  it("speaks the host's words", () => {
    const { f, host, handle, key, said } = setup();
    host.labels.set({ moveRow: 'Sposta', rowBefore: '{item} prima di {before} in {group}' });
    f.detectChanges();
    expect(handle('B').getAttribute('aria-label')).toBe('Sposta B');
    key('B', ' ', 'ArrowUp');
    expect(said()).toBe('B prima di A in Q-01');
  });
});
