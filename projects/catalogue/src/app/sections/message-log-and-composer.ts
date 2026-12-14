import { Component, input } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CommsDemo } from '../comms-demo';

@Component({
  selector: 'cat-message-log-and-composer-section',
  imports: [CommsDemo],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Message log and composer</h3>
  <cat-comms-demo [theme]="key()" />
  `,
})
export class CatMessageLogAndComposerSection {
  readonly key = input.required<string>();
}
