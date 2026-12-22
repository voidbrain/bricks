import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxButton } from './public-api';

@Component({
  imports: [BxButton],
  template: `
    <bx-button id="plain">Plain</bx-button>
    <bx-button id="wide" variant="primary" [block]="block()">Start camera</bx-button>
  `,
})
class BlockHost {
  readonly block = signal(true);
}

describe('bx-button block (F-009-T03, for FPVBuddy:F-008-T03)', () => {
  it('marks the host as a block button only when asked, and keeps its inner button', async () => {
    const fixture = TestBed.createComponent(BlockHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const plain = root.querySelector<HTMLElement>('#plain')!;
    const wide = root.querySelector<HTMLElement>('#wide')!;

    expect(plain.hasAttribute('data-block')).toBe(false);
    expect(wide.hasAttribute('data-block')).toBe(true);
    expect(wide.querySelector('button')?.getAttribute('data-variant')).toBe('primary');

    fixture.componentInstance.block.set(false);
    await fixture.whenStable();
    expect(wide.hasAttribute('data-block')).toBe(false);
  });
});
