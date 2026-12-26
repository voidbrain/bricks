import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxUsageMeter, type UsageMeterAppearance, type UsageMeterLabels } from './usage-meter';

// F-057-T02: one compact tile per host metric (NERV:F-215).
@Component({
  imports: [BxUsageMeter],
  template: `
    <bx-usage-meter
      label="CPU"
      [value]="value()"
      [limit]="limit()"
      [unit]="unit()"
      [appearance]="appearance()"
      [high]="high()"
      [full]="full()"
      [detail]="detail()"
      [samples]="samples()"
      [labels]="labels()"
    />
  `,
})
class Host {
  readonly value = signal<number | null>(40);
  readonly limit = signal(100);
  readonly unit = signal('%');
  readonly appearance = signal<UsageMeterAppearance>('bar');
  readonly high = signal(75);
  readonly full = signal(90);
  readonly detail = signal('');
  readonly samples = signal<readonly (number | null)[]>([]);
  readonly labels = signal<Partial<UsageMeterLabels>>({});
}

async function render(set: (h: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  set(fixture.componentInstance);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const text = (selector: string) => el.querySelector(selector)?.textContent?.trim();
  return {
    fixture,
    host: fixture.componentInstance,
    el,
    text,
    meter: () => el.querySelector('[role="meter"]')!,
    word: () => text('bx-badge'),
  };
}

describe('bx-usage-meter (F-057-T02)', () => {
  it('is a tile named by its label with the value, and a bar meter saying the value and the state', async () => {
    const { el, text, meter, word } = await render();
    const tile = el.querySelector('[role="group"]')!;
    expect(el.querySelector(`#${tile.getAttribute('aria-labelledby')}`)!.textContent).toBe('CPU');
    expect(text('.bx-stat-value')).toBe('40 %');
    expect(word()).toBe('ok');
    expect(meter().tagName).toBe('BX-METER');
    expect(meter().getAttribute('aria-label')).toBe('CPU');
    expect(meter().getAttribute('aria-valuenow')).toBe('40');
    expect(meter().getAttribute('aria-valuemax')).toBe('100');
    expect(meter().getAttribute('aria-valuetext')).toBe('40 %, ok');
    expect(el.querySelector('bx-sparkline')).toBeNull();
    expect(el.querySelector('.bx-stat-detail')).toBeNull();
  });

  it('says the value of its limit when the limit is not 100 %', async () => {
    const { text, meter } = await render((h) => {
      h.value.set(12.4);
      h.limit.set(32);
      h.unit.set('GB');
    });
    expect(text('.bx-stat-value')).toBe('12.4 of 32 GB');
    expect(meter().getAttribute('aria-valuemax')).toBe('32');
    expect(meter().getAttribute('aria-valuetext')).toBe('12.4 of 32 GB, ok');
  });

  for (const appearance of ['bar', 'ring'] as const)
    for (const [value, state, tone] of [
      [149.9, 'ok', 'ok'],
      [150, 'high', 'warn'],
      [179.9, 'high', 'warn'],
      [180, 'full', 'danger'],
      [240, 'full', 'danger'],
    ] as const)
      it(`${appearance}: ${value} of 200 is ${state}, in a word and the ${tone} tone`, async () => {
        const { meter, word } = await render((h) => {
          h.appearance.set(appearance);
          h.limit.set(200);
          h.value.set(value);
        });
        expect(meter().tagName).toBe(appearance === 'bar' ? 'BX-METER' : 'BX-RING-METER');
        expect(word()).toBe(state);
        expect(meter().getAttribute('data-tone')).toBe(tone);
        expect(meter().getAttribute('aria-valuetext')).toContain(`, ${state}`);
      });

  it('takes its own thresholds, in percent of the limit', async () => {
    const { host, fixture, word } = await render((h) => {
      h.high.set(30);
      h.full.set(50);
    });
    expect(word()).toBe('high');
    host.value.set(50);
    await fixture.whenStable();
    expect(word()).toBe('full');
  });

  for (const appearance of ['bar', 'ring'] as const)
    it(`${appearance}: an unknown value says not available with an empty meter and no state`, async () => {
      const { el, text, meter, word } = await render((h) => {
        h.appearance.set(appearance);
        h.value.set(null);
      });
      expect(text('.bx-stat-value')).toBe('not available');
      expect(word()).toBeUndefined();
      expect(meter().getAttribute('aria-valuetext')).toBe('not available');
      expect(meter().getAttribute('data-tone')).toBe('neutral');
      if (appearance === 'bar')
        expect(el.querySelector<HTMLElement>('.bx-meter-fill')!.style.inlineSize).toBe('0%');
      else expect(el.querySelector('.bx-ring-meter-arc')).toBeNull();
    });

  it('has no state without a usable limit', async () => {
    const { text, word } = await render((h) => h.limit.set(0));
    expect(text('.bx-stat-value')).toBe('not available');
    expect(word()).toBeUndefined();
  });

  it('shows the detail line, and a sparkline of the samples from 0 to the limit', async () => {
    const { el, text } = await render((h) => {
      h.detail.set('swap 1.2 GB');
      h.samples.set([0, null, 50, 100]);
    });
    expect(text('.bx-stat-detail')).toBe('swap 1.2 GB');
    expect(el.querySelector('bx-sparkline svg')!.getAttribute('aria-label')).toBe('CPU, recent');
    expect(text('bx-sparkline desc')).toBe('latest 100, min 0, max 100');
    expect(el.querySelector('.bx-sparkline-line')!.getAttribute('d')).toBe(
      'M 0 23 M 66.67 12 L 100 1',
    );
  });

  it("says every word in the host's language", async () => {
    const labels: UsageMeterLabels = {
      ok: 'bene',
      high: 'alto',
      full: 'pieno',
      unknown: 'non disponibile',
      of: 'di',
      recent: 'recente',
      latest: 'ultimo',
      min: 'minimo',
      max: 'massimo',
      empty: 'nessun campione',
    };
    const { el, host, fixture, text, meter, word } = await render((h) => {
      h.labels.set(labels);
      h.appearance.set('ring');
      h.value.set(30);
      h.limit.set(32);
      h.unit.set('GB');
      h.samples.set([30]);
    });
    expect(word()).toBe('pieno');
    expect(meter().getAttribute('aria-valuetext')).toBe('30 di 32 GB, pieno');
    expect(el.querySelector('bx-sparkline svg')!.getAttribute('aria-label')).toBe('CPU, recente');
    expect(text('bx-sparkline desc')).toBe('ultimo 30, minimo 30, massimo 30');
    host.value.set(null);
    await fixture.whenStable();
    expect(meter().getAttribute('aria-valuetext')).toBe('non disponibile');
  });
});
