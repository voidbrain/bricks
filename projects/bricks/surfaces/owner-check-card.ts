import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { BxButton, BxCard } from '@voidbrain/bricks/components';
import {
  validateSurfaceResult,
  type OwnerCheckSurface,
  type OwnerCheckAnswer,
  type OwnerCheckResult,
} from '@voidbrain/bricks/contract';

/** The owner check card's words; English defaults, the consumer passes its own. `{n}` is the command's number. */
export interface OwnerCheckLabels {
  commands: string;
  copy: string;
  copyCommand: string;
  expected: string;
  result: string;
  pass: string;
  fail: string;
  note: string;
  send: string;
  invalid: string;
}

const ENGLISH: OwnerCheckLabels = {
  commands: 'Paste these commands',
  copy: 'Copy',
  copyCommand: 'Copy command {n}',
  expected: 'Expected result',
  result: 'Result',
  pass: 'Pass',
  fail: 'Fail',
  note: 'Note (optional)',
  send: 'Send',
  invalid: 'Invalid surface',
};

const RESULTS: readonly OwnerCheckResult[] = ['pass', 'fail'];

/** The answer for a `result` and a `note` (trimmed, empty is null, at most 1000 characters), or null. */
export function ownerCheckAnswer(
  result: OwnerCheckResult | null,
  note: string,
): OwnerCheckAnswer | null {
  const text = note.trim();
  if (!result || text.length > 1000) return null;
  return { result, note: text || null };
}

let nextCheckId = 0;

/**
 * `nerv-owner-check-card` (F-021-T05): the commands to paste, each as code with a Copy button (to the clipboard
 * when the browser allows it; `copied` reports the command either way), the expected result, then Pass or Fail
 * (native radios) and an optional note. Send emits the validated answer as data; the card runs nothing.
 */
@Component({
  selector: 'bx-owner-check-card',
  imports: [BxCard, BxButton],
  template: `
    @let v = view();
    @let l = words();
    <bx-card [label]="v.title">
      <h3 class="bx-owner-check-card-title">{{ v.title }}</h3>
      @if (v.props; as p) {
        <h4 class="bx-owner-check-card-heading">{{ l.commands }}</h4>
        <ol class="bx-owner-check-card-commands">
          @for (c of p.commands; track $index; let i = $index) {
            <li>
              <code>{{ c }}</code>
              <bx-button class="bx-owner-check-card-copy" size="sm" [ariaLabel]="copyName(i)" (pressed)="copy(c)">
                {{ l.copy }}
              </bx-button>
            </li>
          }
        </ol>
        <h4 class="bx-owner-check-card-heading">{{ l.expected }}</h4>
        <p class="bx-owner-check-card-expected">{{ p.expected }}</p>
        <fieldset>
          <legend>{{ l.result }}</legend>
          @for (r of results; track r) {
            <div class="bx-owner-check-card-option">
              <input
                type="radio"
                [id]="uid + '-' + r"
                [name]="uid"
                [value]="r"
                [checked]="result() === r"
                (change)="result.set(r)"
              />
              <label [for]="uid + '-' + r">{{ l[r] }}</label>
            </div>
          }
        </fieldset>
        <div class="bx-owner-check-card-field">
          <label [for]="uid + '-note'">{{ l.note }}</label>
          <textarea
            [id]="uid + '-note'"
            rows="2"
            maxlength="1000"
            [value]="note()"
            (input)="note.set($any($event.target).value)"
          ></textarea>
        </div>
        <bx-button class="bx-owner-check-card-send" variant="primary" [disabled]="!answer()" (pressed)="send()">
          {{ l.send }}
        </bx-button>
      } @else {
        <p class="bx-owner-check-card-muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .bx-owner-check-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-owner-check-card-heading {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
      color: var(--bx-text-muted);
    }
    .bx-owner-check-card-commands {
      display: grid;
      gap: var(--bx-space-2);
      margin: 0;
      padding-inline-start: var(--bx-space-5);
    }
    .bx-owner-check-card-commands li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
    }
    code {
      flex: 1 1 12rem;
      min-inline-size: 0;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-sm);
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .bx-owner-check-card-expected {
      margin: 0;
      font-size: var(--bx-font-size-md);
    }
    fieldset {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-4);
      margin: 0;
      padding: 0;
      border: 0;
      min-inline-size: 0;
    }
    legend {
      padding: 0;
      margin-block-end: var(--bx-space-2);
      font-size: var(--bx-font-size-md);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-owner-check-card-option {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-md);
    }
    input[type='radio'] {
      accent-color: var(--bx-accent);
      inline-size: 18px;
      block-size: 18px;
      margin: 0;
    }
    .bx-owner-check-card-field {
      display: grid;
      gap: var(--bx-space-1);
      font-size: var(--bx-font-size-sm);
    }
    textarea {
      box-sizing: border-box;
      max-inline-size: 100%;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    .bx-owner-check-card-muted {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxOwnerCheckCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<OwnerCheckLabels>>({});
  /** The validated result, on Send. */
  readonly answered = output<OwnerCheckAnswer>();
  /** A command the owner copied. */
  readonly copied = output<string>();

  protected readonly uid = `bx-owner-check-${nextCheckId++}`;
  protected readonly results = RESULTS;
  protected readonly words = computed<OwnerCheckLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed(
    (): { title: string; props: OwnerCheckSurface['props'] | null } => {
      const r = validateSurfaceResult(this.surface());
      return r.ok && r.surface.component === 'nerv-owner-check-card'
        ? { title: r.surface.props.title, props: r.surface.props }
        : { title: 'Owner check', props: null };
    },
  );

  /** A new payload starts with no result and no note. */
  protected readonly result = linkedSignal<unknown, OwnerCheckResult | null>({
    source: this.view,
    computation: () => null,
  });
  protected readonly note = linkedSignal<unknown, string>({
    source: this.view,
    computation: () => '',
  });

  protected readonly answer = computed(() => ownerCheckAnswer(this.result(), this.note()));

  protected copyName(index: number): string {
    return this.words().copyCommand.replaceAll('{n}', String(index + 1));
  }

  protected copy(command: string): void {
    // Best effort: a browser without clipboard access (or permission) still reports the copy request.
    globalThis.navigator?.clipboard?.writeText(command).catch(() => undefined);
    this.copied.emit(command);
  }

  protected send(): void {
    const a = this.answer();
    if (a) this.answered.emit(a);
  }
}
