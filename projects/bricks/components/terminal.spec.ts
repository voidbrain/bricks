import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxTerminal, type TerminalSize } from './terminal';

@Component({
  imports: [BxTerminal],
  template: `
    <bx-terminal
      label="Relay shell"
      (key)="keys.push($event)"
      (paste)="pastes.push($event)"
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

async function setup() {
  const f = TestBed.createComponent(Host);
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  await f.whenStable();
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
    host.terminal().resize(100, 30);
    expect(host.sizes.at(-1)).toEqual({ cols: 100, rows: 30 });
    f.nativeElement.remove();
  });
});
