import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxLanguageSwitch } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-language-switch-section',
  imports: [BxLanguageSwitch],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Language switch</h3>
  <bx-language-switch
    [label]="demoLanguage() === 'it' ? 'Lingua' : 'Language'"
    [(value)]="demoLanguage"
    data-testid="language-switch"
  />
  <p class="hint" data-testid="language-switch-value">
    {{ demoLanguage() === 'it' ? 'Lingua scelta: italiano' : 'Language chosen: English' }}
  </p>
  `,
})
export class CatLanguageSwitchSection {
  protected readonly demoLanguage = signal('en');
}
