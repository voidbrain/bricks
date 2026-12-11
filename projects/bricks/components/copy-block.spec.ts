import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BxCopyBlock } from './copy-block';

@Component({
  imports: [BxCopyBlock],
  template: `<bx-copy-block [text]="text()" copyLabel="Copia il comando" copiedLabel="Copiato" />`,
})
class Host {
  readonly text = signal('npm run check:fast\nnpm test');
}

async function render(write: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: write },
    configurable: true,
  });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  return { fixture, el, button: el.querySelector('bx-icon-button button') as HTMLButtonElement };
}

describe('bx-copy-block', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the text as it is, lines kept, in a monospace block', async () => {
    const { el } = await render(async () => undefined);
    expect(el.querySelector('pre code')?.textContent).toBe('npm run check:fast\nnpm test');
  });

  it('renders markup in the text as text', async () => {
    const { fixture, el } = await render(async () => undefined);
    fixture.componentInstance.text.set('<img src=x onerror=alert(1)>');
    await fixture.whenStable();
    expect(el.querySelector('pre img')).toBeNull();
    expect(el.querySelector('pre code')?.textContent).toBe('<img src=x onerror=alert(1)>');
  });

  it("names its copy button in the host's words and puts exactly the text on the clipboard, then says so politely", async () => {
    const write = vi.fn(async (_text: string) => undefined);
    const { fixture, el, button } = await render(write);
    expect(button.getAttribute('aria-label')).toBe('Copia il comando');
    const status = el.querySelector('[role="status"]') as HTMLElement;
    expect(status.textContent?.trim()).toBe('');
    button.click();
    await fixture.whenStable();
    expect(write).toHaveBeenCalledWith('npm run check:fast\nnpm test');
    expect(status.textContent?.trim()).toBe('Copiato');
  });

  it('claims nothing when the clipboard refuses', async () => {
    const { fixture, el, button } = await render(async () => Promise.reject(new Error('denied')));
    button.click();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('');
  });

  it('a new text clears the copied note', async () => {
    const { fixture, el, button } = await render(async () => undefined);
    button.click();
    await fixture.whenStable();
    fixture.componentInstance.text.set('npm run build');
    await fixture.whenStable();
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('');
  });
});
