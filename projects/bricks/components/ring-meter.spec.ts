import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxRingMeter } from './ring-meter';

// F-026-T01: a small ring meter for a header line (nerv:F-170-T06, "small donut for each metric").
@Component({
  imports: [BxRingMeter],
  template: `
    <bx-ring-meter
      id="week"
      label="Week 27% used, 30% expected, resets Tue 01:00"
      text="W"
      [value]="value()"
      [threshold]="threshold()"
      tone="warn"
    />
    <bx-ring-meter id="unknown" label="Session usage unknown" text="S" [value]="null" size="sm" />
  `,
})
class Host {
  readonly value = signal<number | null>(27);
  readonly threshold = signal<number | null>(30);
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('bx-ring-meter', () => {
  it('is a meter named by its label, which is also its tooltip', async () => {
    const { el } = await render();
    const m = el.querySelector('#week')!;
    expect(m.getAttribute('role')).toBe('meter');
    expect(m.getAttribute('aria-label')).toBe('Week 27% used, 30% expected, resets Tue 01:00');
    expect(m.getAttribute('title')).toBe('Week 27% used, 30% expected, resets Tue 01:00');
    expect(m.getAttribute('aria-valuemin')).toBe('0');
    expect(m.getAttribute('aria-valuemax')).toBe('100');
    expect(m.getAttribute('aria-valuenow')).toBe('27');
    expect(m.getAttribute('data-tone')).toBe('warn');
  });

  it('fills the arc by value, out of the full circle, and shows the short text inside', async () => {
    const { el, fixture } = await render();
    const arc = () => el.querySelector('#week .bx-ring-meter-arc') as SVGCircleElement;
    expect(arc().getAttribute('stroke-dasharray')).toBe('27 100');
    expect(el.querySelector('#week .bx-ring-meter-text')?.textContent?.trim()).toBe('W');
    fixture.componentInstance.value.set(140);
    await fixture.whenStable();
    expect(arc().getAttribute('stroke-dasharray')).toBe('100 100');
    expect(el.querySelector('#week')?.getAttribute('aria-valuenow')).toBe('100');
  });

  it('marks the threshold with a tick across the ring, and drops it when unset', async () => {
    const { el, fixture } = await render();
    const tick = () => el.querySelector('#week .bx-ring-meter-mark') as SVGLineElement | null;
    expect(tick()).not.toBeNull();
    expect(tick()!.getAttribute('transform')).toBe('rotate(108 18 18)');
    fixture.componentInstance.threshold.set(null);
    await fixture.whenStable();
    expect(tick()).toBeNull();
  });

  it('draws an unknown value as an empty ring, never as zero', async () => {
    const { el } = await render();
    const m = el.querySelector('#unknown')!;
    expect(m.querySelector('.bx-ring-meter-arc')).toBeNull();
    expect(m.querySelector('.bx-ring-meter-track')).not.toBeNull();
    expect(m.getAttribute('aria-valuetext')).toBe('unknown');
    expect(m.getAttribute('data-size')).toBe('sm');
  });
});
