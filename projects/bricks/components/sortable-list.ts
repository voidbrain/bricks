import {
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChild,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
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

/** A row's place in the list's layout, unmoved by any drag transform, relative to the list's top. */
interface SlotBox {
  top: number;
  bottom: number;
}

/**
 * The insertion index among the other rows for a pointer at `y` (relative to the list's top), from their layout
 * boxes measured once when the drag starts, so a row still sliding never moves the boundary back (F-022, NERV B-206).
 */
function dropSlot(others: readonly SlotBox[], y: number): number {
  const i = others.findIndex((b) => y < (b.top + b.bottom) / 2);
  return i === -1 ? others.length : i;
}

/**
 * How far each other row moves while `dragged` is held over position `to` (an index among the other rows): the
 * rows between its slot and `to` shift by its height to open the gap where it will land (F-022, NERV B-197).
 */
function gapShifts(
  ids: readonly string[],
  dragged: string,
  to: number,
  height: number,
): Record<string, number> {
  const from = ids.indexOf(dragged);
  const shifts: Record<string, number> = {};
  ids
    .filter((id) => id !== dragged)
    .forEach((id, k) => {
      const was = k < from ? k : k + 1;
      const now = k < to ? k : k + 1;
      shifts[id] = (now - was) * height;
    });
  return shifts;
}

/**
 * Where the dragged row lands, relative to the list's top: the top of the row it goes before when it moves up, else
 * just under the row it goes after once that row slid up by the dragged row's height (F-022, NERV B-206).
 */
function landingTop(
  others: readonly SlotBox[],
  from: number,
  to: number,
  draggedTop: number,
  draggedHeight: number,
): number {
  if (to === from) return draggedTop;
  if (to < from) return others[to]!.top;
  return others[to - 1]!.bottom - draggedHeight;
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

/** What a `bxSortableActions` template gets for each row: the item and its place in the current order. */
export interface SortableActionsContext {
  readonly $implicit: SortableItem;
  readonly index: number;
}

/**
 * F-007-T04: marks an `ng-template` as the trailing actions of every `bx-sortable-list` row, after the move buttons:
 * `<ng-template bxSortableActions let-item>`. The actions are the consumer's own buttons, outside the drag handle.
 */
@Directive({ selector: 'ng-template[bxSortableActions]' })
export class BxSortableActions {
  readonly template = inject<TemplateRef<SortableActionsContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: BxSortableActions,
    _ctx: unknown,
  ): _ctx is SortableActionsContext {
    return true;
  }
}

let nextSortableId = 0;

/**
 * F-015-T01: a list the user reorders by pointer or touch drag, by move up/down buttons, or by a keyboard grab
 * (Space grabs, arrows move, Space drops, Escape cancels). While a row is dragged it follows the pointer above
 * the others, the rows it passes slide to open the gap, and a dashed placeholder marks where it will land; the order
 * changes on the drop (F-022-T01, ported from 𖣂 NERV's list). Every move is announced in a polite live region;
 * `orderChange` carries the ids in the new order and `reorderCancel` reports a cancelled grab. Nothing is persisted:
 * the consumer decides what a reorder does.
 */
@Component({
  selector: 'bx-sortable-list',
  imports: [BxIcon, NgTemplateOutlet],
  template: `
    <ul class="bx-sortable-list-list" [attr.aria-label]="label()">
      @for (item of rows(); track item.id; let i = $index) {
        <li
          class="bx-sortable-list-item"
          part="item"
          [class.bx-sortable-list-active]="item.id === grabbed() || item.id === dragging()"
          [class.bx-sortable-list-dragging]="item.id === dragging()"
          [class.bx-sortable-list-shifting]="dragging() !== null && item.id !== dragging()"
          [style.transform]="transformOf(item.id)"
          [attr.data-item-id]="item.id"
        >
          <button
            type="button"
            class="bx-sortable-list-handle"
            part="handle"
            [attr.aria-label]="say('reorder', item.id)"
            [attr.aria-pressed]="item.id === grabbed()"
            [attr.aria-describedby]="instructionsId"
            (keydown)="onHandleKey($event, item.id)"
            (focusout)="onHandleFocusOut($event, item.id)"
            (pointerdown)="onPointerDown($event, item.id)"
            (pointermove)="onPointerMove($event)"
            (pointerup)="onPointerUp($event)"
            (pointercancel)="onPointerCancel()"
          >
            <bx-icon name="menu" />
          </button>
          <span class="bx-sortable-list-text">
            <span class="bx-sortable-list-label">{{ item.label }}</span>
            @if (item.detail) {
              <span class="bx-sortable-list-detail">{{ item.detail }}</span>
            }
          </span>
          <button
            type="button"
            class="bx-sortable-list-move bx-sortable-list-move-up"
            [attr.aria-label]="say('moveUp', item.id)"
            [disabled]="i === 0"
            (click)="moveBy(item.id, -1)"
          >
            <bx-icon name="chevron-up" />
          </button>
          <button
            type="button"
            class="bx-sortable-list-move bx-sortable-list-move-down"
            [attr.aria-label]="say('moveDown', item.id)"
            [disabled]="i === rows().length - 1"
            (click)="moveBy(item.id, 1)"
          >
            <bx-icon name="chevron-down" />
          </button>
          @if (actions(); as a) {
            <span class="bx-sortable-list-actions" part="actions">
              <ng-container
                *ngTemplateOutlet="a.template; context: { $implicit: item, index: i }"
              />
            </span>
          }
        </li>
      }
    </ul>
    @if (placeholder(); as p) {
      <div
        class="bx-sortable-list-placeholder"
        aria-hidden="true"
        [style.top.px]="p.top"
        [style.height.px]="p.height"
      ></div>
    }
    <p class="bx-sr-only" [id]="instructionsId">{{ words().instructions }}</p>
    <div class="bx-sr-only" role="status" aria-live="polite">{{ announcement() }}</div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
    }
    /* Where the dragged row lands, the size of the row, under the row that follows the pointer. */
    .bx-sortable-list-placeholder {
      position: absolute;
      inset-inline: 0;
      box-sizing: border-box;
      border: var(--bx-line-width) dashed var(--bx-sortable-active);
      border-radius: var(--bx-radius);
      background: color-mix(in srgb, var(--bx-sortable-active) 8%, transparent);
      pointer-events: none;
    }
    .bx-sortable-list-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: var(--bx-sortable-gap);
    }
    .bx-sortable-list-item {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-sortable-border);
      border-radius: var(--bx-radius);
      background: var(--bx-sortable-item-bg);
      transition: border-color var(--bx-duration-fast) var(--bx-easing-standard);
    }
    .bx-sortable-list-item.bx-sortable-list-active {
      border-color: var(--bx-sortable-active);
      background: color-mix(in srgb, var(--bx-sortable-active) 12%, var(--bx-sortable-item-bg));
    }
    /* The dragged row follows the pointer above the others; the others slide to open the gap. */
    .bx-sortable-list-item.bx-sortable-list-dragging {
      position: relative;
      z-index: 1;
      box-shadow: 0 4px 12px color-mix(in srgb, var(--bx-text) 25%, transparent);
      transition: none;
    }
    .bx-sortable-list-item.bx-sortable-list-shifting {
      transition: transform var(--bx-duration-fast) var(--bx-easing-standard);
    }
    .bx-sortable-list-handle {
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
    .bx-sortable-list-handle[aria-pressed='true'] {
      color: var(--bx-sortable-active);
      cursor: grabbing;
    }
    .bx-sortable-list-text {
      flex: 1;
      min-inline-size: 0;
      display: grid;
      gap: 2px;
    }
    .bx-sortable-list-label {
      font-weight: var(--bx-font-weight-medium);
      overflow-wrap: anywhere;
    }
    .bx-sortable-list-detail {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-sortable-list-move {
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
    .bx-sortable-list-actions {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-sortable-list-move:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-sortable-list-item,
      .bx-sortable-list-item.bx-sortable-list-shifting {
        transition: none;
      }
    }
  `,
})
export class BxSortableList {
  readonly items = input.required<readonly SortableItem[]>();
  readonly label = input.required<string>();
  readonly labels = input<Partial<SortableLabels>>({});
  /** F-007-T04: the consumer's trailing actions for every row, from a `bxSortableActions` template. */
  protected readonly actions = contentChild(BxSortableActions);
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
  /** How far the dragged row has moved from its slot, so it stays under the pointer. */
  private readonly dragOffset = signal(0);
  /** How far each other row slides out of the way during a pointer drag. */
  private readonly shifts = signal<Record<string, number>>({});
  protected readonly placeholder = signal<{ top: number; height: number } | null>(null);
  /** The dragged row's height plus the list gap: how far a passed row slides. */
  private dragHeight = 0;
  /** Where in the row the pointer grabbed it. */
  private grabInRow = 0;
  private dropAt = -1;
  /** The other rows' layout boxes and the dragged row's, relative to the host, measured when the drag starts. */
  private slots: SlotBox[] = [];
  private draggedBox: SlotBox = { top: 0, bottom: 0 };

  private grabStart: readonly string[] | null = null;
  /** The grabbed id whose handle a keyboard move or cancel just re-rendered; its focus returns after the render. */
  private refocus: string | null = null;
  private dragStart: readonly string[] | null = null;
  private dragPointer = -1;

  constructor() {
    // Moving a row by keyboard can drop the browser's focus; its handle gets it back after the render. Any other
    // change of order (a row the consumer removed, new items) leaves the focus where the user put it.
    afterRenderEffect({
      write: () => {
        this.order();
        const id = this.refocus;
        this.refocus = null;
        if (id === null) return;
        const handle = this.host.querySelector<HTMLElement>(
          `[data-item-id="${CSS.escape(id)}"] .bx-sortable-list-handle`,
        );
        if (handle && this.host.ownerDocument.activeElement !== handle) handle.focus();
      },
    });
    // The grabbed row left the items: its grab ends as a cancel, with nothing left to announce.
    effect(() => {
      const ids = this.items().map((item) => item.id);
      const id = untracked(this.grabbed);
      if (id === null || ids.includes(id)) return;
      this.grabbed.set(null);
      this.grabStart = null;
      this.refocus = null;
      this.reorderCancel.emit();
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
      if (this.applyMove(id, event.key === 'ArrowUp' ? -1 : 1)) this.refocus = id;
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (this.grabStart?.some((value, i) => value !== this.order()[i])) this.refocus = id;
      this.cancelGrab(id);
    }
  }

  /** Focus leaving the grabbed handle (Tab to a row action, a click elsewhere) cancels the grab. */
  protected onHandleFocusOut(event: FocusEvent, id: string): void {
    if (this.grabbed() !== id || this.refocus === id) return;
    const to = event.relatedTarget as Node | null;
    if (to && (event.currentTarget as HTMLElement).contains(to)) return;
    this.cancelGrab(id);
  }

  private cancelGrab(id: string): void {
    this.grabbed.set(null);
    const start = this.grabStart;
    this.grabStart = null;
    this.cancel(id, start);
  }

  protected onPointerDown(event: PointerEvent, id: string): void {
    if (this.dragging() !== null || event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.dragPointer = event.pointerId;
    this.dragStart = [...this.order()];
    const rows = Array.from(this.host.querySelectorAll<HTMLElement>('.bx-sortable-list-item'));
    const row = (event.currentTarget as HTMLElement).closest<HTMLElement>(
      '.bx-sortable-list-item',
    )!;
    const rect = row.getBoundingClientRect();
    this.grabInRow = event.clientY - rect.top;
    this.dropAt = this.order().indexOf(id);
    const at = rows.indexOf(row);
    const next = rows[at + 1] ?? rows[at - 1];
    this.dragHeight = next ? Math.abs(next.getBoundingClientRect().top - rect.top) : rect.height;
    const origin = this.host.getBoundingClientRect().top;
    const boxOf = (r: HTMLElement): SlotBox => {
      const b = r.getBoundingClientRect();
      return { top: b.top - origin, bottom: b.bottom - origin };
    };
    this.slots = rows.filter((r) => r !== row).map(boxOf);
    this.draggedBox = boxOf(row);
    this.shifts.set({});
    this.dragOffset.set(0);
    this.dragging.set(id);
  }

  protected onPointerMove(event: PointerEvent): void {
    const id = this.dragging();
    if (id === null || event.pointerId !== this.dragPointer) return;
    const origin = this.host.getBoundingClientRect().top;
    this.dragOffset.set(event.clientY - this.grabInRow - origin - this.draggedBox.top);
    // The insertion index counts only the other rows, from their boxes at grab time.
    const to = dropSlot(this.slots, event.clientY - origin);
    if (to === this.dropAt && this.placeholder()) return;
    this.dropAt = to;
    this.shifts.set(gapShifts(this.order(), id, to, this.dragHeight));
    const height = this.draggedBox.bottom - this.draggedBox.top;
    const from = this.order().indexOf(id);
    this.placeholder.set({
      top: landingTop(this.slots, from, to, this.draggedBox.top, height),
      height,
    });
    this.announcement.set(this.say('moved', id, to + 1, this.order().length));
  }

  protected onPointerUp(event: PointerEvent): void {
    const id = this.dragging();
    if (id === null || event.pointerId !== this.dragPointer) return;
    const to = this.dropAt;
    this.endDrag();
    const start = this.dragStart;
    this.dragStart = null;
    this.applyMove(id, to - this.order().indexOf(id));
    this.commit(id, start);
  }

  protected onPointerCancel(): void {
    const id = this.dragging();
    if (id === null) return;
    this.endDrag();
    const start = this.dragStart;
    this.dragStart = null;
    this.cancel(id, start);
  }

  protected transformOf(id: string): string | null {
    if (id === this.dragging()) return `translateY(${this.dragOffset()}px)`;
    const shift = this.shifts()[id];
    return shift ? `translateY(${shift}px)` : null;
  }

  private endDrag(): void {
    this.dragging.set(null);
    this.dragPointer = -1;
    this.dragOffset.set(0);
    this.shifts.set({});
    this.placeholder.set(null);
    this.slots = [];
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
