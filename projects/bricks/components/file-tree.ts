import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { BxIcon } from './icon';
import type { MenuPoint } from './menu';

/**
 * One file or folder in a `bx-file-tree`. A folder whose `children` are undefined has not been loaded yet: opening it
 * emits `opened` so the host can load them (Bricks never reads files).
 */
export interface FileTreeEntry {
  readonly path: string;
  readonly name: string;
  readonly kind: 'file' | 'folder';
  readonly children?: readonly FileTreeEntry[];
}

/** A row asked for its menu: the row's path and where a `bx-menu` opens (its `point`), in viewport pixels. */
export interface FileTreeMenuRequest {
  readonly path: string;
  readonly point: MenuPoint;
}

/** What a row gives to the place it is dropped on: `text`, under the `type` that place asks for. */
export interface FileTreeDrag {
  readonly type: string;
  readonly text: string;
}

/** How long a finger rests on a row to ask for its menu, and how far it may move meanwhile, as in `bx-work-graph`. */
const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 8;

/** `text` cut to `max` characters in the middle, keeping its start and its end (the extension). */
export function truncateMiddle(text: string, max: number): string {
  if (text.length <= max) return text;
  const tail = Math.floor((max - 1) / 2),
    head = max - 1 - tail;
  return text.slice(0, head) + '…' + text.slice(text.length - tail);
}

interface Row {
  readonly entry: FileTreeEntry;
  readonly level: number;
  readonly parent: string | null;
  readonly setSize: number;
  readonly position: number;
}

/**
 * A folder tree (F-006-T10; NERV's Coding page): the ARIA tree pattern with one tab stop. ArrowUp and ArrowDown move
 * through the visible rows, ArrowRight opens a folder or enters it, ArrowLeft closes it or goes to its parent, Home and
 * End jump, Enter and Space select a file or toggle a folder; a click does the same. `[(expanded)]` holds the open
 * folders' paths, `[(selected)]` the selected path; `opened` reports a folder that opens (load its children then).
 * A name longer than `maxName` characters is cut in the middle on screen, with the full name for screen readers and
 * the full path as the row's tooltip.
 * F-006-T29: a right click, Shift+F10, the Menu key or a long press on a row selects it, opens nothing and emits
 * `menuRequest`; the page draws the `bx-menu`, which gives the focus back to the row. While no page listens to
 * `menuRequest`, the browser's own menu shows.
 * F-006-T33: a row that `dragData` gives data for can be dragged out of the tree with the mouse, as a copy; its name is
 * the picture under the pointer. A finger starts no drag, as its long press is the menu's. Dragging has no keyboard
 * form: the page offers the same in the row's menu.
 */
