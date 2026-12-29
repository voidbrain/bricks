import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import type { FitAddon } from '@xterm/addon-fit';
import type { IMarker, ITheme, Terminal } from '@xterm/xterm';
import { sendTypedText } from './typed-text';

/** A terminal's size in character cells. */
export interface TerminalSize {
  readonly cols: number;
  readonly rows: number;
}

/** F-037-T01: the xterm theme keys and the component tokens they come from. */
const THEME_TOKENS: Readonly<Partial<Record<keyof ITheme, string>>> = {
  background: '--bx-terminal-bg',
  foreground: '--bx-terminal-fg',
  cursor: '--bx-terminal-cursor',
  cursorAccent: '--bx-terminal-bg',
  selectionBackground: '--bx-terminal-selection',
  black: '--bx-terminal-black',
  red: '--bx-terminal-red',
  green: '--bx-terminal-green',
  yellow: '--bx-terminal-yellow',
  blue: '--bx-terminal-blue',
  magenta: '--bx-terminal-magenta',
  cyan: '--bx-terminal-cyan',
  white: '--bx-terminal-white',
  brightBlack: '--bx-terminal-bright-black',
  brightRed: '--bx-terminal-bright-red',
  brightGreen: '--bx-terminal-bright-green',
  brightYellow: '--bx-terminal-bright-yellow',
  brightBlue: '--bx-terminal-bright-blue',
  brightMagenta: '--bx-terminal-bright-magenta',
  brightCyan: '--bx-terminal-bright-cyan',
  brightWhite: '--bx-terminal-bright-white',
  scrollbarSliderBackground: '--bx-scrollbar-thumb',
  scrollbarSliderHoverBackground: '--bx-terminal-fg',
  scrollbarSliderActiveBackground: '--bx-terminal-fg',
};

/** F-037-T03: the lines kept above the screen; the emulator's own 1,000 lose the start of a long conversation. */
const KEPT_LINES = 10_000;

/** Each token resolved to a colour the emulator reads (`rgb(…)`), through a probe inside `host`. */
function themeFrom(host: HTMLElement): ITheme {
  const probe = document.createElement('span');
  host.append(probe);
  const theme: Record<string, string> = {};
  for (const [key, token] of Object.entries(THEME_TOKENS) as [string, string][]) {
    probe.style.color = `var(${token})`;
    const color = getComputedStyle(probe).color;
    if (color) theme[key] = color;
  }
  probe.remove();
  return theme;
}

/**
 * A themed terminal view (F-037-T01) wrapping the xterm.js emulator: the host writes the output (`write`, text or
 * bytes); typed keys (`key`), pastes (`pasted`) and the size in cells (`resized`) go out. No socket, HTTP or storage
 * inside. Colours, font and cursor come from the `--bx-terminal-*` tokens; it refits to its box on resize; named by
 * `label`, with the emulator's screen-reader mode on. It keeps 10,000 lines, shows its scroll bar while there is
 * something to scroll, and goes to the lines that the host marks (F-037-T03).
 */
@Component({
  selector: 'bx-terminal',
  host: { role: 'group', '[attr.aria-label]': 'label()' },
  template: `
    <div class="bx-terminal-screen"></div>
    <span class="bx-sr-only" role="status">{{ said() }}</span>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
      block-size: 16rem;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-terminal-bg);
      box-sizing: border-box;
      /* The emulator's screen keeps its old width until it refits: never wider than the box meanwhile. */
      overflow: hidden;
    }
    :host:focus-within {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    /* F-095-T04: in the marked window of a bx-window-layout its frame says it; the window would cut this ring off. */
    :host-context(.bx-wl-active):focus-within {
      outline: none;
    }
    .bx-terminal-screen {
      block-size: 100%;
      inline-size: 100%;
    }
  `,
})
export class BxTerminal {
  readonly label = input.required<string>();
  /** Typed keys as the emulator encodes them (Enter is `\r`, arrows are escape sequences). */
  readonly key = output<string>();
  /** Pasted text, as it is: the host writes it to its shell (bracketed or not). */
  readonly pasted = output<string>();
  /** The size in cells after the terminal refits or is resized. */
  readonly resized = output<TerminalSize>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  /**
   * The emulator, loaded on first render (its code is a lazy chunk, out of the host's first bundle); null when the
   * terminal is destroyed first.
   */
  private readonly ready: Promise<{ term: Terminal; fit: FitAddon } | null>;
  private term: Terminal | null = null;
  /** F-037-T03: the marked lines; the emulator moves them with their lines. */
  private marks: IMarker[] = [];
  /** The marked line gone to, for a screen reader. */
  protected readonly said = signal('');

