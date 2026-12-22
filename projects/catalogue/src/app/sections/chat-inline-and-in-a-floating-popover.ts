import { Component, input } from '@angular/core';
import { ChatDemo } from '../chat-demo';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Chat, inline and in a floating popover" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-chat-inline-and-in-a-floating-popover-section',
  imports: [ChatDemo],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Chat, inline and in a floating popover</h3>
    <cat-chat-demo [theme]="key()" />
  `,
})
export class CatChatInlineAndInAFloatingPopoverSection {
  readonly key = input.required<string>();
}
