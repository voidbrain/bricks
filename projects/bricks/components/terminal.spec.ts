import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxTerminal } from './terminal';

@Component({
  imports: [BxTerminal],
  template: `<bx-terminal
    label="Coding session"
    (typed)="typed.push($event)"
    (pasted)="pasted.push($event)"
    (resized)="sizes.push($event)"
  />`,
})
class Host {
  readonly terminal = viewChild.required(BxTerminal);
  readonly typed: string[] = [];
  readonly pasted: string[] = [];
  readonly sizes: { cols: number; rows: number }[] = [];
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    el,
    host: fixture.componentInstance,
    terminal: fixture.componentInstance.terminal(),
  };
}

function paste(el: HTMLElement, text: string): void {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
  (el.querySelector('textarea') as HTMLTextAreaElement).dispatchEvent(event);
}

describe('bx-terminal', () => {
  it('shows the bytes written to it', async () => {
    const { terminal } = await render();
    await terminal.write('hello\r\n');
    await terminal.write(new TextEncoder().encode('from bytes'));
    expect(terminal.screenText()).toContain('hello');
    expect(terminal.screenText()).toContain('from bytes');
  });

  it('has an accessible name and the emulator screen-reader mode on', async () => {
    const { el } = await render();
    expect(el.querySelector('bx-terminal')?.getAttribute('aria-label')).toBe('Coding session');
    expect(el.querySelector('textarea')?.getAttribute('aria-label')).toBe('Coding session');
    expect(el.querySelector('.xterm-accessibility')).not.toBeNull();
  });

  it('emits a typed key', async () => {
    const { el, host } = await render();
    const key = new KeyboardEvent('keydown', {
      key: 'Enter',
      code: 'Enter',
      keyCode: 13,
      bubbles: true,
      cancelable: true,
    });
    el.querySelector('textarea')?.dispatchEvent(key);
    expect(host.typed).toEqual(['\r']);
    expect(host.pasted).toEqual([]);
  });

  it('emits a paste as pasted, not as typed keys', async () => {
    const { el, host } = await render();
    paste(el, 'npm test');
    expect(host.pasted).toEqual(['npm test']);
    expect(host.typed).toEqual([]);
  });

  it('emits the new size in columns and rows on a resize', async () => {
    const { terminal, host } = await render();
    terminal.resize(100, 30);
    expect(host.sizes.at(-1)).toEqual({ cols: 100, rows: 30 });
  });
});
