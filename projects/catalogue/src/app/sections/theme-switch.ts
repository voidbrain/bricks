import { Component, input } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxCard, BxThemeSwitch } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-theme-switch-section',
  imports: [BxCard, BxThemeSwitch],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Theme switch</h3>
  <div data-testid="theme-switch">
    <bx-theme-switch [idPrefix]="'switch-' + key()" [target]="switchTarget" />
    <div class="nested" #switchTarget>
      <bx-card><p class="flush">A card in the chosen theme ({{ key() }}).</p></bx-card>
    </div>
  </div>
  `,
})
export class CatThemeSwitchSection {
  readonly key = input.required<string>();
}
