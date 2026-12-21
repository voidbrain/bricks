import { Component, DestroyRef, computed, effect, inject, input, model } from '@angular/core';
import {
  MODE_CHOICES,
  THEME_ACCENTS,
  VARIANT_THEMES,
  applyThemeChoice,
  stopAutoTheme,
  themeChoice,
  type ThemeChoice,
} from '@voidbrain/bricks/themes';
import { BxSelect, type SelectOption } from './select';

const options = (values: readonly string[]): SelectOption[] =>
  values.map((value) => ({ value, label: value }));

/**
 * F-056-T03 (for 🗿 Clay: one mock seen in each theme): Theme, Mode and Accent selects over the themes API. It lists
 * every theme, the mode choices (auto, dark, light) and only the accents the chosen theme takes; a choice is checked
 * part by part (`themeChoice`) and bound with `[(choice)]`. Given a `target`, it sets that element's theme, mode and
 * accent attributes live (`applyThemeChoice`, auto following the system).
 */
@Component({
  selector: 'bx-theme-switch',
  imports: [BxSelect],
  template: `
    <div class="bx-theme-switch-field">
      <label [for]="idPrefix() + '-theme'">{{ themeLabel() }}</label>
      <bx-select
        [selectId]="idPrefix() + '-theme'"
        [options]="themes"
        [value]="choice().theme"
        (valueChange)="set({ theme: $event })"
      />
    </div>
    <div class="bx-theme-switch-field">
      <label [for]="idPrefix() + '-mode'">{{ modeLabel() }}</label>
      <bx-select
        [selectId]="idPrefix() + '-mode'"
        [options]="modes"
        [value]="choice().mode"
        (valueChange)="set({ mode: $event })"
      />
    </div>
    <div class="bx-theme-switch-field">
      <label [for]="idPrefix() + '-accent'">{{ accentLabel() }}</label>
      <bx-select
        [selectId]="idPrefix() + '-accent'"
        [options]="accents()"
        [value]="choice().accent"
        (valueChange)="set({ accent: $event })"
      />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-3);
      align-items: end;
    }
    .bx-theme-switch-field {
      display: grid;
      gap: var(--bx-space-1);
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text);
    }
  `,
})
export class BxThemeSwitch {
  /** The chosen theme, mode and accent, bound with `[(choice)]`. */
  readonly choice = model<Required<ThemeChoice>>(themeChoice({}));
  /** An element whose theme, mode and accent attributes follow the choice. */
  readonly target = input<Element | null>(null);
  /** Prefix of the three select ids: `<prefix>-theme`, `-mode` and `-accent`. */
  readonly idPrefix = input('bx-theme');
  readonly themeLabel = input('Theme');
  readonly modeLabel = input('Mode');
  readonly accentLabel = input('Accent');

  protected readonly themes = options(VARIANT_THEMES);
  protected readonly modes = options(MODE_CHOICES);
  /** Only the accents the chosen theme takes (mono for simple and eva, F-038-T01). */
  protected readonly accents = computed(() => options(THEME_ACCENTS[this.choice().theme]));

  constructor() {
    effect(() => {
      const choice = this.choice();
      const target = this.target();
      if (target) applyThemeChoice(target, choice);
    });
    inject(DestroyRef).onDestroy(() => {
      const target = this.target();
      if (target) stopAutoTheme(target);
    });
  }

  protected set(part: Partial<Record<keyof ThemeChoice, string>>): void {
    this.choice.set(themeChoice({ ...this.choice(), ...part }));
  }
}
