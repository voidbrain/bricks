import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { BxIcon } from './icon';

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
          [style.padding-inline-start]="'calc(' + (row.level - 1) + ' * var(--bx-space-4) + var(--bx-space-1))'"
          (click)="activate(e)"
          (focus)="current.set(e.path)"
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
  readonly opened = output<string>();

  protected readonly current = signal('');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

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

  private focus(path: string): void {
    this.current.set(path);
    // After the rows render, so a row that just appeared can take focus.
    queueMicrotask(() =>
      this.host.nativeElement
        .querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)
        ?.focus(),
    );
  }

  protected onKey(event: KeyboardEvent): void {
    const rows = this.rows();
    const at = rows.findIndex((r) => r.entry.path === this.focusPath());
    const row = rows[at];
    if (!row) return;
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
