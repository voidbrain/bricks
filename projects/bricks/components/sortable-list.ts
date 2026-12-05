import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { BxIcon } from './icon';

export interface SortableItem {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
}

/** The ids with the item at `from` moved to `to` (clamped); the same array when nothing moves. */
export function moveItem(ids: readonly string[], from: number, to: number): readonly string[] {
  if (from < 0 || from >= ids.length) return ids;
  const target = Math.max(0, Math.min(ids.length - 1, to));
  if (target === from) return ids;
  const next = [...ids];
  const [id] = next.splice(from, 1);
  next.splice(target, 0, id!);
  return next;
}

/**
 * The list's words (F-021-T03); English defaults, the consumer passes its own. `{item}` is the item's label,
 * `{position}` and `{count}` its new place and the length of the list.
 */
export interface SortableLabels {
  reorder: string;
  moveUp: string;
  moveDown: string;
  instructions: string;
  grabbed: string;
  moved: string;
  dropped: string;
  cancelled: string;
}

const ENGLISH: SortableLabels = {
  reorder: 'Reorder {item}',
  moveUp: 'Move {item} up',
  moveDown: 'Move {item} down',
  instructions: 'Press Space to grab, arrow keys to move, Space to drop, Escape to cancel.',
  grabbed: '{item} grabbed. Arrow keys move it, Space drops it, Escape cancels.',
  moved: '{item} moved to position {position} of {count}.',
  dropped: '{item} dropped at position {position} of {count}.',
  cancelled: 'Reorder cancelled. {item} returned to position {position} of {count}.',
};

let nextSortableId = 0;

/**
 * F-015-T01: a list the user reorders by pointer or touch drag, by move up/down buttons, or by a keyboard grab
 * (Space grabs, arrows move, Space drops, Escape cancels). Every move is announced in a polite live region;
 * `orderChange` carries the ids in the new order and `reorderCancel` reports a cancelled grab. Nothing is persisted:
 * the consumer decides what a reorder does.
 */
@Component({
  selector: 'bx-sortable-list',
  imports: [BxIcon],
  template: `
    <ul class="list" [attr.aria-label]="label()">
      @for (item of rows(); track item.id; let i = $index) {
        <li
          class="item"
          part="item"
          [class.active]="item.id === grabbed() || item.id === dragging()"
          [attr.data-item-id]="item.id"
        >
          <button
            type="button"
            class="handle"
            part="handle"
            [attr.aria-label]="say('reorder', item.id)"
            [attr.aria-pressed]="item.id === grabbed()"
            [attr.aria-describedby]="instructionsId"
            (keydown)="onHandleKey($event, item.id)"
            (pointerdown)="onPointerDown($event, item.id)"
            (pointermove)="onPointerMove($event)"
            (pointerup)="onPointerUp($event)"
            (pointercancel)="onPointerCancel()"
          >
            <bx-icon name="menu" />
          </button>
          <span class="text">
            <span class="label">{{ item.label }}</span>
            @if (item.detail) {
              <span class="detail">{{ item.detail }}</span>
            }
          </span>
          <button
            type="button"
            class="move move-up"
            [attr.aria-label]="say('moveUp', item.id)"
            [disabled]="i === 0"
            (click)="moveBy(item.id, -1)"
          >
            <bx-icon name="chevron-up" />
          </button>
          <button
            type="button"
            class="move move-down"
            [attr.aria-label]="say('moveDown', item.id)"
            [disabled]="i === rows().length - 1"
            (click)="moveBy(item.id, 1)"
          >
            <bx-icon name="chevron-down" />
          </button>
        </li>
      }
    </ul>
    <p class="bx-sr-only" [id]="instructionsId">{{ words().instructions }}</p>
    <div class="bx-sr-only" role="status" aria-live="polite">{{ announcement() }}</div>
  `,
  styles: `
    :host {
      display: block;
    }
    .list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: var(--bx-sortable-gap);
    }
    .item {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-sortable-border);
      border-radius: var(--bx-radius);
      background: var(--bx-sortable-item-bg);
      transition: border-color var(--bx-duration-fast) var(--bx-easing-standard);
    }
    .item.active {
      border-color: var(--bx-sortable-active);
      background: color-mix(in srgb, var(--bx-sortable-active) 12%, var(--bx-sortable-item-bg));
    }
    .handle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-block-size: 24px;
      min-inline-size: 24px;
      padding: var(--bx-space-1);
      border: 0;
      border-radius: var(--bx-radius-sm);
      background: transparent;
      color: var(--bx-text-muted);
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .handle[aria-pressed='true'] {
      color: var(--bx-sortable-active);
      cursor: grabbing;
    }
    .text {
      flex: 1;
      min-inline-size: 0;
      display: grid;
      gap: 2px;
    }
    .label {
      font-weight: var(--bx-font-weight-medium);
      overflow-wrap: anywhere;
    }
    .detail {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .move {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-block-size: 24px;
      min-inline-size: 24px;
      padding: var(--bx-control-padding-sm);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      cursor: pointer;
    }
    .move:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    @media (prefers-reduced-motion: reduce) {
      .item {
        transition: none;
      }
    }
  `,
})
export class BxSortableList {
  readonly items = input.required<readonly SortableItem[]>();
  readonly label = input.required<string>();
  readonly labels = input<Partial<SortableLabels>>({});
  /** The ids in the new order, on a committed move; the consumer decides what to do with them. */
  readonly orderChange = output<readonly string[]>();
  /** A grab (keyboard) or drag (pointer) was cancelled and the order returned to what it was. */
  readonly reorderCancel = output<void>();

