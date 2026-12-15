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
});
