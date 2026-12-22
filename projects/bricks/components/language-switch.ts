import { Component, input, model } from '@angular/core';

export interface LanguageOption {
  /** The code the host keeps and reads back (`en`, `it`). */
  readonly value: string;
  /** The short text on the button (`EN`). */
  readonly label: string;
  /** The language in its own words (`Italiano`), spoken by a screen reader and shown as the tooltip. */
  readonly name: string;
}

/** English and Italian: the owner's languages (F-070). A host passes `options` for others. */
export const DEFAULT_LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { value: 'en', label: 'EN', name: 'English' },
  { value: 'it', label: 'IT', name: 'Italiano' },
];

let nextLanguageSwitchId = 0;

/**
 * A language switch: a named radio group of short codes (`EN | IT`), built on native radio inputs so the arrow
 * keys, Tab and screen-reader semantics are the browser's. `[(value)]` carries the chosen code; the host decides
 * what a choice does (reads its catalogue, keeps the choice). `label` names the group in the host's language.
 */
@Component({
  selector: 'bx-language-switch',
  template: `
    <div class="bx-language-switch-group" role="radiogroup" [attr.aria-label]="label()">
      @for (option of options(); track option.value) {
        <label class="bx-language-switch-option" [title]="option.name">
          <input
            type="radio"
            class="bx-language-switch-radio"
            [name]="groupName"
            [value]="option.value"
            [checked]="option.value === value()"
            [disabled]="disabled()"
            [attr.aria-label]="option.name"
            (change)="value.set(option.value)"
          />
          <span class="bx-language-switch-code" aria-hidden="true">{{ option.label }}</span>
        </label>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-block;
      max-inline-size: 100%;
    }
    .bx-language-switch-group {
      display: inline-flex;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
    }
    .bx-language-switch-option {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 32px;
      min-block-size: 32px;
      padding: 0 var(--bx-space-2);
      border-radius: var(--bx-control-radius);
      color: var(--bx-text);
      font-size: var(--bx-font-size-md);
      font-weight: 600;
      cursor: pointer;
    }
    .bx-language-switch-radio {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: inherit;
    }
    .bx-language-switch-option:has(.bx-language-switch-radio:checked) {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-language-switch-option:has(.bx-language-switch-radio:focus-visible) {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-language-switch-option:has(.bx-language-switch-radio:disabled) {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class BxLanguageSwitch {
  readonly options = input<readonly LanguageOption[]>(DEFAULT_LANGUAGE_OPTIONS);
  /** Names the group for assistive technology, in the host's language ("Language", "Lingua"). */
  readonly label = input<string>('Language');
  readonly value = model<string>('en');
  readonly disabled = input(false);

  protected readonly groupName = `bx-language-switch-${nextLanguageSwitchId++}`;
}