  protected readonly words = computed<SortableLabels>(() => ({ ...ENGLISH, ...this.labels() }));
  protected readonly instructionsId = `bx-sortable-${nextSortableId++}-instructions`;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly order = linkedSignal({
    source: this.items,
    computation: (items): readonly string[] => items.map((item) => item.id),
  });
  protected readonly rows = computed(() => {
    const byId = new Map(this.items().map((item) => [item.id, item]));
    return this.order().map((id) => byId.get(id)!);
  });
  protected readonly grabbed = signal<string | null>(null);
  protected readonly dragging = signal<string | null>(null);
  protected readonly announcement = signal('');

  private grabStart: readonly string[] | null = null;
  private dragStart: readonly string[] | null = null;
  private dragPointer = -1;

  constructor() {
    // Moving a row can drop the browser's focus; the grab keeps its handle focused across moves.
    afterRenderEffect({
      write: () => {
        const id = this.grabbed();
        const count = this.order().length;
        if (id === null || count === 0) return;
        const handle = this.host.querySelector<HTMLElement>(
          `[data-item-id="${CSS.escape(id)}"] .handle`,
        );
        if (handle && this.host.ownerDocument.activeElement !== handle) handle.focus();
      },
    });
  }

  protected moveBy(id: string, delta: number): void {
    if (this.applyMove(id, delta)) this.orderChange.emit(this.order());
  }

  protected onHandleKey(event: KeyboardEvent, id: string): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (this.grabbed() === id) {
        this.grabbed.set(null);
        const start = this.grabStart;
        this.grabStart = null;
        this.commit(id, start);
      } else {
        this.grabStart = [...this.order()];
        this.grabbed.set(id);
        this.announcement.set(this.say('grabbed', id));
      }
      return;
    }
    if (this.grabbed() !== id) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.applyMove(id, event.key === 'ArrowUp' ? -1 : 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.grabbed.set(null);
      const start = this.grabStart;
      this.grabStart = null;
      this.cancel(id, start);
    }
  }

  protected onPointerDown(event: PointerEvent, id: string): void {
    if (this.dragging() !== null || event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.dragPointer = event.pointerId;
    this.dragStart = [...this.order()];
    this.dragging.set(id);
  }

  protected onPointerMove(event: PointerEvent): void {
    const id = this.dragging();
    if (id === null || event.pointerId !== this.dragPointer) return;
    const rows = Array.from(this.host.querySelectorAll<HTMLElement>('.item'));
    const dragged = rows.find((row) => row.dataset['itemId'] === id);
    if (!dragged) return;
    // The insertion index counts only the other rows: the dragged row keeps its old slot until it moves.
    const others = rows.filter((row) => row !== dragged);
    let to = others.length;
    for (let i = 0; i < others.length; i++) {
      const box = others[i]!.getBoundingClientRect();
      if (event.clientY < box.top + box.height / 2) {
        to = i;
        break;
      }
    }
    if (to !== this.order().indexOf(id)) this.applyMove(id, to - this.order().indexOf(id));
  }

  protected onPointerUp(event: PointerEvent): void {
    const id = this.dragging();
    if (id === null || event.pointerId !== this.dragPointer) return;
    this.dragging.set(null);
    this.dragPointer = -1;
    const start = this.dragStart;
    this.dragStart = null;
    this.commit(id, start);
  }

  protected onPointerCancel(): void {
    const id = this.dragging();
    if (id === null) return;
    this.dragging.set(null);
    this.dragPointer = -1;
    const start = this.dragStart;
    this.dragStart = null;
    this.cancel(id, start);
  }

  private applyMove(id: string, delta: number): boolean {
    const order = this.order();
    const from = order.indexOf(id);
    const to = Math.max(0, Math.min(order.length - 1, from + delta));
    const next = moveItem(order, from, to);
    if (next === order) return false;
    this.order.set(next);
    this.announcement.set(this.say('moved', id, to + 1, next.length));
    return true;
  }

  private commit(id: string, start: readonly string[] | null): void {
    const order = this.order();
    if (start && start.some((value, i) => value !== order[i])) this.orderChange.emit(order);
    this.announcement.set(this.say('dropped', id, order.indexOf(id) + 1, order.length));
  }

  private cancel(id: string, start: readonly string[] | null): void {
    const order = start ?? this.order();
    this.order.set(order);
    this.reorderCancel.emit();
    this.announcement.set(this.say('cancelled', id, order.indexOf(id) + 1, order.length));
  }

  /** One of the list's words with the item's label, position and count filled in. */
  protected say(
    word: Exclude<keyof SortableLabels, 'instructions'>,
    id: string,
    position = 0,
    count = 0,
  ): string {
    const label = this.items().find((item) => item.id === id)!.label;
    // the label last, through a function: its own text is never read as a placeholder or a `$` pattern
    return this.words()
      [word].replaceAll('{position}', String(position))
      .replaceAll('{count}', String(count))
      .replaceAll('{item}', () => label);
  }
}
