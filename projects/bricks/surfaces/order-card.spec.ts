import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxOrderCard,
  BxSurface,
  orderAnswer,
  validateSurfaceResult,
  type OrderAnswer,
  type OrderLabels,
} from './public-api';

// An invented queue.
const order = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-order-card',
  props: {
    title: 'Night queue',
    prompt: 'Put tonight’s steps in order',
    items: [
      { id: 'relay', label: 'Relay pairing', detail: '2 h agent' },
      { id: 'garden', label: 'Garden sensors' },
      { id: 'docs', label: 'Docs pass' },
    ],
    ...props,
  },
});

describe('order surface validation (F-021-T03)', () => {
  it('accepts an order and returns only the named fields', () => {
    const r = validateSurfaceResult(order());
    expect(r.ok && r.surface).toEqual(order());
  });

  it.each([
    ['one item', { items: [{ id: 'a', label: 'A' }] }],
    [
      'too many items',
      { items: Array.from({ length: 51 }, (_, i) => ({ id: `i${i}`, label: 'I' })) },
    ],
    [
      'a repeated id',
      {
        items: [
          { id: 'a', label: 'A' },
          { id: 'a', label: 'B' },
        ],
      },
    ],
    [
      'a long label',
      {
        items: [
          { id: 'a', label: 'x'.repeat(201) },
          { id: 'b', label: 'B' },
        ],
      },
    ],
    [
      'an extra item key',
      {
        items: [
          { id: 'a', label: 'A', src: 'x' },
          { id: 'b', label: 'B' },
        ],
      },
    ],
    ['no title', { title: '' }],
    ['an extra prop', { order: ['a'] }],
  ])('rejects %s', (_, props) => {
    expect(validateSurfaceResult(order(props)).ok).toBe(false);
  });
});

describe('orderAnswer (F-021-T03)', () => {
  const props = order().props as Parameters<typeof orderAnswer>[0];
  it('answers a reordering of every item id once, or null', () => {
    expect(orderAnswer(props, ['docs', 'relay', 'garden'])).toEqual({
      order: ['docs', 'relay', 'garden'],
    });
    expect(orderAnswer(props, ['docs', 'relay'])).toBeNull();
    expect(orderAnswer(props, ['docs', 'docs', 'relay'])).toBeNull();
    expect(orderAnswer(props, ['docs', 'relay', 'other'])).toBeNull();
  });
});

@Component({
  imports: [BxOrderCard],
  template: `<bx-order-card [surface]="surface()" [labels]="labels()" (answered)="answers.push($event)" />`,
})
class CardHost {
  readonly surface = signal<unknown>(order());
  readonly labels = signal<Partial<OrderLabels>>({});
  readonly answers: OrderAnswer[] = [];
}

async function card() {
  const fixture = TestBed.createComponent(CardHost);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const send = () => el.querySelector<HTMLButtonElement>('bx-button.bx-order-card-send button')!;
  return { fixture, el, host: fixture.componentInstance, send };
}

describe('order card (F-021-T03)', () => {
  it('lists the items to reorder by keyboard or buttons; Send emits the new order of ids', async () => {
    const { fixture, el, host, send } = await card();
    expect(el.querySelector('bx-sortable-list ul')?.getAttribute('aria-label')).toBe(
      'Put tonight’s steps in order',
    );
    el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="docs"] .bx-sortable-list-move-up',
    )!.click();
    await fixture.whenStable();
    const grip = el.querySelector<HTMLButtonElement>(
      '.bx-sortable-list-item[data-item-id="relay"] .bx-sortable-list-handle',
    )!;
    for (const k of [' ', 'ArrowDown', ' '])
      grip.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    await fixture.whenStable();
    send().click();
    expect(host.answers).toEqual([{ order: ['docs', 'relay', 'garden'] }]);
  });

  it('sends the given order unchanged too', async () => {
    const { host, send } = await card();
    send().click();
    expect(host.answers).toEqual([{ order: ['relay', 'garden', 'docs'] }]);
  });

  it('takes Italian labels, shows hostile text as text and a fallback for another payload', async () => {
    const { fixture, el, host, send } = await card();
    host.labels.set({ send: 'Invia', list: { reorder: 'Riordina {item}' } });
    host.surface.set(
      order({
        items: [
          { id: 'a', label: '<img src=x onerror=alert(1)>' },
          { id: 'b', label: 'B' },
        ],
      }),
    );
    await fixture.whenStable();
    expect(send().textContent?.trim()).toBe('Invia');
    expect(el.querySelector('.bx-sortable-list-handle')?.getAttribute('aria-label')).toBe(
      'Riordina <img src=x onerror=alert(1)>',
    );
    expect(el.querySelector('img')).toBeNull();
    host.surface.set({
      version: 1,
      component: 'nerv-status-card',
      props: { title: 'T', detail: 'D', status: 'ok' },
    });
    await fixture.whenStable();
    expect(el.querySelector('bx-sortable-list')).toBeNull();
    expect(el.textContent).toContain('Invalid surface');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" (answered)="answers.push($event)" />`,
})
class RendererHost {
  readonly surface = order();
  readonly answers: unknown[] = [];
}

describe('bx-surface order (F-021-T03)', () => {
  it('renders the order card and emits the answer with its component', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLButtonElement>('bx-button.bx-order-card-send button')!.click();
    expect(fixture.componentInstance.answers).toEqual([
      { component: 'nerv-order-card', answer: { order: ['relay', 'garden', 'docs'] } },
    ]);
  });
});
