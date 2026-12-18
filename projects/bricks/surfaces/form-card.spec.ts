import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxFormCard,
  BxSurface,
  formAnswer,
  validateSurfaceResult,
  type FormAnswer,
  type FormLabels,
  type FormSurface,
} from './public-api';

// An invented dose form.
const fields = () => [
  {
    kind: 'number',
    id: 'dose',
    label: 'Dose',
    required: true,
    unit: 'mL',
    min: 0,
    max: 50,
  },
  { kind: 'text', id: 'note', label: 'Note', required: false, maxLength: 20, hint: 'Short' },
  { kind: 'date', id: 'from', label: 'From', required: true, min: '2026-01-01', max: '2026-12-31' },
];
const form = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-form-card',
  props: { title: 'Tank doses', fields: fields(), ...props },
});
const withField = (patch: Record<string, unknown>, at = 0) => ({
  fields: fields().map((f, i) => (i === at ? { ...f, ...patch } : f)),
});

describe('form surface validation (F-021-T06)', () => {
  it('accepts a form and returns only the named fields', () => {
    const r = validateSurfaceResult(form());
    expect(r.ok && r.surface).toEqual(form());
  });

  it.each([
    ['no fields', { fields: [] }],
    [
      'too many fields',
      {
        fields: Array.from({ length: 13 }, (_, i) => ({
          kind: 'text',
          id: `f${i}`,
          label: 'F',
          required: false,
        })),
      },
    ],
    ['a repeated field id', withField({ id: 'note' })],
    ['an unknown kind', withField({ kind: 'color' })],
    ['a minimum above the maximum', withField({ min: 60 })],
    ['a minimum that is not a number', withField({ min: '0' })],
    ['a unit on a text field', withField({ unit: 'mL' }, 1)],
    ['a text limit of 0', withField({ maxLength: 0 }, 1)],
    ['a text limit over 2000', withField({ maxLength: 2001 }, 1)],
    ['a date bound that is no date', withField({ min: '2026-02-30' }, 2)],
    ['required as text', withField({ required: 'yes' })],
    ['an html key', withField({ html: '<b>' })],
    ['an empty title', { title: '' }],
    ['an extra prop', { values: {} }],
  ])('rejects %s', (_, props) => {
    expect(validateSurfaceResult(form(props)).ok).toBe(false);
  });
});

describe('formAnswer (F-021-T06)', () => {
  const props = () => (validateSurfaceResult(form()) as { surface: FormSurface }).surface.props;

  it('returns typed values: a number (comma or point), trimmed text, a date, null for an empty optional', () => {
    expect(formAnswer(props(), { dose: ' 2,5 ', note: '  ', from: '2026-03-01' })).toEqual({
      ok: true,
      answer: { values: { dose: 2.5, note: null, from: '2026-03-01' } },
    });
    expect(formAnswer(props(), { dose: '50', note: ' top up ', from: '2026-12-31' })).toEqual({
      ok: true,
      answer: { values: { dose: 50, note: 'top up', from: '2026-12-31' } },
    });
  });

  it.each([
    ['a missing required field', { dose: '', note: '', from: '2026-03-01' }, { dose: 'required' }],
    ['a number in words', { dose: 'two', note: '', from: '2026-03-01' }, { dose: 'number' }],
    ['a number below the minimum', { dose: '-1', note: '', from: '2026-03-01' }, { dose: 'range' }],
    ['a date that does not exist', { dose: '1', note: '', from: '2026-02-30' }, { from: 'date' }],
    ['a date out of range', { dose: '1', note: '', from: '2027-01-01' }, { from: 'range' }],
    [
      'a text over its limit',
      { dose: '1', note: 'x'.repeat(21), from: '2026-03-01' },
      { note: 'long' },
    ],
  ])('reports %s', (_, raw, errors) => {
    expect(formAnswer(props(), raw)).toEqual({ ok: false, errors });
  });
});

