import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { Terminal } from '@xterm/xterm';
import { BxTerminal, type TerminalSize } from './terminal';

@Component({
  imports: [BxTerminal],
  template: `
    <bx-terminal
      label="Relay shell"
      (key)="keys.push($event)"
      (pasted)="pastes.push($event)"
      (resized)="sizes.push($event)"
    />
  `,
})
class Host {
  readonly terminal = viewChild.required(BxTerminal);
  readonly keys: string[] = [];
  readonly pastes: string[] = [];
  readonly sizes: TerminalSize[] = [];
}

// jsdom has no matchMedia; the emulator asks it for the pixel ratio.
window.matchMedia ??= ((query: string) =>
  ({
    matches: false,
    media: query,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList) as typeof window.matchMedia;

async function setup() {
  const f = TestBed.createComponent(Host);
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  await f.whenStable();
  // The emulator loads lazily; a first write resolves once it is open.
  await f.componentInstance.terminal().write('');
  return { f, el: f.nativeElement as HTMLElement, host: f.componentInstance };
}

describe('BxTerminal (F-037-T01)', () => {
  it('is named, and the bytes written appear in the terminal', async () => {
    const { f, el, host } = await setup();
    expect(el.querySelector('bx-terminal')!.getAttribute('aria-label')).toBe('Relay shell');
    await host.terminal().write('hello from the relay\r\n');
    expect(host.terminal().lines()).toContain('hello from the relay');
    await host.terminal().write(new TextEncoder().encode('bytes too'));
    expect(host.terminal().lines()).toContain('bytes too');
    f.nativeElement.remove();
  });

  it('emits a typed key and a paste, and nothing goes anywhere else', async () => {
    const { f, el, host } = await setup();
    const input = el.querySelector<HTMLTextAreaElement>('textarea')!;
    expect(input.getAttribute('aria-label')).toBe('Relay shell');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', keyCode: 65, bubbles: true }));
    input.dispatchEvent(
      new KeyboardEvent('keypress', { key: 'a', charCode: 97, keyCode: 97, bubbles: true }),
    );
    expect(host.keys.join('')).toContain('a');
    const paste = new Event('paste', { bubbles: true, cancelable: true }) as Event & {
      clipboardData: { getData: (t: string) => string };
    };
    paste.clipboardData = { getData: () => 'ls -la' };
    input.dispatchEvent(paste);
    expect(host.pastes).toEqual(['ls -la']);
    expect(host.keys.join('')).not.toContain('ls -la');
    f.nativeElement.remove();
  });

  /** A key that the system's text input handles (keyCode 229), and the change it makes in the hidden field. */
  function systemKey(input: HTMLTextAreaElement): void {
    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Process',
        keyCode: 229,
        bubbles: true,
        cancelable: true,
      }),
    );
  }
  function edit(input: HTMLTextAreaElement, value: string, inputType = 'insertText'): boolean {
    const about = { inputType, bubbles: true, composed: true };
    if (!input.dispatchEvent(new InputEvent('beforeinput', { ...about, cancelable: true })))
      return false;
    input.value = value;
    input.setSelectionRange(value.length, value.length);
    input.dispatchEvent(new InputEvent('input', about));
    return true;
  }
  const settled = () => new Promise((r) => setTimeout(r, 5));

  it('sends each key of the system text input once, however fast they come (B-144)', async () => {
    const { f, el, host } = await setup();
    const input = el.querySelector<HTMLTextAreaElement>('textarea')!;
    let line = '';
    for (const letter of 'nothing') {
      systemKey(input);
      edit(input, (line += letter));
    }
    await settled();
    expect(host.keys.join('')).toBe('nothing');
    f.nativeElement.remove();
  });

  it('sends only what a correction changes, never the whole line again (B-144)', async () => {
    const { f, el, host } = await setup();
    const input = el.querySelector<HTMLTextAreaElement>('textarea')!;
    systemKey(input);
    edit(input, 'if i change pagr');
    systemKey(input);
    edit(input, 'if i change page and');
    systemKey(input);
    edit(input, 'if i change page an');
    await settled();
    expect(host.keys.join('')).toBe('if i change pagr\x7fe and\x7f');
    f.nativeElement.remove();
  });

  it('lets no automatic correction change a typed line, and offers none (B-144)', async () => {
    const { f, el, host } = await setup();
    const input = el.querySelector<HTMLTextAreaElement>('textarea')!;
    systemKey(input);
    edit(input, 'teh');
    expect(edit(input, 'the', 'insertReplacementText')).toBe(false);
    expect(input.getAttribute('writingsuggestions')).toBe('false');
    await settled();
    expect(host.keys.join('')).toBe('teh');
    f.nativeElement.remove();
  });

  it('sends a key that the emulator reads itself, and a composed letter, once (B-144)', async () => {
    const { f, el, host } = await setup();
    const input = el.querySelector<HTMLTextAreaElement>('textarea')!;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', keyCode: 65, bubbles: true }));
    edit(input, 'a');
    systemKey(input);
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.dispatchEvent(new CompositionEvent('compositionupdate', { data: 'è', bubbles: true }));
    input.value = 'aè';
    input.dispatchEvent(
      new InputEvent('input', {
        inputType: 'insertCompositionText',
        isComposing: true,
        bubbles: true,
      }),
    );
    input.dispatchEvent(new CompositionEvent('compositionend', { data: 'è', bubbles: true }));
    await settled();
    systemKey(input);
    edit(input, 'aèb');
    await settled();
    expect(host.keys.join('')).toBe('aèb');
    f.nativeElement.remove();
  });

  it('Return with Shift starts a new line and does not send the text; plain Return and a composition stay (B-144)', async () => {
    const { f, el, host } = await setup();
    const input = el.querySelector<HTMLTextAreaElement>('textarea')!;
    const press = (init: KeyboardEventInit) => {
      const ev = new KeyboardEvent('keydown', {
        key: 'Enter',
        keyCode: 13,
        bubbles: true,
        cancelable: true,
        ...init,
      });
      input.dispatchEvent(ev);
      return ev.defaultPrevented;
    };
    // As a terminal set up for Claude Code sends it; a shell's line editor takes it as a new line too.
    expect(press({ shiftKey: true })).toBe(true);
    expect(host.keys).toEqual(['\x1b\r']);
    input.dispatchEvent(
      new KeyboardEvent('keypress', {
        key: 'Enter',
        charCode: 13,
        keyCode: 13,
        shiftKey: true,
        bubbles: true,
      }),
    );
    input.dispatchEvent(
      new KeyboardEvent('keyup', { key: 'Enter', keyCode: 13, shiftKey: true, bubbles: true }),
    );
    press({});
    expect(host.keys).toEqual(['\x1b\r', '\r']);
    // Shift with another modifier, and a Return that ends a composition, stay the emulator's.
    host.keys.length = 0;
    press({ shiftKey: true, isComposing: true, keyCode: 229 });
    expect(host.keys).toEqual([]);
    f.nativeElement.remove();
  });

  it('a resize emits the new size in columns and rows', async () => {
    const { f, host } = await setup();
    await host.terminal().resize(100, 30);
    expect(host.sizes.at(-1)).toEqual({ cols: 100, rows: 30 });
    f.nativeElement.remove();
  });

  it('a write settles without writing when the terminal is destroyed before the emulator loads, so a fire-and-forget write never rejects', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const pending = f.componentInstance.terminal().write('late');
    const terminal = f.componentInstance.terminal();
    f.destroy();
    await expect(pending).resolves.toBeUndefined();
    await expect(terminal.resize(80, 24)).resolves.toBeUndefined();
    expect(terminal.lines()).toEqual([]);
  });

  it('re-reads its colours when the theme or mode changes', async () => {
    const style = document.createElement('style');
    style.textContent = `
      [data-bx-mode='light'] { --bx-terminal-bg: rgb(250, 250, 250); }
      [data-bx-mode='dark'] { --bx-terminal-bg: rgb(5, 5, 5); }
    `;
    document.head.append(style);
    document.body.setAttribute('data-bx-mode', 'light');
    const { f, host } = await setup();
    const theme = () => (host.terminal() as unknown as { term: Terminal }).term.options.theme;
    expect(theme()?.background).toBe('rgb(250, 250, 250)');
    document.body.setAttribute('data-bx-mode', 'dark');
    await new Promise((r) => setTimeout(r));
    expect(theme()?.background).toBe('rgb(5, 5, 5)');
    document.body.removeAttribute('data-bx-mode');
    style.remove();
    f.nativeElement.remove();
  });

  /** So many lines of output. */
  const output = (count: number) => 'line\r\n'.repeat(count);

  it('keeps 10,000 lines above the screen, and says when there is something to scroll (F-037-T03)', async () => {
    const { f, el, host } = await setup();
    const box = el.querySelector('bx-terminal')!;
    await host.terminal().resize(80, 24);
    await host.terminal().write(output(23));
    expect(box.classList).not.toContain('bx-terminal-scrolls');
    await host.terminal().write(output(1));
    expect(box.classList).toContain('bx-terminal-scrolls');
    await host.terminal().write(output(11_000));
    expect(host.terminal().lines()).toHaveLength(10_024);
    // A program that draws the whole screen itself has nothing above it.
    await host.terminal().write('\x1b[?1049h');
    expect(box.classList).not.toContain('bx-terminal-scrolls');
    await host.terminal().write('\x1b[?1049l');
    expect(box.classList).toContain('bx-terminal-scrolls');
    f.nativeElement.remove();
  });

  it('drops a mark with its line, takes one a line, and none where nothing scrolls (F-037-T03)', async () => {
    const { f, host } = await setup();
    const terminal = host.terminal();
    const marks = () => (terminal as unknown as { marks: unknown[] }).marks.length;
    expect(terminal.previousMark()).toBe(false);
    expect(terminal.nextMark()).toBe(false);
    expect(terminal.mark()).toBe(true);
    expect(terminal.mark()).toBe(true);
    expect(marks()).toBe(1);
    await terminal.write('\x1b[?1049h');
    expect(terminal.mark()).toBe(false);
    await terminal.write('\x1b[?1049l');
    await terminal.write(output(10_100));
    expect(marks()).toBe(0);
    expect(terminal.previousMark()).toBe(false);
    f.nativeElement.remove();
  });

  it('marks the first row of a line that takes several, and says the whole line, again too (F-037-T03)', async () => {
    const { f, el, host } = await setup();
    const terminal = host.terminal();
    await terminal.resize(20, 5);
    await terminal.write('$ a question that takes three rows here');
    terminal.mark();
    await terminal.write('\r\n' + output(10));
    const said = async () => {
      expect(terminal.previousMark()).toBe(true);
      await f.whenStable();
      return el.querySelector('bx-terminal > [role="status"]')!.textContent;
    };
    const first = await said();
    expect(first).toBe('$ a question that takes three rows here');
    // jsdom draws nothing, so nothing scrolled: the same mark again, which a screen reader must still hear.
    expect(await said()).not.toBe(first);
    f.nativeElement.remove();
  });

  it('a mark before the emulator loads, or after the terminal is gone, is none (F-037-T03)', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const terminal = f.componentInstance.terminal();
    expect(terminal.mark()).toBe(false);
    f.destroy();
    expect(terminal.mark()).toBe(false);
    expect(terminal.nextMark()).toBe(false);
  });
});
