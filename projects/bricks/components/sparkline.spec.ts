import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxSparkline, sparklinePaths } from './sparkline';

@Component({
  imports: [BxSparkline],
  template: `
    <bx-sparkline
      label="CPU, last minute"
      [values]="values()"
      [min]="min()"
      [max]="max()"
      [fill]="fill()"
      tone="warn"
    />
  `,
})
class Host {
  readonly values = signal<readonly (number | null)[]>([10, 30, 20]);
  readonly min = signal<number | null>(null);
  readonly max = signal<number | null>(null);
  readonly fill = signal(false);
}

describe('sparklinePaths (F-057-T01)', () => {
  it('maps samples oldest first across the width and the domain onto the height, top for max', () => {
    const { line } = sparklinePaths([0, 10, 5], 0, 10, 24);
    expect(line).toBe('M 0 23 L 50 1 L 100 12');
  });

  it('breaks the line at a null sample and starts again after it', () => {
    const { line } = sparklinePaths([0, null, 10, 10], 0, 10, 24);
    expect(line).toBe('M 0 23 M 66.67 1 L 100 1');
  });

  it('closes a fill under each run down to the bottom', () => {
    const { area } = sparklinePaths([0, 10], 0, 10, 24);
    expect(area).toBe('M 0 23 L 100 1 L 100 24 L 0 24 Z');
  });

  it('draws nothing for no samples, and one sample as a flat line in the middle of a flat domain', () => {
    expect(sparklinePaths([], 0, 1, 24).line).toBe('');
    expect(sparklinePaths([5], 5, 5, 24).line).toBe('M 0 12 L 100 12');
  });
});

describe('BxSparkline (F-057-T01)', () => {
  function setup() {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    return { f, el, svg: () => el.querySelector('svg')! };
  }

  it('is an image named by the host with the latest, min and max in its description; no axes or labels', () => {
    const { el, svg } = setup();
    expect(svg().getAttribute('role')).toBe('img');
    expect(svg().getAttribute('aria-label')).toBe('CPU, last minute');
    const desc = el.querySelector('desc')!;
    expect(desc.textContent!.trim()).toBe('latest 20, min 10, max 30');
    expect(svg().getAttribute('aria-describedby')).toBe(desc.id);
    expect(el.querySelectorAll('text, line, table').length).toBe(0);
  });

  it('fills its width, takes its height (24 px by default) and draws the line in its tone', () => {
    const { el, svg } = setup();
    expect(svg().getAttribute('preserveAspectRatio')).toBe('none');
    expect(svg().getAttribute('height')).toBe('24');
    expect(svg().getAttribute('width')).toBe('100%');
    const line = el.querySelector<SVGPathElement>('path.bx-sparkline-line')!;
    expect(line.getAttribute('stroke')).toContain('--bx-warn');
    expect(el.querySelector('path.bx-sparkline-area')).toBeNull();
  });

  it('uses the fixed min and max when given, and draws the fill when asked', () => {
    const { f, el } = setup();
    f.componentInstance.min.set(0);
    f.componentInstance.max.set(100);
    f.componentInstance.fill.set(true);
    f.detectChanges();
    expect(el.querySelector('path.bx-sparkline-line')!.getAttribute('d')).toBe(
      sparklinePaths([10, 30, 20], 0, 100, 24).line,
    );
    expect(el.querySelector('path.bx-sparkline-area')).not.toBeNull();
  });

  it('takes a bare fill attribute as on', () => {
    @Component({
      imports: [BxSparkline],
      template: `<bx-sparkline label="CPU" [values]="[1, 2]" fill />`,
    })
    class Bare {}
    const f = TestBed.createComponent(Bare);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('path.bx-sparkline-area')).not.toBeNull();
  });

  it('a new sample redraws the same path element', () => {
    const { f, el } = setup();
    const before = el.querySelector('path.bx-sparkline-line');
    f.componentInstance.values.set([10, 30, 20, 40]);
    f.detectChanges();
    expect(el.querySelector('path.bx-sparkline-line')).toBe(before);
    expect(el.querySelector('desc')!.textContent!.trim()).toBe('latest 40, min 10, max 40');
  });

  it('says no samples when there are none, and the last known sample when the latest is null', () => {
    const { f, el } = setup();
    f.componentInstance.values.set([5, null]);
    f.detectChanges();
    expect(el.querySelector('desc')!.textContent!.trim()).toBe('latest 5, min 5, max 5');
    f.componentInstance.values.set([]);
    f.detectChanges();
    expect(el.querySelector('desc')!.textContent!.trim()).toBe('no samples');
  });
});
