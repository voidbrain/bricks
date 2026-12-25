import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';

/** Why a file was refused by `bx-file-drop` or `bx-file-button`, after its name; English by default. */
export interface FileCheckLabels {
  /** Why a file of a type outside `accept` was refused, after its name. */
  wrongType: string;
  /** Why a file over `maxBytes` was refused, after its name. */
  tooLarge: string;
  /** Why a file after the first was refused when `multiple` is off, after its name. */
  onlyOne: string;
}

export const FILE_CHECK_LABELS: FileCheckLabels = {
  wrongType: 'not an accepted type',
  tooLarge: 'larger than the limit',
  onlyOne: 'only one file is taken',
};

export interface FileCheckOptions {
  accept: string;
  maxBytes: number | null;
  multiple: boolean;
  labels: FileCheckLabels;
}

export interface FileCheckResult {
  taken: File[];
  refused: { text: string }[];
}

/** Every word `bx-file-drop` shows, in the host's words; English by default. */
export interface FileDropLabels extends FileCheckLabels {
  /** The zone's prompt ("Drop files here"). */
  prompt: string;
  /** The choose button ("Choose files"). */
  choose: string;
  /** A muted line under the prompt, such as the types and size taken; empty shows nothing. */
  hint: string;
}

const LABELS: FileDropLabels = {
  prompt: 'Drop files here',
  choose: 'Choose files',
  hint: '',
  ...FILE_CHECK_LABELS,
};

let nextId = 0;

/** True when `file` matches one entry of an `accept` list: `.ext`, `type/*` or an exact type; an empty list takes any. */
function accepts(accept: string, file: File): boolean {
  const entries = accept
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return (
    entries.length === 0 ||
    entries.some((e) =>
      e.startsWith('.')
        ? name.endsWith(e)
        : e.endsWith('/*')
          ? type.startsWith(e.slice(0, -1))
          : type === e,
    )
  );
}

/**
 * Splits `files` into accepted files and refusal lines (`"<name>: <reason>"`), shared by `bx-file-drop` and
 * `bx-file-button` (F-094-T06). Each refusal is a fresh object so a repeated refusal is announced again.
 */
export function checkFiles(files: readonly File[], options: FileCheckOptions): FileCheckResult {
  const taken: File[] = [];
  const refused: { text: string }[] = [];
  const refuse = (file: File, reason: string) => refused.push({ text: `${file.name}: ${reason}` });
  for (const file of files) {
    if (!accepts(options.accept, file)) refuse(file, options.labels.wrongType);
    else if (options.maxBytes !== null && file.size > options.maxBytes)
      refuse(file, options.labels.tooLarge);
    else if (taken.length && !options.multiple) refuse(file, options.labels.onlyOne);
    else taken.push(file);
  }
  return { taken, refused };
}

/**
 * F-043-T01 (for 🏗️ Blueprints:F-004-T02): a zone that takes files dropped on it or chosen with a native file picker,
 * with the same check and the same `filesChosen` either way. An `accept` list and a `maxBytes` limit refuse a file
 * with its name and the reason, announced; the rest are emitted. The picker opens from a real button, so the keyboard
 * and screen readers reach it; the picker is cleared after each choice, so the same file can be chosen again.
 * With `multiple` off the first accepted file is taken and the others are refused as such.
 * `disabled` keeps the button focusable (aria-disabled) but opens nothing and takes no drop.
 */
@Component({
  selector: 'bx-file-drop',
  template: `
    <div
      class="bx-file-drop"
      [class.bx-dragging]="dragging()"
      [class.bx-disabled]="disabled()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      @if (words().prompt) {
        <p class="bx-file-drop-prompt">{{ words().prompt }}</p>
      }
      @if (words().hint) {
        <p class="bx-file-drop-hint" [id]="hintId">{{ words().hint }}</p>
      }
      <button
        #choose
        type="button"
        class="bx-file-drop-choose"
        [attr.aria-disabled]="disabled() || null"
        [attr.aria-describedby]="words().hint ? hintId : null"
        (click)="open(picker)"
      >
        {{ words().choose }}
      </button>
      <input
        #picker
        type="file"
        hidden
        [accept]="accept()"
        [multiple]="multiple()"
        (change)="onPicked(picker)"
      />
    </div>
    <div role="alert">
      @if (refused().length) {
        <ul class="bx-file-drop-refused">
          @for (r of refused(); track r) {
            <li>{{ r.text }}</li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .bx-file-drop {
      display: grid;
      justify-items: center;
      gap: var(--bx-space-2);
      padding: var(--bx-space-4);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      text-align: center;
    }
    .bx-file-drop.bx-dragging {
      border-style: solid;
      border-color: var(--bx-accent);
    }
    .bx-file-drop p {
      margin: 0;
    }
    .bx-file-drop-hint {
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text-muted);
    }
    .bx-file-drop-choose {
      min-block-size: 36px;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font: inherit;
      font-weight: var(--bx-font-weight-medium);
      cursor: pointer;
    }
    .bx-disabled .bx-file-drop-choose {
      color: var(--bx-text-muted);
      cursor: not-allowed;
    }
    .bx-file-drop-refused {
      margin: var(--bx-space-2) 0 0;
      padding-inline-start: var(--bx-space-4);
      font-size: var(--bx-font-size-sm);
      color: var(--bx-danger);
    }
  `,
})
export class BxFileDrop {
  /** The types taken, as a file input's `accept`: `.stl`, `image/*`, `model/gltf-binary`; empty takes any. */
  readonly accept = input('');
  /** The largest file taken, in bytes; null takes any size. */
  readonly maxBytes = input<number | null>(null);
  /** Take several files at once; off takes only the first. */
  readonly multiple = input(true);
  readonly disabled = input(false);
  readonly labels = input<Partial<FileDropLabels>>({});
  /** The files taken from one drop or one choice, in their order; never empty. */
  readonly filesChosen = output<File[]>();

  protected readonly words = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly dragging = signal(false);
  /**
   * One line per file refused by the last drop or choice: its name and the reason. New objects each time, so the
   * alert's lines are drawn again and a repeated refusal is announced again.
   */
  protected readonly refused = signal<{ text: string }[]>([]);
  protected readonly hintId = `bx-file-drop-${nextId++}-hint`;

  private readonly chooseButton = viewChild.required<ElementRef<HTMLButtonElement>>('choose');

  /** Puts keyboard focus on the choose button (F-063-T01: where the photo strip sends focus after its last photo). */
  focus(): void {
    this.chooseButton().nativeElement.focus();
  }

  protected open(picker: HTMLInputElement): void {
    if (!this.disabled()) picker.click();
  }

  protected onPicked(picker: HTMLInputElement): void {
    const files = Array.from(picker.files ?? []);
    picker.value = '';
    if (files.length) this.take(files);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (this.disabled()) {
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
      return;
    }
    this.dragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    const to = event.relatedTarget as Node | null;
    if (!to || !(event.currentTarget as HTMLElement).contains(to)) this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (!this.disabled() && files.length) this.take(files);
  }

  private take(files: File[]): void {
    const { taken, refused } = checkFiles(files, {
      accept: this.accept(),
      maxBytes: this.maxBytes(),
      multiple: this.multiple(),
      labels: this.words(),
    });
    this.refused.set(refused);
    if (taken.length) this.filesChosen.emit(taken);
  }
}
