import { Component, effect, inject, input, viewChildren } from '@angular/core';
import { BxTerminal } from '@voidbrain/bricks/terminal';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Terminal" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-terminal-section',
  imports: [BxTerminal],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Terminal</h3>
    <p class="hint">
      Typed keys and pastes come back as the host's echo; no shell behind it. An app using it installs
      <code>&#64;xterm/xterm</code> and <code>&#64;xterm/addon-fit</code>, imports it from
      <code>&#64;voidbrain/bricks/terminal</code> and its styles from
      <code>&#64;voidbrain/bricks/styles/terminal.css</code>.
    </p>
    <div data-testid="terminal">
      <bx-terminal
        #term
        [label]="'Relay shell (' + key() + ')'"
        (key)="term.write($event === '\\r' ? '\\r\\n' : $event)"
        (pasted)="term.write($event)"
        (resized)="s.terminalSize.set($event.cols + ' × ' + $event.rows)"
      />
      <span class="hint" data-testid="terminal-size">{{ s.terminalSize() }}</span>
    </div>
  `,
})
export class CatTerminalSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  /** F-037-T01: each theme's terminal starts with invented output in the ANSI colours. */
  private readonly terminals = viewChildren(BxTerminal);
  private readonly terminalDemo = effect(() => {
    for (const t of this.terminals())
      void t.write(
        'relay@base:~$ npm test\r\n\x1b[32m✓\x1b[0m 42 passed  \x1b[31m✗\x1b[0m 1 failed  \x1b[33m! 2 skipped\x1b[0m\r\n' +
          '\x1b[34mblue\x1b[0m \x1b[35mmagenta\x1b[0m \x1b[36mcyan\x1b[0m \x1b[1mbold\x1b[0m\r\nrelay@base:~$ ',
      );
  });
}
