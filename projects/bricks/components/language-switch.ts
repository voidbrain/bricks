import { Component, input, model } from '@angular/core';
import { BxSegmented } from './segmented';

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

/**
 * A language switch: a `bx-segmented` of short codes (`EN | IT`), each named by its language in its own words.
 * `[(value)]` carries the chosen code; the host decides what a choice does (reads its catalogue, keeps the choice).
 * `label` names the group in the host's language.
 */
@Component({
  selector: 'bx-language-switch',
  imports: [BxSegmented],
  template: `
    <bx-segmented
      [options]="options()"
      [label]="label()"
      [disabled]="disabled()"
      [(value)]="value"
    />
  `,
  styles: `
    :host {
      display: inline-flex;
      max-inline-size: 100%;
    }
  `,
})
export class BxLanguageSwitch {
  readonly options = input<readonly LanguageOption[]>(DEFAULT_LANGUAGE_OPTIONS);
  /** Names the group for assistive technology, in the host's language ("Language", "Lingua"). */
  readonly label = input<string>('Language');
  readonly value = model<string>('en');
  readonly disabled = input(false);
}