@Component({
  selector: 'bx-file-tree',
  imports: [BxIcon],
  template: `
    <div class="bx-ft" role="tree" [attr.aria-label]="label()" (keydown)="onKey($event)">
      @for (row of rows(); track row.entry.path) {
        @let e = row.entry;
        @let open = isOpen(e);
        <div
          class="bx-ft-row"
          role="treeitem"
          [attr.data-path]="e.path"
          [attr.aria-level]="row.level"
          [attr.aria-setsize]="row.setSize"
          [attr.aria-posinset]="row.position"
          [attr.aria-expanded]="e.kind === 'folder' ? open : null"
          [attr.aria-busy]="e.kind === 'folder' && open && !e.children ? 'true' : null"
          [attr.aria-selected]="selected() === e.path"
          [attr.title]="e.path"
          [tabindex]="e.path === focusPath() ? 0 : -1"
          [class.bx-ft-asks]="listened"
          [class.bx-ft-dragged]="dragged() === e.path"
          [attr.draggable]="dragData()?.(e) ? 'true' : null"
          [style.padding-inline-start]="'calc(' + (row.level - 1) + ' * var(--bx-space-4) + var(--bx-space-1))'"
          (click)="activate(e)"
          (focus)="current.set(e.path)"
          (contextmenu)="contextMenu($event, e.path)"
          (pointerdown)="pressStart($event, e.path)"
          (pointermove)="pressMove($event)"
          (pointerup)="pressEnd()"
          (pointercancel)="pressEnd()"
          (touchend)="touchEnd($event)"
          (dragstart)="dragStart($event, e)"
          (dragend)="dragged.set('')"
        >
          <span class="bx-ft-twisty" aria-hidden="true">
            @if (e.kind === 'folder') {
              <bx-icon [name]="open ? 'chevron-down' : 'chevron-right'" />
            }
          </span>
          <bx-icon [name]="e.kind === 'folder' ? 'folder' : 'docs'" />
          <span class="bx-ft-name" aria-hidden="true">{{ short(e.name) }}</span>
          <span class="bx-sr-only">{{ e.name }}</span>
        </div>
      }
    </div>
    @if (dragData()) {
      <div #picture class="bx-ft-picture" aria-hidden="true"></div>
    }
  `,
  styles: `
    .bx-ft {
      display: flex;
      flex-direction: column;
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    .bx-ft-row {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      min-block-size: 28px;
      padding-inline-end: var(--bx-space-2);
      border-radius: var(--bx-radius);
      white-space: nowrap;
      cursor: pointer;
    }
    /* A long press asks for the menu, so it must not start a text selection. */
    .bx-ft-asks {
      -webkit-user-select: none;
      user-select: none;
    }
    .bx-ft-row:hover {
      background: color-mix(in srgb, var(--bx-listbox-active) 12%, transparent);
    }
    .bx-ft-row[aria-selected='true'] {
      background: color-mix(in srgb, var(--bx-listbox-active) 20%, transparent);
    }
    .bx-ft-row:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-ft-dragged {
      outline: 1px dashed var(--bx-text-muted);
      outline-offset: -1px;
    }
    /* Out of sight, yet drawn: the browser takes the picture of a drag from it. */
    .bx-ft-picture {
      position: fixed;
      inset-block-start: -200vh;
      inset-inline-start: 0;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: 1px solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
      white-space: nowrap;
    }
    .bx-ft-twisty {
      display: inline-flex;
      inline-size: 1.25em;
      color: var(--bx-text-muted);
    }
  `,
})
export class BxFileTree {
  readonly entries = input.required<readonly FileTreeEntry[]>();
  readonly expanded = model<readonly string[]>([]);
  readonly selected = model('');
  readonly label = input('Files');
  readonly maxName = input(32);
  /** What an entry's row gives when it is dragged; null for a row that is not dragged. Without it none is. */
  readonly dragData = input<((entry: FileTreeEntry) => FileTreeDrag | null) | null>(null);
  readonly opened = output<string>();
  readonly menuRequest = output<FileTreeMenuRequest>();

  protected readonly current = signal('');
  /** The path of the row being dragged. */
  protected readonly dragged = signal('');
  private readonly picture = viewChild<ElementRef<HTMLElement>>('picture');
  private byTouch = false;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Whether the page listens to `menuRequest`: `output()` does not say, so its `subscribe` is watched. */
  protected listened = false;
  /** A finger resting on a row, until it asks for the row's menu. */
  private press: { id: number; x: number; y: number; timer: ReturnType<typeof setTimeout> } | null =
    null;
  /** The touch still down has asked: its contextmenu does not ask again, and lifting it is no click. */
  private pressed = false;

  constructor() {
    const subscribe = this.menuRequest.subscribe.bind(this.menuRequest);
    this.menuRequest.subscribe = (listener) => {
      this.listened = true;
      return subscribe(listener);
    };
    inject(DestroyRef).onDestroy(() => this.pressEnd());
  }

  protected readonly rows = computed(() => {
    const open = new Set(this.expanded()),
      rows: Row[] = [];
    const walk = (list: readonly FileTreeEntry[], level: number, parent: string | null) =>
      list.forEach((entry, i) => {
        rows.push({ entry, level, parent, setSize: list.length, position: i + 1 });
        if (entry.kind === 'folder' && open.has(entry.path) && entry.children)
          walk(entry.children, level + 1, entry.path);
      });
    walk(this.entries(), 1, null);
    return rows;
  });

  /** The one row in the tab order: the focused row, else the selected one, else the first. */
  protected readonly focusPath = computed(() => {
    const paths = this.rows().map((r) => r.entry.path);
    return [this.current(), this.selected()].find((p) => paths.includes(p)) ?? paths[0];
  });

  protected isOpen(entry: FileTreeEntry): boolean {
    return entry.kind === 'folder' && this.expanded().includes(entry.path);
  }

  protected short(name: string): string {
    return truncateMiddle(name, this.maxName());
  }

