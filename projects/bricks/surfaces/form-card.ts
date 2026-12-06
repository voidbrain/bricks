import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { BxButton, BxCard, BxFormField } from '@voidbrain/bricks/components';
import { isFormDate, validateSurfaceResult, type FormField, type FormSurface } from './surface';

/** The owner's answer to a form surface: each field's typed value by id; `null` for an empty optional field. */
export interface FormAnswer {
  values: Record<string, number | string | null>;
}

/** Why a field's text is not a value it takes. */
export type FormError = 'required' | 'number' | 'range' | 'date' | 'long';

/** The form card's words; English defaults, the consumer passes its own (Italian in 𖣂 NERV). */
export interface FormLabels extends Record<FormError, string> {
  send: string;
  invalid: string;
}

const ENGLISH: FormLabels = {
  send: 'Send',
  invalid: 'Invalid surface',
  required: 'Required',
  number: 'Enter a number',
  range: 'Out of range',
  date: 'Enter a date',
  long: 'Too long',
};

const NUMBER = /^-?\d+([.,]\d+)?$/;

type Parsed = { value: number | string | null } | { error: FormError };

function parse(f: FormField, raw: string): Parsed {
  const t = raw.trim();
  if (!t) return f.required ? { error: 'required' } : { value: null };
  if (f.kind === 'text') return t.length > (f.maxLength ?? 500) ? { error: 'long' } : { value: t };
  let v: number | string = t;
  if (f.kind === 'number') {
    if (!NUMBER.test(t)) return { error: 'number' };
    v = Number(t.replace(',', '.'));
  } else if (!isFormDate(t)) return { error: 'date' };
  return (f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max)
    ? { error: 'range' }
    : { value: v };
}

/**
 * The typed answer for the texts typed in each field (by id), or the error of each field that does not hold a value
 * it takes: a number (decimal comma or point) within its bounds, a real day within its bounds, a text within its
 * limit (trimmed). An empty field is an error only when it is required.
 */
export function formAnswer(
  props: FormSurface['props'],
  raw: Readonly<Record<string, string>>,
): { ok: true; answer: FormAnswer } | { ok: false; errors: Record<string, FormError> } {
  const values: FormAnswer['values'] = {};
  const errors: Record<string, FormError> = {};
  for (const f of props.fields) {
    const r = parse(f, raw[f.id] ?? '');
    if ('error' in r) errors[f.id] = r.error;
    else values[f.id] = r.value;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, answer: { values } };
}

/** The bounds of a number or date field in words ("0 – 50 mL", "≥ 2026-01-01"), or ''. */
function range(f: FormField): string {
  if (f.kind === 'text') return '';
  const unit = f.kind === 'number' && f.unit ? ` ${f.unit}` : '';
  if (f.min !== undefined && f.max !== undefined) return `${f.min} – ${f.max}${unit}`;
  if (f.min !== undefined) return `≥ ${f.min}${unit}`;
  if (f.max !== undefined) return `≤ ${f.max}${unit}`;
  return unit.trim();
}

/**
 * `nerv-form-card` (F-021-T06): typed fields (number with a unit, text, date), each in a `bx-form-field` with its
 * hint and bounds. Native inputs, so the keyboard works; a number takes a decimal comma or point. Send checks every
 * field (`formAnswer`): it shows each error next to its field and moves focus to the first, or emits the typed
 * answer as data. The consumer decides what it leads to, through its approval cards.
 */
@Component({
  selector: 'bx-form-card',
  imports: [BxCard, BxButton, BxFormField],
  template: `
    @let v = view();
    @let l = words();
    <bx-card [label]="v.title">
      <h3 class="title">{{ v.title }}</h3>
      @if (v.props; as p) {
        @for (f of p.fields; track f.id) {
          <bx-form-field
            [label]="f.label"
            [hint]="hint(f)"
            [required]="f.required"
            [error]="errors()[f.id] ? l[errors()[f.id]!] : ''"
          >
            <span class="control">
              <input
                [attr.data-field]="f.id"
                [type]="f.kind === 'date' ? 'date' : 'text'"
                [attr.inputmode]="f.kind === 'number' ? 'decimal' : null"
                [attr.min]="f.kind === 'date' ? (f.min ?? null) : null"
                [attr.max]="f.kind === 'date' ? (f.max ?? null) : null"
                [attr.maxlength]="f.kind === 'text' ? (f.maxLength ?? 500) : null"
                [value]="raw()[f.id] ?? ''"
                (input)="set(f.id, $any($event.target).value)"
              />
              @if (f.kind === 'number' && f.unit) {
                <span class="unit" aria-hidden="true">{{ f.unit }}</span>
              }
            </span>
          </bx-form-field>
        }
        <bx-button class="send" variant="primary" (pressed)="send()">{{ l.send }}</bx-button>
      } @else {
        <p class="muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .control {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    input {
      flex: 1 1 auto;
      box-sizing: border-box;
      min-inline-size: 0;
      min-block-size: 36px;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
      color-scheme: inherit;
    }
    input[aria-invalid='true'] {
      border-color: var(--bx-form-field-error);
    }
    .unit {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .muted {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxFormCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<FormLabels>>({});
  /** The typed answer, on Send. */
  readonly answered = output<FormAnswer>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly words = computed<FormLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed(() => {
    const r = validateSurfaceResult(this.surface());
    return r.ok && r.surface.component === 'nerv-form-card'
      ? { title: r.surface.props.title, props: r.surface.props }
      : { title: 'Form', props: null };
  });

  /** The text typed in each field; a new payload starts empty. */
  protected readonly raw = linkedSignal<unknown, Record<string, string>>({
    source: this.view,
    computation: () => ({}),
  });
  /** Errors show from the first Send on, and follow the typing after it. */
  private readonly tried = linkedSignal<unknown, boolean>({
    source: this.view,
    computation: () => false,
  });
  private readonly result = computed(() => {
    const p = this.view().props;
    return p ? formAnswer(p, this.raw()) : null;
  });
  protected readonly errors = computed<Record<string, FormError | undefined>>(() => {
    const r = this.result();
    return this.tried() && r && !r.ok ? r.errors : {};
  });

  protected hint(f: FormField): string {
    return [f.hint, range(f)].filter(Boolean).join(' · ');
  }

  protected set(id: string, text: string): void {
    this.raw.update((r) => ({ ...r, [id]: text }));
  }

  protected send(): void {
    const r = this.result();
    if (!r) return;
    if (r.ok) {
      this.answered.emit(r.answer);
      return;
    }
    this.tried.set(true);
    const first = this.view().props!.fields.find((f) => r.errors[f.id]);
    this.host.querySelector<HTMLInputElement>(`[data-field="${first!.id}"]`)?.focus();
  }
}
