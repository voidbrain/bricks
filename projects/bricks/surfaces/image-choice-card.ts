import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { BxCard, BxIcon } from '@voidbrain/bricks/components';
import {
  validateSurfaceResult,
  type ImageChoiceCandidate,
  type SurfaceValidationOptions,
} from '@voidbrain/bricks/contract';

/** The choice the owner made: a candidate id, or null for "none of these". */
export interface ImageChoice {
  candidateId: string | null;
}

/** The internal key of the "none of these" radio; it emits candidateId null. */
const NONE_KEY = 'none-of-these';

let nextId = 0;

interface ChoiceOption {
  key: string;
  candidateId: string | null;
  candidate: ImageChoiceCandidate | null;
}

/**
 * `nerv-image-choice-card`: a gallery of candidate images to pick one from, or none. Each candidate shows its
 * image (alt text required) and a source/licence/author line as text; sourceUrl is text, never a link. The
 * candidates form a radio group with roving tabindex and manual activation: arrows (and Home/End) move focus,
 * Space/Enter or a click selects, and the choice is emitted as (chosen). The card never downloads or saves
 * anything; the consumer performs the save after approval. imageUrl is validated against the consumer's
 * pattern (default: relative paths only), so no third-party image loads. Labels come from the consumer;
 * `noneLabel` defaults to English so a project can pass Italian.
 */
@Component({
  selector: 'bx-image-choice-card',
  imports: [BxCard, BxIcon],
  template: `
    @let v = view();
    <bx-card [label]="v.title">
      <h3 class="bx-image-choice-card-title">{{ v.title }}</h3>
      <p class="bx-image-choice-card-prompt" [id]="promptId">{{ v.prompt }}</p>
      @if (v.valid) {
        <div
          class="bx-image-choice-card-choices"
          role="radiogroup"
          [attr.aria-label]="v.title"
          [attr.aria-describedby]="promptId"
        >
          @for (option of options(); track option.key) {
            <div
              class="bx-image-choice-card-candidate"
              [class.bx-image-choice-card-none]="option.candidate === null"
              role="radio"
              [attr.aria-checked]="isSelected(option.key)"
              [attr.data-key]="option.key"
              [tabindex]="tabIndexFor(option.key)"
              (click)="choose(option.key)"
              (keydown)="onKey($event, option.key)"
            >
              @if (option.candidate; as c) {
                <img [src]="c.imageUrl" [alt]="c.alt" loading="lazy" />
                <span class="bx-image-choice-card-caption">{{ meta(c) }}</span>
                @if (c.sourceUrl) {
                  <span class="bx-image-choice-card-source-url">{{ c.sourceUrl }}</span>
                }
              } @else {
                <span class="bx-image-choice-card-none-label">{{ noneLabel() }}</span>
              }
              @if (isSelected(option.key)) {
                <span class="bx-image-choice-card-mark" aria-hidden="true"><bx-icon name="check" /></span>
              }
            </div>
          }
        </div>
      } @else {
        <p class="bx-image-choice-card-invalid">Invalid surface</p>
      }
    </bx-card>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-image-choice-card-title {
      margin: 0;
      font-size: var(--bx-font-size-xl);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-image-choice-card-prompt {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-md);
    }
    .bx-image-choice-card-choices {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
      gap: var(--bx-space-3);
    }
    .bx-image-choice-card-candidate {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-2);
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      cursor: pointer;
      transition: border-color var(--bx-duration-fast) var(--bx-easing-standard);
    }
    .bx-image-choice-card-candidate[aria-checked='true'] {
      border-color: var(--bx-accent);
    }
    .bx-image-choice-card-candidate.bx-image-choice-card-none {
      align-items: center;
      justify-content: center;
      min-block-size: 6rem;
    }
    .bx-image-choice-card-mark {
      position: absolute;
      inset-block-start: var(--bx-space-1);
      inset-inline-end: var(--bx-space-1);
      display: inline-flex;
      padding: var(--bx-space-1);
      border-radius: var(--bx-radius-badge);
      background: var(--bx-surface-sunken);
      color: var(--bx-accent);
    }
    img {
      display: block;
      inline-size: 100%;
      block-size: auto;
      aspect-ratio: 4 / 3;
      object-fit: cover;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface);
    }
    .bx-image-choice-card-caption,
    .bx-image-choice-card-source-url {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-image-choice-card-none-label {
      font-size: var(--bx-font-size-md);
      text-align: center;
    }
    .bx-image-choice-card-invalid {
      margin: 0;
      color: var(--bx-text-muted);
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-image-choice-card-candidate {
        transition: none;
      }
    }
  `,
})
export class BxImageChoiceCard {
  readonly surface = input<unknown>();
  /** The consumer's imageUrl pattern; the default accepts relative paths only. */
  readonly imageUrlPattern = input<RegExp | undefined>(undefined);
  /** The "none of these" label, shown when allowNone; English default, the consumer passes its own. */
  readonly noneLabel = input('None of these');
  readonly chosen = output<ImageChoice>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly promptId = `bx-image-choice-prompt-${nextId++}`;

  protected readonly view = computed(() => {
    const options: SurfaceValidationOptions = { imageUrlPattern: this.imageUrlPattern() };
    const r = validateSurfaceResult(this.surface(), options);
    if (!r.ok || r.surface.component !== 'nerv-image-choice-card') {
      return {
        valid: false,
        title: 'Image choice',
        prompt: '',
        candidates: [] as ImageChoiceCandidate[],
        allowNone: false,
      };
    }
    const p = r.surface.props;
    return { valid: true, ...p, allowNone: p.allowNone ?? false };
  });

  protected readonly options = computed<ChoiceOption[]>(() => {
    const v = this.view();
    const opts: ChoiceOption[] = v.candidates.map((c) => ({
      key: c.id,
      candidateId: c.id,
      candidate: c,
    }));
    if (v.allowNone) opts.push({ key: NONE_KEY, candidateId: null, candidate: null });
    return opts;
  });

  /** The focused radio (roving tabindex); a new payload resets it to the first option. */
  private readonly activeKey = linkedSignal<string>(() => {
    this.view();
    return this.options()[0]?.key ?? '';
  });

  /** The selected radio; a new payload clears it. */
  private readonly chosenKey = linkedSignal<string | null>(() => {
    this.view();
    return null;
  });

  protected isSelected(key: string): boolean {
    return this.chosenKey() === key;
  }

  protected tabIndexFor(key: string): number {
    return key === this.activeKey() ? 0 : -1;
  }

  protected meta(c: ImageChoiceCandidate): string {
    return [c.author, c.source, c.licence].filter(Boolean).join(' · ');
  }

  protected choose(key: string): void {
    this.chosenKey.set(key);
    this.activeKey.set(key);
    this.chosen.emit({ candidateId: key === NONE_KEY ? null : key });
  }

  protected onKey(event: KeyboardEvent, key: string): void {
    const opts = this.options();
    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      if (opts.length === 0) return;
      const i = opts.findIndex((o) => o.key === key);
      const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      const next =
        event.key === 'Home'
          ? opts[0]!
          : event.key === 'End'
            ? opts[opts.length - 1]!
            : opts[(i + (forward ? 1 : -1) + opts.length) % opts.length]!;
      this.activeKey.set(next.key);
      this.host.querySelector<HTMLElement>(`[data-key="${CSS.escape(next.key)}"]`)?.focus();
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.choose(key);
    }
  }
}
