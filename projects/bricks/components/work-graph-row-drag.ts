import { computed, signal, type Signal } from '@angular/core';
import type { WorkGraphTreeGroup } from './work-graph-layout';

/** F-017-T35: where a tree row lands: in this group (null for none), before this step (null at the group's end). */
export interface WorkGraphRowPlace {
  group: string | null;
  before: string | null;
}

/** What a move says in the live region, for the row `id` and the place it is at. */
export type WorkGraphRowWord = 'rowGrabbed' | 'rowBefore' | 'rowEnd' | 'rowDropped' | 'rowStays';

interface Grab {
  id: string;
  /** The pointer that drags the row; null for a keyboard move. */
  pointer: number | null;
  place: WorkGraphRowPlace;
  /** The pointer is on the group's own row, not between two steps. */
  onto?: boolean;
}

export const treeRowKey = (id: string) => `row:${id}`;
export const treeGroupKey = (group: string | null) => `group:${group}`;

const same = (a: WorkGraphRowPlace, b: WorkGraphRowPlace) =>
  a.group === b.group && a.before === b.before;

/**
 * F-017-T35: one tree row carried by its handle, with a pointer (mouse, pen or finger) or by keyboard (Space picks up,
 * arrows move, Space drops, Escape cancels). The rows stay where they are; only the landing place is marked, and the
 * host decides what a drop does.
 */
export class WorkGraphRowDrag {
  private readonly grab = signal<Grab | null>(null);
  readonly grabbed = computed(() => this.grab()?.id ?? null);

  constructor(
    private readonly groups: Signal<readonly WorkGraphTreeGroup[]>,
    private readonly say: (word: WorkGraphRowWord, id: string, place: WorkGraphRowPlace) => void,
    private readonly drop: (move: WorkGraphRowPlace & { id: string }) => void,
  ) {}

  /** The marked item of the tree and where its mark goes; null while the row is at its own place. */
  private readonly marked = computed(() => {
    const g = this.grab();
    if (!g || same(g.place, this.home(g.id))) return null;
    const { group, before } = g.place;
    if (before !== null) return { key: treeRowKey(before), at: 'before' };
    const last = this.groups()
      .find((x) => x.group === group)
      ?.rows.filter((r) => r.node.id !== g.id)
      .at(-1);
    return g.onto || !last
      ? { key: treeGroupKey(group), at: 'onto' }
      : { key: treeRowKey(last.node.id), at: 'after' };
  });

  mark(key: string): string | null {
    const m = this.marked();
    return m?.key === key ? m.at : null;
  }

  pointerDown(ev: PointerEvent, id: string): void {
    if (ev.button !== 0) return;
    const handle = ev.currentTarget as HTMLElement;
    // Safari does not focus a pressed button; Escape needs it.
    handle.focus();
    handle.setPointerCapture?.(ev.pointerId);
    this.grab.set({ id, pointer: ev.pointerId, place: this.home(id) });
  }

  pointerMove(ev: PointerEvent): void {
    const g = this.grab();
    if (!g || g.pointer !== ev.pointerId) return;
    const tree = (ev.currentTarget as HTMLElement).closest('ul')!;
    const next = this.placeAt(tree, ev.clientY, g.id);
    if (same(next.place, g.place) && next.onto === g.onto) return;
    this.grab.set({ ...g, ...next });
    this.sayPlace(g.id, next.place);
  }

  pointerUp(ev: PointerEvent): void {
    if (this.grab()?.pointer === ev.pointerId) this.release();
  }

  cancel(id: string): void {
    if (this.grab()?.id !== id) return;
    this.grab.set(null);
    this.say('rowStays', id, this.home(id));
  }

  key(ev: KeyboardEvent, id: string): void {
    const g = this.grab();
    const held = g?.id === id;
    if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      if (held) return this.release();
      this.grab.set({ id, pointer: null, place: this.home(id) });
      this.say('rowGrabbed', id, this.home(id));
    } else if (held && ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      this.cancel(id);
    } else if (held && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) {
      ev.preventDefault();
      const places = this.places(id);
      const at = places.findIndex((p) => same(p, g.place));
      const place = places[at + (ev.key === 'ArrowUp' ? -1 : 1)];
      if (!place) return;
      this.grab.set({ id, pointer: g.pointer, place });
      this.sayPlace(id, place);
      const key = this.marked()?.key ?? treeRowKey(id);
      (ev.currentTarget as HTMLElement)
        .closest('ul')
        ?.querySelector(`[data-tree-key="${CSS.escape(key)}"]`)
        ?.scrollIntoView?.({ block: 'nearest' });
    }
  }

  private release(): void {
    const g = this.grab()!;
    this.grab.set(null);
    // The list may have changed under the drag: a place that is gone is no place to drop.
    const moves =
      !same(g.place, this.home(g.id)) && this.places(g.id).some((p) => same(p, g.place));
    if (moves) this.drop({ id: g.id, ...g.place });
    this.say(moves ? 'rowDropped' : 'rowStays', g.id, g.place);
  }

  private sayPlace(id: string, place: WorkGraphRowPlace): void {
    this.say(place.before === null ? 'rowEnd' : 'rowBefore', id, place);
  }

  /** Every place the row can take, top to bottom: before each other row, and at each group's end. */
  private places(id: string): WorkGraphRowPlace[] {
    return this.groups().flatMap(({ group, rows }) => [
      ...rows.filter((r) => r.node.id !== id).map((r) => ({ group, before: r.node.id })),
      { group, before: null },
    ]);
  }

  /** The place the row has now. */
  private home(id: string): WorkGraphRowPlace {
    for (const { group, rows } of this.groups()) {
      const at = rows.findIndex((r) => r.node.id === id);
      if (at >= 0) return { group, before: rows[at + 1]?.node.id ?? null };
    }
    return { group: null, before: null };
  }

  /** The place under the pointer: a group's row, or the nearer edge of a step's row. */
  private placeAt(tree: Element, y: number, id: string): Pick<Grab, 'place' | 'onto'> {
    const items = Array.from(tree.children);
    const item = items.find((el) => y < el.getBoundingClientRect().bottom) ?? items.at(-1)!;
    const key = item.getAttribute('data-tree-key');
    const home = this.home(id);
    if (key === treeRowKey(id) || key === treeGroupKey(home.group)) return { place: home };
    const group = this.groups().find((g) => treeGroupKey(g.group) === key);
    if (group) return { place: { group: group.group, before: null }, onto: true };
    const places = this.places(id);
    const at = places.findIndex((p) => p.before !== null && treeRowKey(p.before) === key);
    const box = item.getBoundingClientRect();
    return { place: places[y < (box.top + box.bottom) / 2 ? at : at + 1]! };
  }
}
