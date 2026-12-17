import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FitAddon } from '@xterm/addon-fit';
import { Terminal, type ITheme } from '@xterm/xterm';

/** The terminal's size in character cells. */
export interface TerminalSize {
  readonly cols: number;
  readonly rows: number;
}

/** xterm theme keys and the component token each one reads (styles/tokens.css, `--bx-terminal-*`). */
const THEME_TOKENS: readonly (readonly [keyof ITheme, string])[] = [
  ['background', 'bg'],
  ['foreground', 'fg'],
  ['cursor', 'cursor'],
  ['cursorAccent', 'cursor-text'],
  ['selectionBackground', 'selection'],
  ['black', 'black'],
  ['red', 'red'],
  ['green', 'green'],
  ['yellow', 'yellow'],
  ['blue', 'blue'],
  ['magenta', 'magenta'],
  ['cyan', 'cyan'],
  ['white', 'white'],
  ['brightBlack', 'bright-black'],
  ['brightRed', 'bright-red'],
  ['brightGreen', 'bright-green'],
  ['brightYellow', 'bright-yellow'],
  ['brightBlue', 'bright-blue'],
  ['brightMagenta', 'bright-magenta'],
  ['brightCyan', 'bright-cyan'],
  ['brightWhite', 'bright-white'],
];

/**
 * F-037-T01 (for 𖣂 NERV F-174-T02 and F-174-T03): a terminal view in the theme's own look. It wraps the xterm.js
 * emulator and holds no socket, HTTP or storage: the host feeds output bytes to `write()` and takes typed keys
 * (`typed`), pastes (`pasted`) and the size in columns and rows (`resized`) back out. Colours, font and cursor come
 * from the `--bx-terminal-*` component tokens (the ANSI palette included), re-read when a theme changes; it refits
 * when its box resizes. It is a named group and keeps the emulator's screen-reader mode on by default.
 */
@Component({
  selector: 'bx-terminal',
  template: `<div class="bx-terminal-screen"></div>`,
  host: { role: 'group', '[attr.aria-label]': 'label()' },
  styles: `
    :host {
      display: block;
      box-sizing: border-box;
      min-inline-size: 0;
      block-size: var(--bx-terminal-height);
      padding: var(--bx-terminal-padding);
      border: var(--bx-line-width) solid var(--bx-terminal-border);
      border-radius: var(--bx-terminal-radius);
      background: var(--bx-terminal-bg);
      color: var(--bx-terminal-fg);
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-sm);
      overflow: hidden;
    }
    .bx-terminal-screen {
      block-size: 100%;
      min-inline-size: 0;
    }
  `,
})
export class BxTerminal {
  /** The terminal's accessible name, in the host's words. */
  readonly label = input('Terminal');
  /** The emulator's screen-reader mode: output is also written to a live region. On by default. */
  readonly screenReader = input(true);

  /** Keys the user typed, as the bytes a shell expects (a pasted text comes out of `pasted` instead). */
  readonly typed = output<string>();
  /** A text the user pasted. */
  readonly pasted = output<string>();
  /** The size in columns and rows after each change, from a refit or `resize()`. */
  readonly resized = output<TerminalSize>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly term = new Terminal({
    cursorBlink: false,
    minimumContrastRatio: 4.5,
    screenReaderMode: true,
  });
  private readonly fitAddon = new FitAddon();
  private readonly opened = signal(false);
  private pasting = false;

  constructor() {
    this.term.loadAddon(this.fitAddon);
    this.term.onData((data) => (this.pasting ? this.pasted : this.typed).emit(data));
    this.term.onResize(({ cols, rows }) => this.resized.emit({ cols, rows }));

    // A paste reaches xterm's textarea after this capture listener, which only tells onData what the bytes are.
    const onPaste = () => {
      this.pasting = true;
      queueMicrotask(() => (this.pasting = false));
    };
    this.host.addEventListener('paste', onPaste, true);

    effect(() => {
      const label = this.label();
      const screenReader = this.screenReader();
      this.term.options.screenReaderMode = screenReader;
      if (this.opened()) this.term.textarea?.setAttribute('aria-label', label);
    });

    afterNextRender(() => {
      this.term.open(this.host.querySelector('.bx-terminal-screen') as HTMLElement);
      this.applyTheme();
      this.fitAddon.fit();
      this.opened.set(true);
    });

    const observers: { disconnect(): void }[] = [];
    if (typeof ResizeObserver !== 'undefined') {
      const resize = new ResizeObserver(() => this.fitAddon.fit());
      resize.observe(this.host);
      observers.push(resize);
    }
    // A theme, mode or accent is a data attribute on the root or on a wrapper: re-read the tokens when one changes.
    const theme = new MutationObserver(() => this.applyTheme());
    for (const root of [document.documentElement, this.host.closest('[data-bx-theme]')]) {
      if (root) theme.observe(root, { attributes: true });
    }
    observers.push(theme);

    inject(DestroyRef).onDestroy(() => {
      this.host.removeEventListener('paste', onPaste, true);
      observers.forEach((o) => o.disconnect());
      this.term.dispose();
    });
  }

  /** Shows output bytes (text, or UTF-8 bytes); resolves once the emulator has processed them. */
  write(data: string | Uint8Array): Promise<void> {
    return new Promise((resolve) => this.term.write(data, resolve));
  }

  /** Sets the size in columns and rows; `resized` then reports it. A refit on a box change does this itself. */
  resize(cols: number, rows: number): void {
    this.term.resize(cols, rows);
  }

  /** The text on the screen and in the scrollback, one line per row, without trailing spaces. */
  screenText(): string {
    const buffer = this.term.buffer.active;
    const lines: string[] = [];
    for (let i = 0; i < buffer.length; i++)
      lines.push(buffer.getLine(i)?.translateToString(true) ?? '');
    return lines.join('\n').trimEnd();
  }

  /** Reads the font and the `--bx-terminal-*` tokens from the host's computed style into the emulator. */
  private applyTheme(): void {
    const style = getComputedStyle(this.host);
    const theme: Record<string, string> = {};
    for (const [key, token] of THEME_TOKENS) {
      const value = style.getPropertyValue(`--bx-terminal-${token}`).trim();
      if (value) theme[key] = value;
    }
    this.term.options.theme = theme;
    if (style.fontFamily) this.term.options.fontFamily = style.fontFamily;
    const size = parseFloat(style.fontSize);
    if (size > 0) this.term.options.fontSize = size;
  }
}
