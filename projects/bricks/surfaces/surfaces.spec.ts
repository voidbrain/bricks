import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxChecklistCard, type ChecklistToggle } from './checklist-card';
import { BxImageChoiceCard, type ImageChoice } from './image-choice-card';
import { BxNoticeCard } from './notice-card';
import { BxRecipeCard } from './recipe-card';
import { BxStatusCard } from './status-card';
import { BxSurface } from './surface-renderer';

const hostile = '<img src=x onerror=alert(1)><script>bad()</script>';

async function render<T>(type: new () => T, surface: unknown): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(type);
  fixture.componentRef.setInput('surface', surface);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function noMarkup(el: HTMLElement): void {
  expect(el.querySelector('script')).toBeNull();
  expect(el.querySelector('img[onerror]')).toBeNull();
}

describe('surface cards', () => {
  it('status card shows hostile text as text', async () => {
    const el = await render(BxStatusCard, {
      version: 1,
      component: 'nerv-status-card',
      props: { title: hostile, detail: hostile, status: 'error' },
    });
    noMarkup(el);
    expect(el.querySelector('h3')?.textContent).toBe(hostile);
    expect(el.querySelector('bx-badge')?.getAttribute('data-tone')).toBe('danger');
    expect(el.querySelector('[role=status]')?.textContent?.trim()).toBe('error');
  });

  it('status card shows a fallback for a payload of another component', async () => {
    const el = await render(BxStatusCard, {
      version: 1,
      component: 'nerv-notice-card',
      props: { topic: 't', message: 'm', tone: 'info' },
    });
    expect(el.querySelector('.bx-status-card-detail')?.textContent).toBe('Invalid surface');
  });

  it('notice card maps the tone to a badge', async () => {
    const el = await render(BxNoticeCard, {
      version: 1,
      component: 'nerv-notice-card',
      props: { topic: hostile, message: 'Disk almost full', tone: 'warn' },
    });
    noMarkup(el);
    expect(el.querySelector('bx-badge')?.getAttribute('data-tone')).toBe('warn');
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('WARN');
  });

  it('recipe card keeps the body as written and captions photos by step', async () => {
    const el = await render(BxRecipeCard, {
      version: 1,
      component: 'nerv-recipe-card',
      props: {
        title: 'Soup',
        category: 'Dinner',
        body: `1. Boil\n${hostile}`,
        photos: [{ id: 'p1', url: '/api/photos/p1', caption: 'Pot', stepIndex: 0 }],
      },
    });
    expect(el.querySelector('script')).toBeNull();
    expect(el.querySelector('pre')?.textContent).toContain('<script>bad()</script>');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/api/photos/p1');
    expect(el.querySelector('img')?.getAttribute('alt')).toBe('Pot');
    expect(el.querySelector('figcaption')?.textContent).toBe('Step 1 — Pot');
    expect(el.querySelector('.bx-recipe-card-working')).toBeNull();
  });
});

@Component({
  imports: [BxChecklistCard],
  template: `<bx-checklist-card [surface]="surface()" (itemToggle)="toggles.push($event)" />`,
})
class ChecklistHost {
  readonly surface = signal<unknown>(
    list([
      { id: 'a', text: 'Charger', done: false },
      { id: 'b', text: 'Goggles', done: true },
    ]),
  );
  readonly toggles: ChecklistToggle[] = [];
}

function list(items: { id: string; text: string; done: boolean }[]): unknown {
  return {
    version: 1,
    component: 'nerv-checklist-card',
    props: { listId: 'l1', name: 'Pack', items },
  };
}

