import { Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { BxButton } from '@voidbrain/bricks/components';
import { BxTerminal, type TerminalLink } from '@voidbrain/bricks/terminal';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Terminal" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-terminal-section',
  imports: [BxButton, BxTerminal],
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
    <p class="hint">
      A long output: the terminal keeps 10,000 lines and shows its scroll bar while there is
      something to scroll. The page marks lines and goes to them; this one marks each question.
    </p>
    <div data-testid="terminal-long">
      <bx-terminal #long [label]="'Long output (' + key() + ')'" />
      <div class="bx-cluster">
        <bx-button size="sm" (click)="answer.set(long.previousMark() ? '' : 'No mark before this')"
          >Previous mark</bx-button
        >
        <bx-button size="sm" (click)="answer.set(long.nextMark() ? '' : 'No mark after this')"
          >Next mark</bx-button
        >
        <bx-button size="sm" (click)="long.mark()">Mark this line</bx-button>
        <span class="hint" role="status" data-testid="terminal-mark-answer">{{ answer() }}</span>
      </div>
    </div>
    <p class="hint">
      With <code>links</code> a path or a web address is underlined under the pointer, and Cmd (Ctrl
      elsewhere) and a press gives it to the page, also where the program took the mouse. The page
      lists those on the screen for the keyboard and for a phone.
    </p>
    <div data-testid="terminal-links">
      <bx-terminal
        #linked
        links
        linkHint="Cmd or Ctrl and a press opens it"
        [label]="'Links (' + key() + ')'"
        (key)="sent.set($event)"
        (linkOpened)="opened.set($event)"
      />
      <div class="bx-cluster">
        <bx-button size="sm" (click)="shown.set(linked.linksShown())">List the links</bx-button>
        @for (link of shown(); track $index) {
          <bx-button size="sm" variant="ghost" (click)="opened.set(link)">{{ link.text }}</bx-button>
        }
      </div>
      <p class="hint" role="status" data-testid="terminal-link">{{ readings() }}</p>
      <p class="hint" data-testid="terminal-link-sent">{{ sent() ? 'The program got a key' : '' }}</p>
    </div>
  `,
})
export class CatTerminalSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  /** F-037-T01: each theme's terminal starts with invented output in the ANSI colours. */
  private readonly short = viewChild.required<BxTerminal>('term');
  private readonly long = viewChild.required<BxTerminal>('long');
  /** F-037-T03: what the last press of a mark button came to, when there was nowhere to go. */
  protected readonly answer = signal('');
  /** F-037-T04: an answer as an agent draws it on a whole screen of its own, its lines broken by itself. */
  private readonly linked = viewChild.required<BxTerminal>('linked');
  protected readonly opened = signal<TerminalLink | null>(null);
  protected readonly shown = signal<readonly TerminalLink[]>([]);
  protected readonly sent = signal('');
  protected readonly readings = computed(() => {
    const link = this.opened();
    const each = link?.targets.map((t) => t.target + (t.line ? ` line ${t.line}` : ''));
    return each ? `${link!.kind}: ${each.join(' or ')}` : '';
  });
  private readonly terminalDemo = effect(() => {
    void this.short().write(
      'relay@base:~$ npm test\r\n\x1b[32m✓\x1b[0m 42 passed  \x1b[31m✗\x1b[0m 1 failed  \x1b[33m! 2 skipped\x1b[0m\r\n' +
        '\x1b[34mblue\x1b[0m \x1b[35mmagenta\x1b[0m \x1b[36mcyan\x1b[0m \x1b[1mbold\x1b[0m\r\nrelay@base:~$ ',
    );
    void this.questions(this.long());
    void this.linked().write(
      '\x1b[?1049h\x1b[?1000h\x1b[?1006h\x1b[H' +
        'The plan is in /srv/relay/docs/plan.md:12.\r\n\r\n' +
        'See https://example.org/relay/pull/3, then\r\n' +
        'the \x1b]8;;https://example.org/relay/notes\x07notes\x1b]8;;\x07.\r\n',
    );
  });

  private async questions(terminal: BxTerminal): Promise<void> {
    for (const word of ['first', 'second', 'third']) {
      await terminal.write(`relay@base:~$ ${word} question`);
      terminal.mark();
      let lines = '';
      for (let n = 1; n <= 60; n++) lines += `\r\n${word} answer, line ${n}`;
      await terminal.write(`${lines}\r\n`);
    }
    await terminal.write('last line\r\nrelay@base:~$ ');
  }
}
