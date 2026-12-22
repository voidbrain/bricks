import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxButton } from './button';
import { BxCard } from './card';

@Component({
  imports: [BxButton, BxCard],
  template: `
    <bx-card id="plain">Text</bx-card>
    <bx-card id="small" compact stretch>Text<bx-button bx-card-grow size="lg">Open</bx-button></bx-card>
  `,
})
class Host {}

describe('bx-card compact and stretch, bx-button lg (F-006-T27)', () => {
  it('marks only the card that asks, and keeps the buttons in the last row', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('#plain')!.className).toBe('');
    const small = root.querySelector('#small')!;
    expect([...small.classList].sort()).toEqual(['bx-card-compact', 'bx-card-stretch']);
    expect(small.querySelector('.bx-card-body')!.lastElementChild!.textContent).toContain('Open');
    expect(small.querySelector('button')!.dataset['size']).toBe('lg');
  });
});
