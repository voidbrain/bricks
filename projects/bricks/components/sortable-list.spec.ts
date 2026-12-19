import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxSortableActions,
  BxSortableList,
  moveItem,
  type SortableItem,
  type SortableLabels,
} from './sortable-list';

const ITEMS: readonly SortableItem[] = [
  { id: 'a', label: 'Alpha', detail: 'first step' },
  { id: 'b', label: 'Beta' },
  { id: 'c', label: 'Gamma', detail: 'third step' },
];

@Component({
  imports: [BxSortableList],
  template: `
    <bx-sortable-list
      label="Build order"
      [items]="items()"
      (orderChange)="emitted.set($event)"
      (reorderCancel)="cancelled.set(cancelled() + 1)"
    />
  `,
})
class Host {
  readonly items = signal<readonly SortableItem[]>(ITEMS);
  readonly emitted = signal<readonly string[] | null>(null);
  readonly cancelled = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const ids = () =>
    Array.from(el.querySelectorAll('.bx-sortable-list-item')).map((row) =>
      row.getAttribute('data-item-id'),
    );
  const handle = (id: string) =>
    el.querySelector<HTMLButtonElement>(
      `.bx-sortable-list-item[data-item-id="${id}"] .bx-sortable-list-handle`,
    )!;
  const key = (target: HTMLElement, k: string) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const status = () => el.querySelector('[role="status"]')!;
  return { fixture, el, ids, handle, key, status };
}

