import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxCard } from './card';

@Component({
  imports: [BxCard],
  template: `
    <bx-card id="before" heading="Before"><p>Body</p></bx-card>
    <bx-card id="flow" heading="Flow" flow><p>Body</p></bx-card>
  `,
})
class Host {}

/** F-101-T01: plain flow is asked for by name; the head's line and alignment and the title's type fall back to today's. */
describe('bx-card in plain flow, its head and title tokens', () => {
  it('marks only the card that asks, and reads its tokens with the old look as fallback', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('#before')!.className).toBe('');
    expect(root.querySelector('#flow')!.className).toBe('bx-card-flow');
    const css = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('\n');
    const rule = (name: string) =>
      new RegExp(`\\.${name}(?:\\[[^\\]]*\\])?\\s*\\{[^}]*\\}`).exec(css)?.[0] ?? '';
    expect(rule('bx-card-head')).toContain(
      'border-block-end: var(--bx-card-header-line, var(--bx-line-width) solid var(--bx-card-border))',
    );
    expect(rule('bx-card-head')).toContain('align-items: var(--bx-card-header-align, center)');
    expect(rule('bx-card-title')).toContain(
      'line-height: var(--bx-card-title-line-height, var(--bx-line-height-tight))',
    );
    expect(rule('bx-card-title')).toContain(
      'font-weight: var(--bx-card-title-weight, var(--bx-font-weight-bold))',
    );
  });
});
