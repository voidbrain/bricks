import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxStatusCard, type StatusLabels } from './status-card';
import { BxSurface, type SurfaceLabels } from './surface-renderer';

const payload = (status: 'ok' | 'waiting' | 'error'): unknown => ({
  version: 1,
  component: 'nerv-status-card',
  props: { title: 'Nodo', detail: 'Ultimo battito 12 s fa.', status },
});

@Component({
  imports: [BxStatusCard],
  template: `<bx-status-card [surface]="surface()" [labels]="labels()" />`,
})
class CardHost {
  readonly surface = signal<unknown>(payload('ok'));
  readonly labels = signal<Partial<StatusLabels>>({});
}

async function card(surface: unknown, labels: Partial<StatusLabels> = {}): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(CardHost);
  fixture.componentInstance.surface.set(surface);
  fixture.componentInstance.labels.set(labels);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

const badge = (el: HTMLElement) => el.querySelector('[role=status]')?.textContent?.trim();

describe('bx-status-card labels (F-084-T01, for 𖣂 NERV:F-130-T19)', () => {
  it('shows the bare state word when the consumer passes nothing, as before', async () => {
    expect(badge(await card(payload('ok')))).toBe('ok');
    expect(badge(await card(payload('waiting')))).toBe('waiting');
    expect(badge(await card(payload('error')))).toBe('error');
  });

  it("says the status in the consumer's words, the prefix inside the badge's accessible name", async () => {
    const italian: Partial<StatusLabels> = {
      status: 'Stato',
      ok: 'ok',
      waiting: 'in attesa',
      error: 'errore',
    };
    expect(badge(await card(payload('ok'), italian))).toBe('Stato: ok');
    expect(badge(await card(payload('waiting'), italian))).toBe('Stato: in attesa');
    expect(badge(await card(payload('error'), italian))).toBe('Stato: errore');
    expect(badge(await card(payload('ok'), { status: 'Status' }))).toBe('Status: ok');
  });

  it('keeps the tone by state, whatever the words', async () => {
    const el = await card(payload('waiting'), { waiting: 'in attesa' });
    expect(el.querySelector('bx-badge')?.getAttribute('data-tone')).toBe('accent');
  });

  it("names its fallback in the consumer's words", async () => {
    const other = { version: 1, component: 'nerv-notice-card', props: {} };
    const en = await card(other);
    expect(en.querySelector('h3')?.textContent).toBe('Status');
    expect(en.querySelector('.bx-status-card-detail')?.textContent).toBe('Invalid surface');
    expect(badge(en)).toBe('error');
    const itEl = await card(other, {
      status: 'Stato',
      error: 'errore',
      fallbackTitle: 'Stato',
      invalid: 'Superficie non valida',
    });
    expect(itEl.querySelector('h3')?.textContent).toBe('Stato');
    expect(itEl.querySelector('.bx-status-card-detail')?.textContent).toBe('Superficie non valida');
    expect(badge(itEl)).toBe('Stato: errore');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" [labels]="labels()" />`,
})
class SurfaceHost {
  readonly surface = payload('ok');
  readonly labels = signal<SurfaceLabels>({});
}

describe('bx-surface labels.status (F-084-T01)', () => {
  it('passes the status words to the status card', async () => {
    const fixture = TestBed.createComponent(SurfaceHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(badge(el)).toBe('ok');
    fixture.componentInstance.labels.set({ status: { status: 'Stato' } });
    await fixture.whenStable();
    expect(badge(el)).toBe('Stato: ok');
  });
});
