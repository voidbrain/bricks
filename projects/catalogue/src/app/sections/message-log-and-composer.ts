import { Component, input } from '@angular/core';
import { CommsDemo } from '../comms-demo';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Message log and composer" section, loaded lazily with the page (B-020). */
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