  private setOpen(entry: FileTreeEntry, open: boolean): void {
    if (this.isOpen(entry) === open) return;
    this.expanded.update((list) =>
      open ? [...list, entry.path] : list.filter((p) => p !== entry.path),
    );
    if (open) this.opened.emit(entry.path);
  }

  protected activate(entry: FileTreeEntry): void {
    this.current.set(entry.path);
    if (entry.kind === 'folder') this.setOpen(entry, !this.isOpen(entry));
    else this.selected.set(entry.path);
  }

  private rowElement(path: string): HTMLElement | null {
    return this.host.nativeElement.querySelector(`[data-path="${CSS.escape(path)}"]`);
  }

  private focus(path: string): void {
    this.current.set(path);
    // After the rows render, so a row that just appeared can take focus.
    queueMicrotask(() => this.rowElement(path)?.focus());
  }

  /** Selects the row and asks for its menu. The row takes the focus first: `bx-menu` gives it back there. */
  private ask(path: string, point: MenuPoint): void {
    this.rowElement(path)?.focus();
    this.selected.set(path);
    this.menuRequest.emit({ path, point });
  }

  protected contextMenu(event: MouseEvent, path: string): void {
    if (!this.listened) return;
    event.preventDefault();
    if (this.pressed) return;
    // The browser's own long press came first: the finger is still down.
    this.pressed = this.press !== null;
    this.pressEnd();
    this.ask(path, { x: event.clientX, y: event.clientY });
  }

  protected pressStart(event: PointerEvent, path: string): void {
    this.pressEnd();
    this.pressed = false;
    this.dragged.set('');
    this.byTouch = event.pointerType === 'touch';
    if (!this.listened || event.pointerType !== 'touch') return;
    const { pointerId: id, clientX: x, clientY: y } = event;
    const timer = setTimeout(() => {
      this.press = null;
      this.pressed = true;
      this.ask(path, { x, y });
    }, LONG_PRESS_MS);
    this.press = { id, x, y, timer };
  }

  protected pressMove(event: PointerEvent): void {
    const p = this.press;
    if (
      p?.id === event.pointerId &&
      Math.hypot(event.clientX - p.x, event.clientY - p.y) > LONG_PRESS_SLOP
    )
      this.pressEnd();
  }

  protected pressEnd(): void {
    if (this.press) clearTimeout(this.press.timer);
    this.press = null;
  }

  /** Lifting the finger after a long press sends no click: it would open the folder and take the menu's focus. */
  protected touchEnd(event: Event): void {
    if (this.pressed) event.preventDefault();
  }

  protected dragStart(event: DragEvent, entry: FileTreeEntry): void {
    const data = this.dragData()?.(entry);
    if (!data || !event.dataTransfer) return;
    if (this.byTouch) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData(data.type, data.text);
    event.dataTransfer.effectAllowed = 'copy';
    const picture = this.picture()!.nativeElement;
    picture.textContent = this.short(entry.name);
    event.dataTransfer.setDragImage(picture, 0, 0);
    this.dragged.set(entry.path);
  }

  protected onKey(event: KeyboardEvent): void {
    const rows = this.rows();
    const at = rows.findIndex((r) => r.entry.path === this.focusPath());
    const row = rows[at];
    if (!row) return;
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      if (!this.listened) return;
      event.preventDefault();
      const box = this.rowElement(row.entry.path)!.getBoundingClientRect();
      this.ask(row.entry.path, { x: box.left, y: box.bottom });
      return;
    }
    const go = (i: number) =>
      this.focus(rows[Math.max(0, Math.min(rows.length - 1, i))]!.entry.path);
    const e = row.entry;
    switch (event.key) {
      case 'ArrowDown':
        go(at + 1);
        break;
      case 'ArrowUp':
        go(at - 1);
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(rows.length - 1);
        break;
      case 'ArrowRight':
        if (e.kind !== 'folder') return;
        if (!this.isOpen(e)) this.setOpen(e, true);
        else if (rows[at + 1]?.parent === e.path) go(at + 1);
        break;
      case 'ArrowLeft':
        if (this.isOpen(e)) this.setOpen(e, false);
        else if (row.parent) this.focus(row.parent);
        break;
      case 'Enter':
      case ' ':
        this.activate(e);
        break;
      default:
        return;
    }
    event.preventDefault();
  }
}
