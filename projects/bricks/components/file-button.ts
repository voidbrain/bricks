import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { BxButton, type ButtonSize, type ButtonVariant } from './button';
import { FILE_CHECK_LABELS, checkFiles, type FileCheckLabels } from './file-drop';

/** Every word `bx-file-button` shows, in the host's words; English by default. */
export interface FileButtonLabels extends FileCheckLabels {
  /** The button's default text when no content is projected ("Choose file"). */
  choose: string;
}

const LABELS: FileButtonLabels = {
  choose: 'Choose file',
  ...FILE_CHECK_LABELS,
};

/**
 * F-094-T06 (for 🏚️ OpenBando): a file picker as a `bx-button` in all of its variants and sizes, sharing
 * `bx-file-drop`'s checks and refusal words (`checkFiles`). Projected content names the button; empty, it falls back
 * to `labels.choose`. Resets the hidden file input after every pick so the same file counts twice, and keeps focus on
 * the button when the picker closes.
 */
@Component({
  selector: 'bx-file-button',
  imports: [BxButton],
  host: { '[attr.data-block]': "block() ? '' : null" },
  template: `
    <bx-button
      [variant]="variant()"
      [size]="size()"
      [block]="block()"
      [disabled]="disabled()"
      [ariaLabel]="ariaLabel()"
      (pressed)="open(picker)"
    >
      <ng-content>{{ words().choose }}</ng-content>
    </bx-button>
    <input
      #picker
      type="file"
      hidden
      [accept]="accept()"
      [multiple]="multiple()"
      [disabled]="disabled()"
      (change)="onPicked(picker)"
      (cancel)="onCancel()"
    />
    <div role="alert">
      @if (refused().length) {
        <ul class="bx-file-button-refused">
          @for (r of refused(); track r) {
            <li>{{ r.text }}</li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-block;
      max-inline-size: 100%;
    }
    :host([data-block]) {
      display: block;
    }
    .bx-file-button-refused {
      margin: var(--bx-space-1) 0 0;
      padding-inline-start: var(--bx-space-4);
      font-size: var(--bx-font-size-sm);
      color: var(--bx-danger);
      white-space: normal;
      overflow-wrap: anywhere;
    }
  `,
})
export class BxFileButton {
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<ButtonSize | 'lg'>('md');
  readonly block = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>('');
  /** The types taken, as a file input's `accept`: `.json`, `video/*`, `model/gltf-binary`; empty takes any. */
  readonly accept = input('');
  /** The largest file taken, in bytes; null takes any size. */
  readonly maxBytes = input<number | null>(null);
  /** Take several files at once; off by default, taking only the first. */
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<FileButtonLabels>>({});
  /** The files taken from one choice, in their order; never empty. */
  readonly filesChosen = output<File[]>();

  protected readonly words = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly refused = signal<{ text: string }[]>([]);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Puts keyboard focus on the button. */
  focus(): void {
    this.host.querySelector<HTMLButtonElement>('button')?.focus();
  }

  protected open(picker: HTMLInputElement): void {
    if (!this.disabled()) picker.click();
  }

  protected onPicked(picker: HTMLInputElement): void {
    const files = Array.from(picker.files ?? []);
    picker.value = '';
    if (this.disabled()) return;
    // Restore focus before emitting so the button keeps it unless the host moves focus itself.
    this.focus();
    if (!files.length) return;
    const { taken, refused } = checkFiles(files, {
      accept: this.accept(),
      maxBytes: this.maxBytes(),
      multiple: this.multiple(),
      labels: this.words(),
    });
    this.refused.set(refused);
    if (taken.length) this.filesChosen.emit(taken);
  }

  protected onCancel(): void {
    if (!this.disabled()) this.focus();
  }
}
