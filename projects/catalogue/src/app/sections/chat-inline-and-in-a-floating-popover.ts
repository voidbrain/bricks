import { Component, input } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { ChatDemo } from '../chat-demo';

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
