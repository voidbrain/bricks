import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxCard } from './card';

@Component({
  imports: [BxCard],
  template: `
    <bx-card heading="Planned" quiet style="--bx-card-title-size: 14px" id="sized"><p>Body</p></bx-card>
  `,
})
class Host {}

/** F-033-T46: a page sets the card title's size through --bx-card-title-size; the default stays today's 12 px. */
describe('bx-card title size', () => {
  it('draws the title from --bx-card-title-size, defaulting to the small size', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const card: HTMLElement = fixture.nativeElement.querySelector('#sized');
    expect(card.style.getPropertyValue('--bx-card-title-size')).toBe('14px');
    const css = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('\n');
    const rule = /\.bx-card-title(?:\[[^\]]*\])?\s*\{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(rule).toContain('font-size: var(--bx-card-title-size, var(--bx-font-size-sm))');
  });
});
