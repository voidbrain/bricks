import { Component, inject } from '@angular/core';
import { BxLanguageSwitch } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Language switch" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-language-switch-section',
  imports: [BxLanguageSwitch],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Language switch</h3>
    <bx-language-switch
      [label]="s.demoLanguage() === 'it' ? 'Lingua' : 'Language'"
      [(value)]="s.demoLanguage"
      data-testid="language-switch"
    />
    <p class="hint" data-testid="language-switch-value">
      {{ s.demoLanguage() === 'it' ? 'Lingua scelta: italiano' : 'Language chosen: English' }}
    </p>
  `,
})
export class CatLanguageSwitchSection {
  protected readonly s = inject(CatalogueState);
}
