import { Component, afterNextRender, input, viewChild } from '@angular/core';
import { BxTerminal } from '@voidbrain/bricks/components';

/** Invented session output, with the ANSI palette in use (normal and bright). */
const OUTPUT = [
  '\x1b[32mlantern-hill\x1b[0m:\x1b[34m~/relay\x1b[0m$ npm test',
  '\x1b[32mok\x1b[0m   queue drains in order',
  '\x1b[33mwarn\x1b[0m slow link: 2 retries',
  '\x1b[31mfail\x1b[0m packet 7 dropped',
  '\x1b[35mnote\x1b[0m \x1b[36mmerge train\x1b[0m queued; \x1b[1;92mready\x1b[0m',
  '\x1b[32mlantern-hill\x1b[0m:\x1b[34m~/relay\x1b[0m$ ',
].join('\r\n');

/** Catalogue only: a bx-terminal with invented output written once. Keys and pastes go nowhere. */
@Component({
  selector: 'cat-terminal-demo',
  imports: [BxTerminal],
  template: `<bx-terminal [label]="label()" />`,
})
export class TerminalDemo {
  readonly label = input('Terminal');
  private readonly terminal = viewChild.required(BxTerminal);

  constructor() {
    afterNextRender(() => void this.terminal().write(OUTPUT));
  }
}
