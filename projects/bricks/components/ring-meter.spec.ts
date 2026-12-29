import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxRingMeter, BxRingStack } from './ring-meter';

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

@Component({
  imports: [BxRingMeter, BxRingStack],
  template: `
    <bx-ring-stack>
      <bx-ring-meter label="Session 97% used" [value]="97" tone="danger" />
      <bx-ring-meter label="Week 26% used" [value]="26" size="inner" />
    </bx-ring-stack>
  `,
})
class StackHost {}

describe('bx-ring-stack', () => {
  it('holds two meters, each still named and read by itself, the second drawn inside the first', async () => {
    const fixture = TestBed.createComponent(StackHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const meters = [...el.querySelectorAll('bx-ring-stack > [role="meter"]')];
    expect(meters.map((m) => m.getAttribute('aria-label'))).toEqual([
      'Session 97% used',
      'Week 26% used',
    ]);
    expect(meters.map((m) => m.getAttribute('data-size'))).toEqual(['md', 'inner']);
    expect(meters.map((m) => m.getAttribute('aria-valuenow'))).toEqual(['97', '26']);
    expect(el.querySelector('bx-ring-stack')!.hasAttribute('role')).toBe(false);
  });
});
