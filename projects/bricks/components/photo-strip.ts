import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  output,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { BxFileDrop, type FileDropLabels } from './file-drop';
import { BxSpinner } from './spinner';

/** One photo of a `bx-photo-strip`: its id (emitted on Remove), its image URL and its alt text. */
export interface PhotoStripPhoto {
  id: string;
  src: string;
  alt: string;
  /** The Remove button's name in the host's words ("Remove photo 1 of Lantern Hill"); default `labels.remove` then the alt. */
  removeLabel?: string;
}

/** Every word `bx-photo-strip` shows, in the host's words; English by default. */
export interface PhotoStripLabels extends FileDropLabels {
  /** Each photo's Remove button; its name is this word then the photo's alt ("Remove Lantern Hill photo 1"). */
  remove: string;
  /** Said while `busy` ("Uploading"). */
  busy: string;
}

const LABELS: PhotoStripLabels = {
  prompt: 'Drop photos here',
  choose: 'Add photos',
  hint: '',
  wrongType: 'not an accepted image type',
  tooLarge: 'larger than the limit',
  onlyOne: 'only one file is taken',
  remove: 'Remove',
  busy: 'Uploading',
};

/**
 * F-063-T01 (for 🗺️ Hobo:B-003, to replace hobo-place-images): photos as thumbnails, each with a Remove button named
 * with its alt, and a `bx-file-drop` to add more. Inputs and outputs only: the host uploads `filesChosen`, removes on
 * `photoRemoved` and sets `photos`, `busy` and `error`. While busy the buttons stay focusable but take nothing.
 * When a photo the strip asked to remove leaves `photos`, focus goes to the next Remove button, the previous at the
 * end, or the add button when none is left; a removal the host answers with an error, or that ends its busy state
 * with the photo still there, moves no focus later. `removeLabel` names one Remove button in the host's words.
 */
@Component({
  selector: 'bx-photo-strip',
  imports: [BxFileDrop, BxSpinner],
  template: `
    @if (photos().length) {
      <ul class="bx-photo-strip-list" [attr.aria-busy]="busy() || null">
        @for (p of photos(); track p.id) {
          <li>
            <img [src]="p.src" [alt]="p.alt" width="120" height="90" loading="lazy" />
            <button
              #remove
              type="button"
              class="bx-photo-strip-remove"
              [attr.aria-label]="p.removeLabel ?? words().remove + ' ' + p.alt"
              [attr.aria-disabled]="busy() || null"
              (click)="askRemove(p.id, $index)"
            >
              {{ words().remove }}
            </button>
          </li>
        }
      </ul>
    }
    @if (busy()) {
      <bx-spinner aria-hidden="true" [label]="words().busy" />
    }
    <span class="bx-sr-only" role="status">{{ busy() ? words().busy : '' }}</span>
    <div role="alert">
      @if (error()) {
        <p class="bx-photo-strip-error">{{ error() }}</p>
      }
    </div>
    <bx-file-drop
      [accept]="accept()"
      [maxBytes]="maxBytes()"
      [disabled]="busy()"
      [labels]="words()"
      (filesChosen)="filesChosen.emit($event)"
    />
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--bx-space-2);
    }
    .bx-photo-strip-list {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      justify-items: center;
      gap: var(--bx-space-1);
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
    }
    img {
      display: block;
      object-fit: cover;
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
    }
    .bx-photo-strip-remove {
      min-block-size: 24px;
      padding: var(--bx-control-padding-sm);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      cursor: pointer;
    }
    .bx-photo-strip-remove[aria-disabled='true'] {
      color: var(--bx-text-muted);
      cursor: not-allowed;
    }
    .bx-photo-strip-error {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      color: var(--bx-danger);
    }
  `,
})
export class BxPhotoStrip {
  readonly photos = input.required<readonly PhotoStripPhoto[]>();
  /** The types the file drop takes, as a file input's `accept`. */
  readonly accept = input('image/*');
  /** The largest file taken, in bytes; null takes any size. */
  readonly maxBytes = input<number | null>(null);
  /** An upload or a removal is running: the buttons take nothing and a status says `labels.busy`. */
  readonly busy = input(false);
  /** The host's error, shown as an alert; empty shows nothing. */
  readonly error = input('');
  readonly labels = input<Partial<PhotoStripLabels>>({});
  /** The files taken by one drop or one choice. */
  readonly filesChosen = output<File[]>();
  /** The id of the photo whose Remove button was pressed. */
  readonly photoRemoved = output<string>();

  protected readonly words = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly removeButtons = viewChildren<ElementRef<HTMLButtonElement>>('remove');
  private readonly drop = viewChild.required(BxFileDrop);
  /** The photo the strip asked to remove and its place, until it leaves `photos` or the host says it failed. */
  private pending: { id: string; index: number } | null = null;
  /** Busy at the last render: busy ending with the photo still there means the removal is over and failed. */
  private wasBusy = false;

  constructor() {
    afterRenderEffect(() => {
      const photos = this.photos();
      const buttons = this.removeButtons();
      const failed = this.error() !== '';
      const busy = this.busy();
      untracked(() => {
        const settled = this.wasBusy && !busy;
        this.wasBusy = busy;
        const pending = this.pending;
        if (!pending) return;
        if (photos.some((p) => p.id === pending.id)) {
          if (failed || settled) this.pending = null;
          return;
        }
        this.pending = null;
        const next = buttons[Math.min(pending.index, buttons.length - 1)];
        if (next) next.nativeElement.focus();
        else this.drop().focus();
      });
    });
  }

  protected askRemove(id: string, index: number): void {
    if (this.busy()) return;
    this.pending = { id, index };
    this.photoRemoved.emit(id);
  }
}