describe('moveItem (F-015-T01)', () => {
  it('moves an item down and up without mutating the input', () => {
    const ids = ['a', 'b', 'c'];
    expect(moveItem(ids, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(ids, 2, 0)).toEqual(['c', 'a', 'b']);
    expect(ids).toEqual(['a', 'b', 'c']);
  });

  it('clamps the target to the list and returns the same array when nothing moves', () => {
    const ids = ['a', 'b', 'c'];
    expect(moveItem(ids, 0, -1)).toBe(ids);
    expect(moveItem(ids, 2, 9)).toBe(ids);
    expect(moveItem(ids, 1, 1)).toBe(ids);
    expect(moveItem(ids, -1, 0)).toBe(ids);
    expect(moveItem([], 0, 1)).toEqual([]);
  });
});

describe('BxSortableList (F-015-T01)', () => {
  it('renders the items in order with label, optional detail, a handle and named move buttons', () => {
    const { el, ids } = setup();
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(el.querySelector('ul')?.getAttribute('aria-label')).toBe('Build order');
    expect(
      el.querySelector('.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-label')
        ?.textContent,
    ).toContain('Alpha');
    expect(
      el.querySelector('.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-detail')
        ?.textContent,
    ).toContain('first step');
    expect(
      el.querySelector('.bx-sortable-list-item[data-item-id="b"] .bx-sortable-list-detail'),
    ).toBeNull();
    expect(
      el
        .querySelector('.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-handle')
        ?.getAttribute('aria-label'),
    ).toBe('Reorder Alpha');
    const up = el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-move-up',
    )!;
    const down = el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="c"] .bx-sortable-list-move-down',
    )!;
    expect(up.getAttribute('aria-label')).toBe('Move Alpha up');
    expect(up.disabled).toBe(true);
    expect(down.disabled).toBe(true);
  });

  it('a move button reorders at once, emits orderChange and announces the move politely', () => {
    const { fixture, el, ids, status } = setup();
    el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-move-down',
    )!.click();
    fixture.detectChanges();
    expect(ids()).toEqual(['b', 'a', 'c']);
    expect(fixture.componentInstance.emitted()).toEqual(['b', 'a', 'c']);
    expect(status().getAttribute('aria-live')).toBe('polite');
    expect(status().textContent).toContain('Alpha moved to position 2 of 3');
  });

  it('Space grabs, arrows move without emitting, Space drops and emits the new order', () => {
    const { fixture, ids, handle, key, status } = setup();
    const grip = handle('a');
    grip.focus();
    key(grip, ' ');
    fixture.detectChanges();
    expect(grip.getAttribute('aria-pressed')).toBe('true');
    expect(status().textContent).toContain('Alpha grabbed');

    key(handle('a'), 'ArrowDown');
    fixture.detectChanges();
    expect(ids()).toEqual(['b', 'a', 'c']);
    expect(fixture.componentInstance.emitted()).toBeNull();
    expect(status().textContent).toContain('Alpha moved to position 2 of 3');
    expect(document.activeElement).toBe(handle('a'));

    key(handle('a'), 'ArrowDown');
    fixture.detectChanges();
    expect(ids()).toEqual(['b', 'c', 'a']);

    key(handle('a'), ' ');
    fixture.detectChanges();
    expect(handle('a').getAttribute('aria-pressed')).toBe('false');
    expect(fixture.componentInstance.emitted()).toEqual(['b', 'c', 'a']);
    expect(status().textContent).toContain('Alpha dropped at position 3 of 3');
  });

  it('Escape cancels a grab: the order returns, reorderCancel emits and orderChange does not', () => {
    const { fixture, ids, handle, key, status } = setup();
    key(handle('c'), ' ');
    fixture.detectChanges();
    key(handle('c'), 'ArrowUp');
    key(handle('c'), 'ArrowUp');
    fixture.detectChanges();
    expect(ids()).toEqual(['c', 'a', 'b']);
    key(handle('c'), 'Escape');
    fixture.detectChanges();
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(fixture.componentInstance.cancelled()).toBe(1);
    expect(fixture.componentInstance.emitted()).toBeNull();
    expect(handle('c').getAttribute('aria-pressed')).toBe('false');
    expect(status().textContent).toContain('Reorder cancelled');
  });

  it('Enter grabs and drops like Space, and an arrow at the edge moves nothing', () => {
    const { fixture, ids, handle, key } = setup();
    key(handle('a'), 'Enter');
    fixture.detectChanges();
    expect(handle('a').getAttribute('aria-pressed')).toBe('true');
    key(handle('a'), 'ArrowUp');
    fixture.detectChanges();
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(fixture.componentInstance.emitted()).toBeNull();
    key(handle('a'), 'Enter');
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toBeNull();
    expect(handle('a').getAttribute('aria-pressed')).toBe('false');
  });

  it('takes a new order from the consumer when items change', () => {
    const { fixture, ids } = setup();
    fixture.componentInstance.items.set([ITEMS[2]!, ITEMS[0]!, ITEMS[1]!]);
    fixture.detectChanges();
    expect(ids()).toEqual(['c', 'a', 'b']);
  });
});