describe('checklist card', () => {
  it('counts, emits a toggle and keeps rows keyed by id across payloads', async () => {
    const fixture = TestBed.createComponent(ChecklistHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.bx-checklist-card-count')?.textContent).toBe('1/2');

    const box = el.querySelector<HTMLInputElement>('input')!;
    box.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([{ listId: 'l1', itemId: 'a', done: true }]);
    expect(el.querySelector('.bx-checklist-card-count')?.textContent).toBe('2/2');

    const rowB = el.querySelectorAll('li')[1];
    fixture.componentInstance.surface.set(
      list([
        { id: 'b', text: 'Goggles', done: true },
        { id: 'a', text: 'Charger', done: true },
        { id: 'c', text: 'Props', done: false },
      ]),
    );
    await fixture.whenStable();
    const rows = el.querySelectorAll('li');
    expect(rows.length).toBe(3);
    expect(rows[0]).toBe(rowB);
    expect(el.querySelector('.bx-checklist-card-count')?.textContent).toBe('2/3');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface()" (rejected)="reasons.push($event)" />`,
})
class RendererHost {
  readonly surface = signal<unknown>({
    version: 1,
    component: 'nerv-status-card',
    props: { title: 'Nodo', detail: 'Up', status: 'ok' },
  });
  readonly reasons: string[] = [];
}

describe('bx-surface', () => {
  it('renders a registered surface and rejects anything else', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('bx-status-card')).not.toBeNull();
    expect(fixture.componentInstance.reasons).toEqual([]);

    fixture.componentInstance.surface.set({
      version: 1,
      component: 'nerv-iframe',
      props: { src: 'https://evil.test' },
    });
    await fixture.whenStable();
    expect(el.querySelector('bx-status-card')).toBeNull();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('rejected');
    expect(el.querySelector('iframe')).toBeNull();
    expect(fixture.componentInstance.reasons[0]).toContain('nerv-iframe');
  });
});

function recipe(url: string): unknown {
  return {
    version: 1,
    component: 'nerv-recipe-card',
    props: {
      title: 'Soup',
      category: 'Dinner',
      body: '1. Boil',
      photos: [
        { id: 'p1', url, caption: 'Pot', stepIndex: 0 },
        { id: 'p2', url: '/api/photos/p2' },
      ],
    },
  };
}

// F-091-T01: the page fetches a photo that needs its token and supplies the image; the payload's address stays checked.
describe('bx-surface recipe photos supplied by the page', () => {
  async function setup(surface: unknown, photoSources?: Record<string, string>) {
    const fixture = TestBed.createComponent(BxSurface);
    const reasons: string[] = [];
    fixture.componentInstance.rejected.subscribe((reason) => reasons.push(reason));
    fixture.componentRef.setInput('surface', surface);
    if (photoSources) fixture.componentRef.setInput('photoSources', photoSources);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const sources = () => [...el.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    return { fixture, el, reasons, sources };
  }

  it('shows the supplied image for its photo and the photo address for the others', async () => {
    const { el, reasons, sources } = await setup(recipe('/api/photos/p1'), {
      '/api/photos/p1': 'blob:https://page.test/1',
    });
    expect(reasons).toEqual([]);
    expect(sources()).toEqual(['blob:https://page.test/1', '/api/photos/p2']);
    expect(el.querySelector('img')?.getAttribute('alt')).toBe('Pot');
  });

  it('shows the photo addresses when the page supplies nothing', async () => {
    const { sources } = await setup(recipe('/api/photos/p1'));
    expect(sources()).toEqual(['/api/photos/p1', '/api/photos/p2']);
  });

  it('replaces the image when one is supplied later or changed, and keeps the rest of the card', async () => {
    const { fixture, el, sources } = await setup(recipe('/api/photos/p1'));
    const parts = () => [...el.querySelectorAll('h3, pre, figure, img, figcaption')];
    const before = parts();
    const text = el.querySelector('pre')!.firstChild;
    for (const source of ['blob:https://page.test/1', 'blob:https://page.test/2']) {
      fixture.componentRef.setInput('photoSources', { '/api/photos/p1': source });
      await fixture.whenStable();
      expect(sources()).toEqual([source, '/api/photos/p2']);
      const after = parts();
      expect(after.length).toBe(before.length);
      after.forEach((node, i) => expect(node).toBe(before[i]));
      expect(el.querySelector('pre')!.firstChild).toBe(text);
    }
  });

  for (const url of [
    'blob:https://page.test/1',
    'data:image/png;base64,AAAA',
    'https://evil.test/p.png',
  ])
    it(`still refuses a payload whose photo address is ${url}`, async () => {
      const { el, reasons } = await setup(recipe(url), { [url]: 'blob:https://page.test/1' });
      expect(el.querySelector('bx-recipe-card')).toBeNull();
      expect(el.querySelector('[role=alert]')).not.toBeNull();
      expect(reasons.length).toBe(1);
    });
});

function imageChoice(
  candidates: Record<string, unknown>[],
  allowNone = false,
  extra: Record<string, unknown> = {},
): unknown {
  return {
    version: 1,
    component: 'nerv-image-choice-card',
    props: {
      title: 'Recipe photo',
      prompt: 'Choose one image',
      candidates,
      ...(allowNone ? { allowNone: true } : {}),
      ...extra,
    },
  };
}

const CANDIDATES = [
  {
    id: 'c1',
    imageUrl: '/api/photos/c1',
    alt: 'A bowl of soup',
    author: 'Anon',
    source: 'Openverse',
    licence: 'CC0',
    sourceUrl: 'https://openverse.test/photo/c1',
  },
  { id: 'c2', imageUrl: '/api/photos/c2', alt: 'A plate of pasta' },
];

@Component({
  imports: [BxImageChoiceCard],
  template: `<bx-image-choice-card
    [surface]="surface()"
    [imageUrlPattern]="pattern()"
    [noneLabel]="noneLabel()"
    (chosen)="choices.push($event)"
  />`,
})
class ImageChoiceHost {
  readonly surface = signal<unknown>(imageChoice(CANDIDATES, true));
  readonly pattern = signal<RegExp | undefined>(undefined);
  readonly noneLabel = signal('None of these');
  readonly choices: ImageChoice[] = [];
}

function choiceSetup() {
  const fixture = TestBed.createComponent(ImageChoiceHost);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const radio = (key: string) => el.querySelector<HTMLElement>(`[data-key="${key}"]`)!;
  const key = (target: HTMLElement, k: string) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  return { fixture, el, radio, key };
}

describe('image-choice card', () => {
  it('renders a radio per candidate plus none, with alt text and a source/licence caption as text', () => {
    const { el, radio } = choiceSetup();
    const group = el.querySelector('[role=radiogroup]')!;
    expect(group.getAttribute('aria-label')).toBe('Recipe photo');
    expect(el.querySelectorAll('[role=radio]').length).toBe(3);
    expect(radio('c1').getAttribute('aria-checked')).toBe('false');
    expect(radio('c1').getAttribute('tabindex')).toBe('0');
    expect(radio('c2').getAttribute('tabindex')).toBe('-1');
    expect(el.querySelector('img')?.getAttribute('alt')).toBe('A bowl of soup');
    expect(radio('c1').querySelector('.bx-image-choice-card-caption')?.textContent).toBe(
      'Anon · Openverse · CC0',
    );
    expect(radio('c1').querySelector('.bx-image-choice-card-source-url')?.textContent).toBe(
      'https://openverse.test/photo/c1',
    );
    expect(el.querySelector('a')).toBeNull();
    expect(radio('none-of-these').textContent?.trim()).toBe('None of these');
  });

  it('shows hostile payload text as text', async () => {
    const el = await render(
      BxImageChoiceCard,
      imageChoice([
        {
          id: 'c1',
          imageUrl: '/api/photos/c1',
          alt: hostile,
          source: hostile,
          licence: hostile,
          author: hostile,
        },
      ]),
    );
    noMarkup(el);
    expect(el.querySelector('img')?.getAttribute('alt')).toBe(hostile);
    expect(el.querySelector('.bx-image-choice-card-caption')?.textContent).toContain(
      '<script>bad()</script>',
    );
  });

  it('shows a fallback for a payload of another component', async () => {
    const el = await render(BxImageChoiceCard, {
      version: 1,
      component: 'nerv-notice-card',
      props: { topic: 't', message: 'm', tone: 'info' },
    });
    expect(el.querySelector('.bx-image-choice-card-invalid')?.textContent).toBe('Invalid surface');
    expect(el.querySelector('[role=radio]')).toBeNull();
  });

  it('a click selects a candidate, emits chosen and moves the roving tabindex', () => {
    const { fixture, el, radio } = choiceSetup();
    radio('c2').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.choices).toEqual([{ candidateId: 'c2' }]);
    expect(radio('c2').getAttribute('aria-checked')).toBe('true');
    expect(radio('c2').getAttribute('tabindex')).toBe('0');
    expect(radio('c1').getAttribute('tabindex')).toBe('-1');
    expect(el.querySelectorAll('[aria-checked=true]').length).toBe(1);
  });

  it('arrows move focus without selecting; Space and Enter select and emit; Home/End jump', () => {
    const { fixture, radio, key } = choiceSetup();
    radio('c1').focus();
    key(radio('c1'), 'ArrowRight');
    fixture.detectChanges();
    expect(document.activeElement).toBe(radio('c2'));
    expect(radio('c2').getAttribute('tabindex')).toBe('0');
    expect(fixture.componentInstance.choices).toEqual([]);

    key(radio('c2'), 'Enter');
    fixture.detectChanges();
    expect(fixture.componentInstance.choices).toEqual([{ candidateId: 'c2' }]);
    expect(radio('c2').getAttribute('aria-checked')).toBe('true');

    key(radio('c2'), 'ArrowDown');
    fixture.detectChanges();
    expect(document.activeElement).toBe(radio('none-of-these'));
    key(radio('none-of-these'), ' ');
    fixture.detectChanges();
    expect(fixture.componentInstance.choices).toEqual([
      { candidateId: 'c2' },
      { candidateId: null },
    ]);

    key(radio('none-of-these'), 'Home');
    fixture.detectChanges();
    expect(document.activeElement).toBe(radio('c1'));
    key(radio('c1'), 'End');
    fixture.detectChanges();
    expect(document.activeElement).toBe(radio('none-of-these'));
    key(radio('none-of-these'), 'ArrowDown');
    fixture.detectChanges();
    expect(document.activeElement).toBe(radio('c1'));
  });

  it('a new payload clears the selection and resets focus to the first option', () => {
    const { fixture, el, radio } = choiceSetup();
    radio('c2').click();
    fixture.detectChanges();
    expect(radio('c2').getAttribute('aria-checked')).toBe('true');
    fixture.componentInstance.surface.set(
      imageChoice([{ id: 'c9', imageUrl: '/api/photos/c9', alt: 'New' }], true),
    );
    fixture.detectChanges();
    expect(el.querySelectorAll('[aria-checked=true]').length).toBe(0);
    expect(radio('c9').getAttribute('tabindex')).toBe('0');
    expect(fixture.componentInstance.choices).toEqual([{ candidateId: 'c2' }]);
  });

  it('honours the consumer imageUrl pattern: a data: image is rejected by default and accepted with a pattern', () => {
    const { fixture, el } = choiceSetup();
    const dataImage =
      'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E';
    fixture.componentInstance.surface.set(
      imageChoice([{ id: 'c1', imageUrl: dataImage, alt: 'Placeholder' }]),
    );
    fixture.detectChanges();
    expect(el.querySelector('.bx-image-choice-card-invalid')?.textContent).toBe('Invalid surface');
    fixture.componentInstance.pattern.set(/^data:image\//);
    fixture.detectChanges();
    expect(el.querySelector('.bx-image-choice-card-invalid')).toBeNull();
    expect(el.querySelector('img')?.getAttribute('src')).toBe(dataImage);
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface
    [surface]="surface()"
    [imageUrlPattern]="pattern()"
    [noneLabel]="noneLabel()"
    (chosen)="choices.push($event)"
    (rejected)="reasons.push($event)"
  />`,
})
class ImageChoiceRendererHost {
  readonly surface = signal<unknown>(imageChoice(CANDIDATES, true));
  readonly pattern = signal<RegExp | undefined>(undefined);
  readonly noneLabel = signal('Nessuna di queste');
  readonly choices: ImageChoice[] = [];
  readonly reasons: string[] = [];
}

describe('bx-surface image-choice', () => {
  it('renders the card, forwards the consumer label and pattern, and emits chosen', () => {
    const fixture = TestBed.createComponent(ImageChoiceRendererHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('bx-image-choice-card')).not.toBeNull();
    expect(fixture.componentInstance.reasons).toEqual([]);
    expect(el.querySelector('[data-key="none-of-these"]')?.textContent?.trim()).toBe(
      'Nessuna di queste',
    );

    el.querySelector<HTMLElement>('[data-key="c1"]')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.choices).toEqual([{ candidateId: 'c1' }]);

    // A third-party url is rejected by the default pattern and reported through (rejected).
    fixture.componentInstance.surface.set(
      imageChoice([{ id: 'c1', imageUrl: 'https://evil.test/p.png', alt: 'x' }]),
    );
    fixture.detectChanges();
    expect(el.querySelector('bx-image-choice-card')).toBeNull();
    expect(el.querySelector('[role=alert]')).not.toBeNull();
    expect(fixture.componentInstance.reasons[0]).toContain('imageUrl');
  });
});
