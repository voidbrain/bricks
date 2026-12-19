import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxChoiceCard,
  BxSurface,
  choiceAnswer,
  validateSurfaceResult,
  type ChoiceAnswer,
  type ChoiceLabels,
} from './public-api';

// An invented question.
const choice = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-choice-card',
  props: {
    title: 'Next step',
    prompt: 'Which step should run tonight?',
    multiple: false,
    allowOther: true,
    options: [
      { id: 'relay', label: 'Relay pairing', hint: '2 h agent' },
      { id: 'garden', label: 'Garden sensors' },
      { id: 'docs', label: 'Docs pass' },
    ],
    ...props,
  },
});

describe('choice surface validation (F-021-T02)', () => {
  it('accepts a choice and returns only the named fields', () => {
    const r = validateSurfaceResult(choice());
    expect(r.ok && r.surface).toEqual(choice());
  });

  it.each([
    ['one option', { options: [{ id: 'a', label: 'A' }] }],
    [
      'too many options',
      { options: Array.from({ length: 21 }, (_, i) => ({ id: `o${i}`, label: 'O' })) },
    ],
    [
      'a repeated option id',
      {
        options: [
          { id: 'a', label: 'A' },
          { id: 'a', label: 'B' },
        ],
      },
    ],
    [
      'an empty label',
      {
        options: [
          { id: 'a', label: '' },
          { id: 'b', label: 'B' },
        ],
      },
    ],
    [
      'an extra option key',
      {
        options: [
          { id: 'a', label: 'A', html: '<b>' },
          { id: 'b', label: 'B' },
        ],
      },
    ],
    ['multiple as text', { multiple: 'yes' }],
    ['no prompt', { prompt: '' }],
    ['an extra prop', { answer: 'relay' }],
  ])('rejects %s', (_, props) => {
    expect(validateSurfaceResult(choice(props)).ok).toBe(false);
  });
});

describe('choiceAnswer (F-021-T02)', () => {
  const props = choice().props as Parameters<typeof choiceAnswer>[0];
  it('answers option ids and the Other text, or null when the answer is not valid', () => {
    expect(choiceAnswer(props, ['garden'], null)).toEqual({ optionIds: ['garden'], other: null });
    expect(choiceAnswer(props, [], '  Later  ')).toEqual({ optionIds: [], other: 'Later' });
    expect(choiceAnswer(props, [], null)).toBeNull();
    expect(choiceAnswer(props, ['garden', 'docs'], null)).toBeNull();
    expect(choiceAnswer(props, ['garden'], 'and more')).toBeNull();
    expect(choiceAnswer(props, ['unknown'], null)).toBeNull();
    expect(choiceAnswer(props, [], '   ')).toBeNull();
    expect(choiceAnswer(props, [], 'x'.repeat(501))).toBeNull();
    expect(choiceAnswer({ ...props, allowOther: false }, [], 'Later')).toBeNull();
    const many = { ...props, multiple: true };
    expect(choiceAnswer(many, ['docs', 'relay'], 'Later')).toEqual({
      optionIds: ['relay', 'docs'],
      other: 'Later',
    });
  });
});

@Component({
  imports: [BxChoiceCard],
  template: `<bx-choice-card [surface]="surface()" [labels]="labels()" (answered)="answers.push($event)" />`,
})
class CardHost {
  readonly surface = signal<unknown>(choice());
  readonly labels = signal<Partial<ChoiceLabels>>({});
  readonly answers: ChoiceAnswer[] = [];
}

async function card() {
  const fixture = TestBed.createComponent(CardHost);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const send = () => el.querySelector<HTMLButtonElement>('bx-button.bx-choice-card-send button')!;
  return { fixture, el, host: fixture.componentInstance, send };
}

describe('choice card (F-021-T02)', () => {
  it('is a fieldset of radios named by the prompt; Send emits the picked option once it is valid', async () => {
    const { fixture, el, host, send } = await card();
    expect(el.querySelector('fieldset legend')?.textContent?.trim()).toBe(
      'Which step should run tonight?',
    );
    const radios = [...el.querySelectorAll<HTMLInputElement>('input[type=radio]')];
    expect(radios).toHaveLength(4);
    expect(el.querySelector('label[for="' + radios[0]!.id + '"]')?.textContent).toContain(
      'Relay pairing',
    );
    expect(send().disabled).toBe(true);
    radios[1]!.click();
    await fixture.whenStable();
    expect(send().disabled).toBe(false);
    send().click();
    expect(host.answers).toEqual([{ optionIds: ['garden'], other: null }]);
  });

  it('takes an Other answer typed in its field', async () => {
    const { fixture, el, host, send } = await card();
    const other = el.querySelector<HTMLInputElement>('input.bx-choice-card-other-text')!;
    expect(other.disabled).toBe(true);
    el.querySelector<HTMLInputElement>('input[type=radio][value="__other"]')!.click();
    await fixture.whenStable();
    expect(other.disabled).toBe(false);
    expect(send().disabled).toBe(true);
    other.value = 'Wait for the owner';
    other.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    send().click();
    expect(host.answers).toEqual([{ optionIds: [], other: 'Wait for the owner' }]);
  });

  it('uses checkboxes when several may be picked', async () => {
    const { fixture, el, host, send } = await card();
    host.surface.set(choice({ multiple: true, allowOther: false }));
    await fixture.whenStable();
    const boxes = [...el.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
    expect(boxes).toHaveLength(3);
    boxes[2]!.click();
    boxes[0]!.click();
    await fixture.whenStable();
    send().click();
    expect(host.answers).toEqual([{ optionIds: ['relay', 'docs'], other: null }]);
  });

  it('takes Italian labels, shows hostile text as text and a fallback for another payload', async () => {
    const { fixture, el, host, send } = await card();
    host.labels.set({ other: 'Altro', otherField: 'La tua risposta', send: 'Invia' });
    host.surface.set(choice({ prompt: '<img src=x onerror=alert(1)>' }));
    await fixture.whenStable();
    expect(send().textContent?.trim()).toBe('Invia');
    expect(el.textContent).toContain('Altro');
    expect(el.querySelector('input.bx-choice-card-other-text')?.getAttribute('aria-label')).toBe(
      'La tua risposta',
    );
    expect(el.querySelector('img')).toBeNull();
    host.surface.set({
      version: 1,
      component: 'nerv-status-card',
      props: { title: 'T', detail: 'D', status: 'ok' },
    });
    await fixture.whenStable();
    expect(el.querySelector('fieldset')).toBeNull();
    expect(el.textContent).toContain('Invalid surface');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" [labels]="{ choice: { send: 'Invia' } }" (answered)="answers.push($event)" />`,
})
class RendererHost {
  readonly surface = choice();
  readonly answers: unknown[] = [];
}

describe('bx-surface choice (F-021-T02)', () => {
  it('renders the choice card, forwards labels and emits the answer with its component', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLInputElement>('input[type=radio]')!.click();
    await fixture.whenStable();
    const send = el.querySelector<HTMLButtonElement>('bx-button.bx-choice-card-send button')!;
    expect(send.textContent?.trim()).toBe('Invia');
    send.click();
    expect(fixture.componentInstance.answers).toEqual([
      { component: 'nerv-choice-card', answer: { optionIds: ['relay'], other: null } },
    ]);
  });
});