@Component({
  imports: [BxFormCard],
  template: `<bx-form-card [surface]="surface()" [labels]="labels()" (answered)="answers.push($event)" />`,
})
class Host {
  readonly surface = signal<unknown>(form());
  readonly labels = signal<Partial<FormLabels>>({});
  readonly answers: FormAnswer[] = [];
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const input = (id: string) => el.querySelector<HTMLInputElement>(`[data-field="${id}"]`)!;
  const type = async (id: string, value: string) => {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const send = async () => {
    el.querySelector<HTMLButtonElement>('bx-button.bx-form-card-send button')!.click();
    await fixture.whenStable();
  };
  return { fixture, el, input, type, send, host: fixture.componentInstance };
}

describe('bx-form-card (F-021-T06)', () => {
  it('labels every field (bx-form-field), with its unit and range, and marks the required ones', async () => {
    const { el, input } = await render();
    expect(input('dose').closest('label')?.textContent).toContain('Dose');
    expect(input('note').closest('label')?.textContent).toContain('Note');
    expect(input('from').closest('label')?.textContent).toContain('From');
    expect(input('dose').getAttribute('aria-required')).toBe('true');
    expect(input('note').getAttribute('aria-required')).toBeNull();
    expect(input('dose').getAttribute('inputmode')).toBe('decimal');
    expect(input('from').type).toBe('date');
    expect(input('from').min).toBe('2026-01-01');
    expect(input('note').maxLength).toBe(20);
    expect(el.textContent).toContain('0 – 50 mL');
  });

  it('shows what is wrong next to each field on Send, and sends nothing', async () => {
    const { el, input, type, send, host } = await render();
    await type('dose', '80');
    await send();
    expect(host.answers).toEqual([]);
    expect(input('dose').getAttribute('aria-invalid')).toBe('true');
    expect(input('from').getAttribute('aria-invalid')).toBe('true');
    expect(input('note').getAttribute('aria-invalid')).toBeNull();
    const described = (id: string) =>
      input(id)
        .getAttribute('aria-describedby')!
        .split(' ')
        .map((d) => el.querySelector(`#${d}`)?.textContent?.trim())
        .join(' ');
    expect(described('dose')).toContain('Out of range');
    expect(described('from')).toContain('Required');
    expect(document.activeElement).toBe(input('dose'));
  });

  it('emits the typed answer once every field is valid', async () => {
    const { type, send, host } = await render();
    await type('dose', '12,5');
    await type('from', '2026-04-02');
    await send();
    expect(host.answers).toEqual([{ values: { dose: 12.5, note: null, from: '2026-04-02' } }]);
  });

  it('takes Italian labels, shows hostile text as text and a fallback for another payload', async () => {
    const { el, fixture, host, send } = await render();
    host.labels.set({ send: 'Invia', required: 'Obbligatorio' });
    await fixture.whenStable();
    await send();
    expect(el.querySelector('bx-button.bx-form-card-send')?.textContent?.trim()).toBe('Invia');
    expect(el.textContent).toContain('Obbligatorio');
    host.surface.set(form({ title: '<img src=x onerror=alert(1)>' }));
    await fixture.whenStable();
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toContain('<img src=x onerror=alert(1)>');
    host.surface.set({ version: 1, component: 'nerv-choice-card', props: {} });
    await fixture.whenStable();
    expect(el.textContent).toContain('Invalid surface');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" [labels]="{ form: { send: 'Invia' } }" (answered)="answers.push($event)" />`,
})
class RendererHost {
  readonly surface = form({
    fields: [{ kind: 'number', id: 'dose', label: 'Dose', required: true }],
  });
  readonly answers: unknown[] = [];
}

describe('bx-surface form (F-021-T06)', () => {
  it('renders the form card, forwards labels and emits the answer with its component', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const dose = el.querySelector<HTMLInputElement>('[data-field="dose"]')!;
    dose.value = '3';
    dose.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const send = el.querySelector<HTMLButtonElement>('bx-button.bx-form-card-send button')!;
    expect(send.textContent?.trim()).toBe('Invia');
    send.click();
    expect(fixture.componentInstance.answers).toEqual([
      { component: 'nerv-form-card', answer: { values: { dose: 3 } } },
    ]);
  });
});