describe('bx-sortable-list pointer drag (F-015-T01)', () => {
  function rects(el: HTMLElement, tops: number[]) {
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.bx-sortable-list-item'));
    rows.forEach((row, i) => {
      row.getBoundingClientRect = () =>
        ({ top: tops[i]!, height: 40, bottom: tops[i]! + 40 }) as DOMRect;
    });
  }
  function pointer(target: HTMLElement, type: string, clientY: number, pointerId = 1) {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0 });
    Object.defineProperty(event, 'pointerId', { value: pointerId });
    Object.defineProperty(event, 'clientY', { value: clientY });
    target.dispatchEvent(event);
  }
  function arm(el: HTMLElement) {
    for (const row of Array.from(el.querySelectorAll<HTMLElement>('.bx-sortable-list-item')))
      row.querySelector<HTMLButtonElement>('.bx-sortable-list-handle')!.setPointerCapture =
        () => {};
  }

  it('drags a row to the drop position and emits on pointer up', () => {
    const { fixture, el, ids, handle } = setup();
    arm(el);
    rects(el, [0, 40, 80]);
    pointer(handle('a'), 'pointerdown', 0);
    rects(el, [0, 40, 80]);
    pointer(handle('a'), 'pointermove', 100);
    pointer(handle('a'), 'pointerup', 100);
    fixture.detectChanges();
    expect(ids()).toEqual(['b', 'c', 'a']);
    expect(fixture.componentInstance.emitted()).toEqual(['b', 'c', 'a']);
  });

  it('a pointer move above the first row drops the dragged row at the top', () => {
    const { fixture, el, ids, handle } = setup();
    arm(el);
    rects(el, [0, 40, 80]);
    pointer(handle('c'), 'pointerdown', 80);
    rects(el, [0, 40, 80]);
    pointer(handle('c'), 'pointermove', -10);
    pointer(handle('c'), 'pointerup', -10);
    fixture.detectChanges();
    expect(ids()).toEqual(['c', 'a', 'b']);
  });

  it('pointercancel restores the order and reports the cancel', () => {
    const { fixture, el, ids, handle } = setup();
    arm(el);
    rects(el, [0, 40, 80]);
    pointer(handle('a'), 'pointerdown', 0);
    rects(el, [0, 40, 80]);
    pointer(handle('a'), 'pointermove', 100);
    pointer(handle('a'), 'pointercancel', 100);
    fixture.detectChanges();
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(fixture.componentInstance.cancelled()).toBe(1);
    expect(fixture.componentInstance.emitted()).toBeNull();
  });

  // F-022-T01 (ported from 𖣂 NERV web/src/sortable-list.ts, nerv#1004: B-194, B-197, B-206).
  it('keeps the dragged row under the pointer, slides the passed rows and marks the landing; the order moves on drop', () => {
    const { fixture, el, ids, handle } = setup();
    arm(el);
    rects(el, [0, 40, 80]);
    pointer(handle('a'), 'pointerdown', 10);
    pointer(handle('a'), 'pointermove', 70);
    fixture.detectChanges();
    const row = (id: string) =>
      el.querySelector<HTMLElement>(`.bx-sortable-list-item[data-item-id="${id}"]`)!;
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(row('a').style.transform).toBe('translateY(60px)');
    expect(row('a').classList).toContain('bx-sortable-list-dragging');
    expect(row('b').style.transform).toBe('translateY(-40px)');
    expect(row('c').style.transform).toBe('');
    const slot = el.querySelector<HTMLElement>('.bx-sortable-list-placeholder')!;
    expect(slot.style.top).toBe('40px');
    expect(slot.style.height).toBe('40px');
    pointer(handle('a'), 'pointerup', 70);
    fixture.detectChanges();
    expect(ids()).toEqual(['b', 'a', 'c']);
    expect(fixture.componentInstance.emitted()).toEqual(['b', 'a', 'c']);
    expect(el.querySelector('.bx-sortable-list-placeholder')).toBeNull();
    expect(row('b').style.transform).toBe('');
  });

  it('takes the drop slot from the boxes measured at grab time, not from rows mid-slide', () => {
    const { fixture, el, handle } = setup();
    arm(el);
    rects(el, [0, 40, 80]);
    pointer(handle('a'), 'pointerdown', 10);
    pointer(handle('a'), 'pointermove', 65);
    fixture.detectChanges();
    const b = () =>
      el.querySelector<HTMLElement>('.bx-sortable-list-item[data-item-id="b"]')!.style.transform;
    expect(b()).toBe('translateY(-40px)');
    // Row b now sits 40 px higher while it slides: its live midpoint (20) must not move the slot back.
    rects(el, [55, 0, 80]);
    pointer(handle('a'), 'pointermove', 62);
    fixture.detectChanges();
    expect(b()).toBe('translateY(-40px)');
  });

  it('ignores a non-primary button and a foreign pointer id', () => {
    const { el, ids, handle } = setup();
    arm(el);
    const secondary = new MouseEvent('pointerdown', { bubbles: true, button: 2 });
    Object.defineProperty(secondary, 'pointerId', { value: 1 });
    handle('a').dispatchEvent(secondary);
    rects(el, [0, 40, 80]);
    pointer(handle('a'), 'pointerdown', 0);
    pointer(handle('a'), 'pointermove', 100, 7);
    expect(ids()).toEqual(['a', 'b', 'c']);
  });
});

