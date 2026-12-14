import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxMockCompare, type MockCompareMode, type MockPicture } from './mock-compare';

const MOCKS: MockPicture[] = [
  { src: 'a.png', alt: 'Mock A', caption: 'a.png', date: '13 Dec', datetime: '2026-12-13' },
  { src: 'b.png', alt: 'Mock B', caption: 'b.png' },
];
const BUILT: MockPicture = { src: 'built.png', alt: 'Built page', caption: 'Built' };

@Component({
  imports: [BxMockCompare],
  template: `
    <bx-mock-compare
      [pictures]="pictures()"
      [built]="built()"
      [matches]="matches()"
      state="Matches"
      [(mode)]="mode"
      [(chosen)]="chosen"
      [(fade)]="fade"
    />
  `,
})
class Host {
  readonly pictures = signal(MOCKS);
  readonly built = signal<MockPicture | null>(BUILT);
  readonly matches = signal(true);
  readonly mode = signal<MockCompareMode>('beside');
  readonly chosen = signal(0);
  readonly fade = signal(50);
}

function setup(change?: (h: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  change?.(fixture.componentInstance);
  fixture.detectChanges();
  return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

describe('bx-mock-compare (F-052)', () => {
  it('shows every mock picture and the built screenshot beside, captioned and dated, and the match line', () => {
    const { el } = setup();
    expect(el.querySelectorAll('figure').length).toBe(3);
    expect(el.querySelector('.bx-mc-state')!.textContent!.trim()).toBe('Matches');
    expect(el.querySelector('.bx-mc-state')!.classList).toContain('bx-mc-ok');
    expect(el.querySelector('figcaption time')!.getAttribute('datetime')).toBe('2026-12-13');
    expect(el.querySelectorAll('figcaption')[1].textContent!.trim()).toBe('b.png');
  });

  it('keeps an empty slot and no mode switch without a built screenshot', () => {
    const { el } = setup((h) => {
      h.built.set(null);
      h.mode.set('overlay');
    });
    expect(el.querySelectorAll('figure').length).toBe(2);
    expect(el.querySelector('.bx-mc-empty')!.textContent!.trim()).toBe(
      'No screenshot of the build yet',
    );
    expect(el.querySelectorAll('button').length).toBe(0);
  });

  it('lays the screenshot over the chosen mock and binds mode, chosen and fade both ways', () => {
    const { fixture, host, el } = setup();
    el.querySelectorAll('button')[1].click();
    fixture.detectChanges();
    expect(host.mode()).toBe('overlay');
    expect(el.querySelectorAll('figure').length).toBe(1);
    const top = el.querySelector<HTMLImageElement>('img.bx-mc-top')!;
    expect(top.style.opacity).toBe('0.5');
    const range = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    range.value = '80';
    range.dispatchEvent(new Event('input'));
    const select = el.querySelector<HTMLSelectElement>('select')!;
    select.value = '1';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(host.fade()).toBe(80);
    expect(host.chosen()).toBe(1);
    expect(top.style.opacity).toBe('0.8');
    expect(el.querySelector<HTMLImageElement>('.bx-mc-stack img')!.alt).toBe('Mock B');
  });

  it('shows no mock choice for a single picture and clamps a chosen index past the end', () => {
    const { el } = setup((h) => {
      h.pictures.set([MOCKS[0]]);
      h.mode.set('overlay');
      h.chosen.set(4);
    });
    expect(el.querySelector('select')).toBeNull();
    expect(el.querySelector<HTMLImageElement>('.bx-mc-stack img')!.alt).toBe('Mock A');
  });
});