  constructor() {
    let observer: ResizeObserver | undefined;
    let themeWatch: MutationObserver | undefined;
    let done = (_: { term: Terminal; fit: FitAddon } | null) => {};
    this.ready = new Promise((resolve) => (done = resolve));
    afterNextRender(async () => {
      const [{ Terminal }, { FitAddon }] = await Promise.all([
        import('@xterm/xterm'),
        import('@xterm/addon-fit'),
      ]);
      if (destroyed) return;
      const term = new Terminal({
        screenReaderMode: true,
        cursorBlink: false,
        fontSize: 13,
        scrollback: KEPT_LINES,
        theme: themeFrom(this.host),
        fontFamily: getComputedStyle(this.host).getPropertyValue('--bx-terminal-font').trim(),
      });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.onData((data) => this.key.emit(data));
      term.onResize(({ cols, rows }) => this.resized.emit({ cols, rows }));
      term.open(this.host.querySelector<HTMLElement>('.bx-terminal-screen')!);
      const textarea = term.textarea;
      textarea?.setAttribute('aria-label', this.label());
      if (textarea) sendTypedText(term, textarea);
      textarea?.addEventListener(
        'paste',
        (ev: ClipboardEvent) => {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.pasted.emit(ev.clipboardData?.getData('text/plain') ?? '');
        },
        { capture: true },
      );
      this.term = term;
      // The emulator does not say outside when it has something to scroll: styles/terminal.css shows the bar by this.
      const scrolls = () =>
        this.host.classList.toggle('bx-terminal-scrolls', term.buffer.active.baseY > 0);
      term.onWriteParsed(scrolls);
      term.onResize(scrolls);
      term.buffer.onBufferChange(scrolls);
      const refit = () => {
        try {
          fit.fit();
        } catch {
          // Not measurable yet (hidden or zero size): the next resize refits.
        }
      };
      refit();
      if (typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(refit);
        observer.observe(this.host);
      }
      // A theme, mode or accent change anywhere above re-resolves the tokens (F-037-T01).
      themeWatch = new MutationObserver(() => (term.options.theme = themeFrom(this.host)));
      themeWatch.observe(document.documentElement, {
        subtree: true,
        attributeFilter: ['data-bx-theme', 'data-bx-mode', 'data-bx-accent'],
      });
      done({ term, fit });
    });
    let destroyed = false;
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      done(null);
      observer?.disconnect();
      themeWatch?.disconnect();
      this.term?.dispose();
      this.term = null;
    });
  }

  /**
   * Writes output (text or bytes) to the screen; resolves once it is drawn into the buffer, or without writing when
   * the terminal is destroyed before its emulator loads (never rejects, so a fire-and-forget write is safe).
   */
  async write(data: string | Uint8Array): Promise<void> {
    const loaded = await this.ready;
    if (!loaded) return;
    return new Promise((resolve) => loaded.term.write(data, resolve));
  }

  /** Sets the size in cells (a host that knows the pty's size); a refit on the next resize takes over again. */
  async resize(cols: number, rows: number): Promise<void> {
    (await this.ready)?.term.resize(cols, rows);
  }

  /** The buffer's lines as text, trailing spaces trimmed (for tests and a host's copy). */
  lines(): string[] {
    const buffer = this.term?.buffer.active;
    if (!buffer) return [];
    const out: string[] = [];
    for (let i = 0; i < buffer.length; i++)
      out.push(buffer.getLine(i)?.translateToString(true) ?? '');
    return out;
  }

  /**
   * F-037-T03: leaves a mark on the line of the cursor (after `await write(…)`, the line written last), on its
   * first row when it takes several. False without one: the emulator is not there, or a program draws the whole
   * screen itself and nothing scrolls. A mark goes with its line.
   */
  mark(): boolean {
    const term = this.term;
    if (!term || term.buffer.active.type === 'alternate') return false;
    const { baseY, cursorY } = term.buffer.active;
    let row = baseY + cursorY;
    while (term.buffer.active.getLine(row)?.isWrapped) row--;
    if (this.marks.some((mark) => mark.line === row)) return true;
    const mark = term.registerMarker(row - baseY - cursorY);
    this.marks.push(mark);
    mark.onDispose(() => (this.marks = this.marks.filter((kept) => kept !== mark)));
    return true;
  }

  /** Scrolls up to the nearest mark above the shown lines, and says its line to a screen reader; false without one. */
  previousMark(): boolean {
    return this.goTo((at, shown) => at < shown, -1);
  }

  /** Scrolls down to the nearest mark that is not at the top yet; false without one. The last screen shows all of its marks. */
  nextMark(): boolean {
    return this.goTo((at, shown) => at > shown, 0);
  }

  /** Goes to the mark at `index` of those whose place, the first line shown there, `fits` the present one. */
  private goTo(fits: (at: number, shown: number) => boolean, index: number): boolean {
    const term = this.term;
    if (!term) return false;
    const { baseY, viewportY } = term.buffer.active;
    const mark = this.marks
      .filter(({ line }) => fits(Math.min(line, baseY), viewportY))
      .sort((a, b) => a.line - b.line)
      .at(index);
    if (!mark) return false;
    term.scrollToLine(Math.min(mark.line, baseY));
    let text = term.buffer.active.getLine(mark.line)?.translateToString(true) ?? '';
    for (let row = mark.line + 1; term.buffer.active.getLine(row)?.isWrapped; row++)
      text += term.buffer.active.getLine(row)!.translateToString(true);
    // The same words again are news only when the text changes.
    this.said.update((was) => (was === text ? `${text}\u00a0` : text));
    return true;
  }

  /** Moves focus into the terminal. */
  focus(): void {
    this.term?.focus();
  }
}