@Component({
  imports: [BxSortableList],
  template: `<bx-sortable-list label="Ordine" [items]="items" [labels]="labels" />`,
})
class ItalianHost {
  readonly items = ITEMS;
  readonly labels: Partial<SortableLabels> = {
    reorder: 'Riordina {item}',
    moveUp: 'Sposta {item} su',
    moveDown: 'Sposta {item} giù',
    instructions: 'Spazio afferra, frecce spostano, Spazio rilascia, Esc annulla.',
    grabbed: '{item} afferrato.',
    moved: '{item} in posizione {position} di {count}.',
    dropped: '{item} rilasciato in posizione {position} di {count}.',
    cancelled: 'Annullato. {item} torna in posizione {position} di {count}.',
  };
}

describe('BxSortableList words (F-021-T03)', () => {
  it('takes every word from the consumer, Italian included', () => {
    const fixture = TestBed.createComponent(ItalianHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const grip = el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-handle',
    )!;
    expect(grip.getAttribute('aria-label')).toBe('Riordina Alpha');
    expect(
      el
        .querySelector('.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-move-up')
        ?.getAttribute('aria-label'),
    ).toBe('Sposta Alpha su');
    expect(
      el
        .querySelector('.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-move-down')
        ?.getAttribute('aria-label'),
    ).toBe('Sposta Alpha giù');
    expect(el.textContent).toContain('Spazio afferra');
    const key = (k: string) =>
      grip.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    const status = () => el.querySelector('[role="status"]')!.textContent;
    key(' ');
    fixture.detectChanges();
    expect(status()).toContain('Alpha afferrato.');
    key('ArrowDown');
    fixture.detectChanges();
    expect(status()).toContain('Alpha in posizione 2 di 3.');
    key('Escape');
    fixture.detectChanges();
    expect(status()).toContain('Annullato. Alpha torna in posizione 1 di 3.');
  });
});

@Component({
  imports: [BxSortableList, BxSortableActions],
  template: `
    <bx-sortable-list label="Day 1" [items]="items()" (orderChange)="emitted.set($event)">
      <ng-template bxSortableActions let-item let-i="index">
        <button type="button" class="remove" (click)="removed.set(item.id + '@' + i)">
          Remove {{ item.label }}
        </button>
      </ng-template>
    </bx-sortable-list>
  `,
})
class ActionsHost {
  readonly items = signal<readonly SortableItem[]>(ITEMS);
  readonly emitted = signal<readonly string[] | null>(null);
  readonly removed = signal<string | null>(null);
}

describe('BxSortableList trailing actions (F-007-T04)', () => {
  it('renders the actions template at the end of every row with the item and its index', () => {
    const fixture = TestBed.createComponent(ActionsHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const rows = Array.from(el.querySelectorAll('.bx-sortable-list-item'));
    expect(
      rows.map((r) => r.querySelector('.bx-sortable-list-actions .remove')?.textContent?.trim()),
    ).toEqual(['Remove Alpha', 'Remove Beta', 'Remove Gamma']);
    // after the move buttons, outside the drag handle
    expect(rows[0]!.lastElementChild?.classList.contains('bx-sortable-list-actions')).toBe(true);
    expect(rows[0]!.querySelector('.bx-sortable-list-handle .remove')).toBeNull();
    el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="b"] .remove',
    )!.click();
    expect(fixture.componentInstance.removed()).toBe('b@1');
  });

  it('keeps the actions with their item after a reorder, and a click on one neither grabs nor emits', () => {
    const fixture = TestBed.createComponent(ActionsHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="a"] .bx-sortable-list-move-down',
    )!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toEqual(['b', 'a', 'c']);
    fixture.componentInstance.emitted.set(null);
    el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="a"] .remove',
    )!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.removed()).toBe('a@1');
    expect(fixture.componentInstance.emitted()).toBeNull();
    expect(el.querySelector('.bx-sortable-list-handle[aria-pressed="true"]')).toBeNull();
  });

  it('renders no actions container without the template', () => {
    const { el } = setup();
    expect(el.querySelector('.bx-sortable-list-actions')).toBeNull();
  });
});

