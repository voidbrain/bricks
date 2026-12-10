import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxSkeleton, type SkeletonShape } from './skeleton';
import { BxSpinner } from './spinner';

@Component({
  imports: [BxSkeleton, BxSpinner],
  template: `
    <bx-skeleton label="Loading the queue" [shape]="shape()" [count]="count()" [widths]="[100, 50]" />
    <bx-spinner label="Refreshing" />
  `,
})
class Host {
  readonly shape = signal<SkeletonShape>('lines');
  readonly count = signal(3);
}

describe('bx-skeleton and bx-spinner (F-039-T01)', () => {
  it('draws placeholder lines with the given count and widths, hidden from readers, and one polite status', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const sk = el.querySelector('bx-skeleton')!;
    const lines = sk.querySelectorAll<HTMLElement>('.bx-skeleton-line');
    expect(lines.length).toBe(3);
    expect([...lines].map((l) => l.style.inlineSize)).toEqual(['100%', '50%', '100%']);
    expect(sk.querySelector('.bx-skeleton-shapes')!.getAttribute('aria-hidden')).toBe('true');
    const status = sk.querySelectorAll('[role="status"]');
    expect(status.length).toBe(1);
    expect(status[0]!.getAttribute('aria-live')).toBe('polite');
    expect(status[0]!.textContent!.trim()).toBe('Loading the queue');
  });

  it('draws a card shape or table-row shapes', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.shape.set('card');
    f.componentInstance.count.set(2);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelectorAll('bx-skeleton .bx-skeleton-card').length).toBe(2);
    f.componentInstance.shape.set('row');
    f.detectChanges();
    const rows = el.querySelectorAll('bx-skeleton .bx-skeleton-row');
    expect(rows.length).toBe(2);
    expect(rows[0]!.querySelectorAll('.bx-skeleton-cell').length).toBeGreaterThan(1);
  });

  it('bx-spinner is an inline shape beside its label, in one polite status', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const sp: HTMLElement = f.nativeElement.querySelector('bx-spinner');
    expect(sp.querySelector('.bx-spinner-ring')!.getAttribute('aria-hidden')).toBe('true');
    const status = sp.querySelector('[role="status"]')!;
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent!.trim()).toBe('Refreshing');
  });
});
