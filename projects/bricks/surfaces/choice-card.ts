import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { BxButton, BxCard } from '@voidbrain/bricks/components';
import {
  validateSurfaceResult,
  type ChoiceSurface,
  type ChoiceAnswer,
} from '@voidbrain/bricks/contract';

/** The choice card's words; English defaults, the consumer passes its own (Italian in 𖣂 NERV). */
export interface ChoiceLabels {
  other: string;
  otherField: string;
  send: string;
  invalid: string;
}

const ENGLISH: ChoiceLabels = {
  other: 'Other',
  otherField: 'Your answer',
  send: 'Send',
  invalid: 'Invalid surface',
};

/** The value of the Other radio or checkbox; never an option id (ids come from the payload, this one is ours). */
const OTHER = '__other';

/**
 * The answer for `picked` option ids and `other` text, or null when it is not one the surface allows: ids it does
 * not list, more than one pick on a single choice, an Other text it does not offer, or none at all. The Other text
 * is trimmed and holds 1 to 500 characters.
 */
export function choiceAnswer(
  props: ChoiceSurface['props'],
  picked: readonly string[],
  other: string | null,
): ChoiceAnswer | null {
  const ids = props.options.map((o) => o.id).filter((id) => picked.includes(id));
  if (ids.length !== new Set(picked).size) return null;
  const text = other === null ? null : other.trim();
  if (text !== null && (!props.allowOther || text.length < 1 || text.length > 500)) return null;
  const count = ids.length + (text === null ? 0 : 1);
  if (count === 0 || (!props.multiple && count > 1)) return null;
  return { optionIds: ids, other: text };
}

let nextChoiceId = 0;

/**
 * `nerv-choice-card` (F-021-T02): a question with a single (radios) or multiple (checkboxes) choice and an optional
 * Other text, in a fieldset named by the prompt. Native inputs, so every pick works by keyboard. Send emits the
 * validated answer (`choiceAnswer`) as data; the consumer decides what it leads to, through its approval cards.
 */
@Component({
  selector: 'bx-choice-card',
  imports: [BxCard, BxButton],
  template: `
    @let v = view();
    @let l = words();
    <bx-card [label]="v.title">
      <h3 class="bx-choice-card-title">{{ v.title }}</h3>
      @if (v.props; as p) {
        <fieldset>
          <legend>{{ p.prompt }}</legend>
          @for (o of p.options; track o.id; let i = $index) {
            <div class="bx-choice-card-option">
              <input
                [type]="p.multiple ? 'checkbox' : 'radio'"
                [id]="uid + '-' + i"
                [name]="uid"
                [value]="o.id"
                [checked]="picked().includes(o.id)"
                (change)="toggle(o.id, $any($event.target).checked)"
              />
              <label [for]="uid + '-' + i">
                <span>{{ o.label }}</span>
                @if (o.hint) {
                  <span class="bx-choice-card-hint">{{ o.hint }}</span>
                }
              </label>
            </div>
          }
          @if (p.allowOther) {
            <div class="bx-choice-card-option">
              <input
                [type]="p.multiple ? 'checkbox' : 'radio'"
                [id]="uid + '-other'"
                [name]="uid"
                value="__other"
                [checked]="otherOn()"
                (change)="toggle(other, $any($event.target).checked)"
              />
              <label [for]="uid + '-other'">{{ l.other }}</label>
              <input
                class="bx-choice-card-other-text"
                type="text"
                maxlength="500"
                [attr.aria-label]="l.otherField"
                [disabled]="!otherOn()"
                [value]="otherText()"
                (input)="otherText.set($any($event.target).value)"
              />
            </div>
          }
        </fieldset>
        <bx-button class="bx-choice-card-send" variant="primary" [disabled]="!answer()" (pressed)="send()">{{ l.send }}</bx-button>
      } @else {
        <p class="bx-choice-card-muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .bx-choice-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    fieldset {
      display: grid;
      gap: var(--bx-space-2);
      margin: 0;
      padding: 0;
      border: 0;
      min-inline-size: 0;
    }
    legend {
      padding: 0;
      margin-block-end: var(--bx-space-2);
      font-size: var(--bx-font-size-md);
    }
    .bx-choice-card-option {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-md);
    }
    label {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 0 var(--bx-space-2);
    }
    input[type='radio'],
    input[type='checkbox'] {
      accent-color: var(--bx-accent);
      inline-size: 18px;
      block-size: 18px;
      margin: 0;
    }
    .bx-choice-card-other-text {
      flex: 1 1 12rem;
      min-inline-size: 0;
      min-block-size: 32px;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    .bx-choice-card-other-text:disabled {
      opacity: 0.5;
    }
    .bx-choice-card-hint,
    .bx-choice-card-muted {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .bx-choice-card-muted {
      margin: 0;
    }
  `,
})
export class BxChoiceCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<ChoiceLabels>>({});
  /** The validated answer, on Send. */
  readonly answered = output<ChoiceAnswer>();

  protected readonly uid = `bx-choice-${nextChoiceId++}`;
  protected readonly other = OTHER;
  protected readonly words = computed<ChoiceLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed(() => {
    const r = validateSurfaceResult(this.surface());
    return r.ok && r.surface.component === 'nerv-choice-card'
      ? { title: r.surface.props.title, props: r.surface.props }
      : { title: 'Choice', props: null };
  });

  /** Picked option ids and OTHER; a new payload starts empty. */
  protected readonly picked = linkedSignal<unknown, readonly string[]>({
    source: this.view,
    computation: () => [],
  });
  protected readonly otherText = linkedSignal<unknown, string>({
    source: this.view,
    computation: () => '',
  });
  protected readonly otherOn = computed(() => this.picked().includes(OTHER));

  protected readonly answer = computed(() => {
    const p = this.view().props;
    if (!p) return null;
    return choiceAnswer(
      p,
      this.picked().filter((id) => id !== OTHER),
      this.otherOn() ? this.otherText() : null,
    );
  });

  protected toggle(id: string, on: boolean): void {
    const multiple = this.view().props?.multiple;
    this.picked.update((ids) =>
      !on ? ids.filter((x) => x !== id) : multiple ? [...ids, id] : [id],
    );
  }

  protected send(): void {
    const a = this.answer();
    if (a) this.answered.emit(a);
  }
}