@Component({
  imports: [BxSortableList, BxSortableActions],
  template: `
    <bx-sortable-list
      label="Day 1"
      [items]="items()"
      (orderChange)="emitted.set($event)"
      (reorderCancel)="cancelled.set(cancelled() + 1)"
    >
      <ng-template bxSortableActions let-item>
        <button type="button" class="remove" (click)="remove(item.id)">
          Remove {{ item.label }}
        </button>
      </ng-template>
    </bx-sortable-list>
  `,
})
class RemovableHost {
  readonly items = signal<readonly SortableItem[]>(ITEMS);
  readonly emitted = signal<readonly string[] | null>(null);
  readonly cancelled = signal(0);
  remove(id: string): void {
    this.items.set(this.items().filter((item) => item.id !== id));
  }
}

describe('BxSortableList grab and removed rows (F-007-T04 review)', () => {
  function removable() {
    const fixture = TestBed.createComponent(RemovableHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const ids = () =>
      Array.from(el.querySelectorAll('.bx-sortable-list-item')).map((row) =>
        row.getAttribute('data-item-id'),
      );
    const handle = (id: string) =>
      el.querySelector<HTMLButtonElement>(
        `.bx-sortable-list-item[data-item-id="${id}"] .bx-sortable-list-handle`,
      )!;
    const remove = (id: string) =>
      el.querySelector<HTMLButtonElement>(`.bx-sortable-list-item[data-item-id="${id}"] .remove`)!;
    const key = (target: HTMLElement, k: string) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
      );
    return { fixture, el, ids, handle, remove, key };
  }

  it('leaving the grabbed handle for another row action cancels the grab, and removing that row keeps focus off the handle', () => {
    const { fixture, el, ids, handle, remove, key } = removable();
    handle('a').focus();
    key(handle('a'), ' ');
    fixture.detectChanges();
    expect(handle('a').getAttribute('aria-pressed')).toBe('true');

    remove('b').focus();
    fixture.detectChanges();
    expect(fixture.componentInstance.cancelled()).toBe(1);
    expect(handle('a').getAttribute('aria-pressed')).toBe('false');

    remove('b').click();
    fixture.detectChanges();
    expect(ids()).toEqual(['a', 'c']);
    expect(document.activeElement).not.toBe(handle('a'));
    expect(el.querySelector('.bx-sortable-list-handle[aria-pressed="true"]')).toBeNull();
    expect(fixture.componentInstance.cancelled()).toBe(1);
    expect(fixture.componentInstance.emitted()).toBeNull();
  });

  it('removing the grabbed row cancels the grab: reorderCancel emits and no stale grab is left', () => {
    const { fixture, el, ids, handle, key } = removable();
    handle('a').focus();
    key(handle('a'), ' ');
    fixture.detectChanges();
    key(handle('a'), 'ArrowDown');
    fixture.detectChanges();
    expect(ids()).toEqual(['b', 'a', 'c']);

    fixture.componentInstance.remove('a');
    fixture.detectChanges();
    expect(ids()).toEqual(['b', 'c']);
    expect(fixture.componentInstance.cancelled()).toBe(1);
    expect(fixture.componentInstance.emitted()).toBeNull();
    expect(el.querySelector('.bx-sortable-list-handle[aria-pressed="true"]')).toBeNull();

    // the next grab starts clean and drops normally
    handle('c').focus();
    key(handle('c'), ' ');
    fixture.detectChanges();
    key(handle('c'), 'ArrowUp');
    fixture.detectChanges();
    expect(document.activeElement).toBe(handle('c'));
    key(handle('c'), ' ');
    fixture.detectChanges();
    expect(fixture.componentInstance.emitted()).toEqual(['c', 'b']);
    expect(fixture.componentInstance.cancelled()).toBe(1);
  });
});
