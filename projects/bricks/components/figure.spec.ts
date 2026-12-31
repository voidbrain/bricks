import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxFigure, BxFigureGroup, type FigureLabels, type FigureSize } from './figure';

// jsdom has no showModal, show and close on <dialog>; the browser suite checks the real ones. The specs share one
// jsdom, and the first that gives them gives them to all: all three, as in dialog.spec.ts.
const proto = HTMLDialogElement.prototype;
if (typeof proto.showModal !== 'function') {
  proto.showModal = function (this: HTMLDialogElement): void {
    this.setAttribute('open', '');
  };
  proto.show = function (this: HTMLDialogElement): void {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement): void {
    if (!this.open) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// Nor does jsdom write an image's loading to its attribute, as browsers do.
if (!('loading' in HTMLImageElement.prototype)) {
  Object.defineProperty(HTMLImageElement.prototype, 'loading', {
    get(this: HTMLImageElement) {
      return this.getAttribute('loading') ?? 'eager';
    },
    set(this: HTMLImageElement, value: string) {
      this.setAttribute('loading', value);
    },
  });
}

interface Picture {
  src: string;
  alt: string;
  caption: string;
}

const PICTURES: readonly Picture[] = [
  { src: '/pictures/front.png', alt: 'A lantern from the front', caption: 'The front' },
  { src: '/pictures/side.png', alt: 'A lantern from the side', caption: 'The side' },
  { src: '/pictures/top.png', alt: 'A lantern from above', caption: '' },
];

@Component({
  imports: [BxFigure],
  template: `
    <bx-figure
      [src]="src()"
      [alt]="alt()"
      [caption]="caption()"
      [enlarge]="enlarge()"
      [size]="size()"
      [imageUrlPattern]="pattern()"
      [labels]="labels()"
    />
  `,
})
class OneHost {
  readonly src = signal(PICTURES[0]!.src);
  readonly alt = signal(PICTURES[0]!.alt);
  readonly caption = signal(PICTURES[0]!.caption);
  readonly enlarge = signal(true);
  readonly size = signal<FigureSize>('full');
  readonly pattern = signal(/^\/pictures\//);
  readonly labels = signal<Partial<FigureLabels>>({});
}

@Component({
  imports: [BxFigure, BxFigureGroup],
  template: `
    <bx-figure-group label="Pictures" [labels]="labels()">
      @for (p of pictures(); track p.alt) {
        <bx-figure
          [src]="p.src"
          [alt]="p.alt"
          [caption]="p.caption"
          [size]="$first ? 'full' : 'md'"
          [enlarge]="p.src !== fixed()"
        />
      }
    </bx-figure-group>
  `,
})
class GroupHost {
  readonly pictures = signal(PICTURES);
  readonly fixed = signal('');
  readonly labels = signal<Partial<FigureLabels>>({});
}

async function setup<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  document.body.append(el);
  const names = (root: ParentNode = el) =>
    [...root.querySelectorAll('button')].map(
      (b) => b.getAttribute('aria-label') ?? b.textContent.trim(),
    );
  const press = async (name: string) => {
    const button = [...el.querySelectorAll('button')].find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent.trim()) === name,
    )!;
    button.focus();
    button.click();
    await fixture.whenStable();
    return button;
  };
  const dialog = () => el.querySelector('dialog');
  const large = () => dialog()?.querySelector('img') ?? null;
  const said = () =>
    dialog()?.querySelector('[aria-live="polite"]')?.textContent.replace(/\s+/g, ' ').trim();
  const fail = async (img: HTMLImageElement) => {
    img.dispatchEvent(new Event('error'));
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, el, names, press, dialog, large, said, fail };
}

function key(name: string, mods: KeyboardEventInit = {}): boolean {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    ...mods,
  });
  document.dispatchEvent(event);
  return event.defaultPrevented;
}

function touch(target: HTMLElement, type: string, x: number, y: number, kind = 'touch', id = 1) {
  target.dispatchEvent(
    Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }), {
      pointerType: kind,
      pointerId: id,
    }),
  );
}

function swipe(target: HTMLElement, from: [number, number], to: [number, number], kind = 'touch') {
  touch(target, 'pointerdown', ...from, kind);
  touch(target, 'pointerup', ...to, kind);
}

describe('BxFigure (F-111-T01)', () => {
  it('shows the image with its alt text and a caption that belongs to it', async () => {
    const { el, host, fixture } = await setup(OneHost);
    const figure = el.querySelector('figure')!;
    expect(figure.querySelector('img')!.getAttribute('src')).toBe(PICTURES[0]!.src);
    expect(figure.querySelector('img')!.alt).toBe('A lantern from the front');
    expect(figure.querySelector('figcaption')!.textContent.trim()).toBe('The front');
    host.caption.set('');
    await fixture.whenStable();
    expect(el.querySelector('figcaption')).toBeNull();
  });

  it('opens large with its caption, closes, and gives the focus back to the picture', async () => {
    const { el, names, press, dialog, large, said } = await setup(OneHost);
    expect(names()).toEqual(['Open larger: A lantern from the front']);
    expect(el.querySelector('bx-figure-view')).toBeNull();
    const opener = await press('Open larger: A lantern from the front');
    expect(dialog()!.open).toBe(true);
    expect(large()!.alt).toBe('A lantern from the front');
    expect(said()).toBe('The front');
    // One picture: nothing to go to, by button, key or swipe.
    expect(names(dialog()!)).toEqual(['Close']);
    expect(key('ArrowRight')).toBe(false);
    await press('Close');
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(el.querySelectorAll('img')).toHaveLength(1);
  });

  it('leaves the large view out when the host says so', async () => {
    const { el, host, fixture } = await setup(OneHost);
    host.enlarge.set(false);
    await fixture.whenStable();
    expect(el.querySelector('button')).toBeNull();
    expect(el.querySelector('img')!.alt).toBe('A lantern from the front');
  });

  it('shows the alt text when the picture does not load, until the address changes', async () => {
    const { el, host, fixture, fail } = await setup(OneHost);
    await fail(el.querySelector('img')!);
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('button')).toBeNull();
    expect(el.querySelector('.bx-figure-failed')!.textContent).toContain(
      'A lantern from the front',
    );
    expect(el.querySelector('figcaption')!.textContent.trim()).toBe('The front');
    host.src.set('/pictures/side.png');
    await fixture.whenStable();
    expect(el.querySelector('img')).not.toBeNull();
  });

  it.each(['https://elsewhere.example/a.png', '//elsewhere.example/a.png', '/other/a.png'])(
    'never asks for an address its pattern refuses: %s',
    async (src) => {
      const { el, host, fixture } = await setup(OneHost);
      host.src.set(src);
      await fixture.whenStable();
      expect(el.querySelector('img')).toBeNull();
      expect(el.querySelector('.bx-figure-failed')!.textContent).toContain(
        'A lantern from the front',
      );
    },
  );

  it('says nothing for a failed picture that is decoration', async () => {
    const { el, host, fixture, fail } = await setup(OneHost);
    host.alt.set('');
    host.caption.set('');
    host.enlarge.set(false);
    host.size.set('sm');
    await fixture.whenStable();
    await fail(el.querySelector('img')!);
    expect(el.textContent.trim()).toBe('');
    expect(el.querySelector('.bx-figure-failed')).toBeNull();
    host.caption.set('The front');
    await fixture.whenStable();
    expect(el.querySelector('.bx-figure-failed')!.textContent.trim()).toBe('Picture not shown');
  });

  it('has no button to open a picture that has neither alt text nor caption', async () => {
    const { el, host, fixture } = await setup(OneHost);
    host.alt.set('');
    await fixture.whenStable();
    expect(el.querySelector('button')!.getAttribute('aria-label')).toBe('Open larger: The front');
    host.caption.set('');
    await fixture.whenStable();
    expect(el.querySelector('button')).toBeNull();
    expect(el.querySelector('img')).not.toBeNull();
  });

  it('sets how a thumbnail loads before its address, or the browser asks for it at once', async () => {
    const { el, host, fixture } = await setup(OneHost);
    const order = () => el.querySelector('img')!.getAttributeNames();
    for (const enlarge of [true, false]) {
      host.size.set('full');
      host.enlarge.set(enlarge);
      await fixture.whenStable();
      host.src.set('//refused.example/a.png');
      await fixture.whenStable();
      host.size.set('md');
      host.src.set(PICTURES[0]!.src);
      await fixture.whenStable();
      expect(order().indexOf('loading')).toBeGreaterThanOrEqual(0);
      expect(order().indexOf('loading')).toBeLessThan(order().indexOf('src'));
    }
  });

  it.each<[string, (host: OneHost) => void]>([
    [
      'its address becomes a refused one',
      (host) => host.src.set('https://elsewhere.example/a.png'),
    ],
    ['its pattern becomes narrower', (host) => host.pattern.set(/^\/other\//)],
    ['the host leaves the large view out', (host) => host.enlarge.set(false)],
  ])('closes the large view when %s, and asks for nothing', async (_, change) => {
    const { host, fixture, press, dialog } = await setup(OneHost);
    await press('Open larger: A lantern from the front');
    const asked: (string | null)[] = [];
    const watch = new MutationObserver((all) =>
      all.forEach((m) => asked.push((m.target as Element).getAttribute('src'))),
    );
    watch.observe(dialog()!, { subtree: true, attributeFilter: ['src'] });
    change(host);
    await fixture.whenStable();
    watch.disconnect();
    expect(asked).toEqual([]);
    expect(dialog()).toBeNull();
    if (host.enlarge()) expect(document.activeElement?.className).toBe('bx-figure-failed');
  });

  it("takes the host's words", async () => {
    const { host, fixture, names, press, dialog } = await setup(OneHost);
    host.labels.set({ open: 'Ingrandisci', close: 'Chiudi' });
    await fixture.whenStable();
    await press('Ingrandisci: A lantern from the front');
    expect(names(dialog()!)).toEqual(['Chiudi']);
  });
});

describe('BxFigureGroup (F-111-T01)', () => {
  const open = (i: number) => `Open larger: ${PICTURES[i]!.alt}`;

  it('is a named list of its pictures', async () => {
    const { el } = await setup(GroupHost);
    const list = el.querySelector('[role="list"]')!;
    expect(list.getAttribute('aria-label')).toBe('Pictures');
    expect(list.querySelectorAll('[role="listitem"]')).toHaveLength(3);
  });

  it('steps through the pictures around both ends, says the place and keeps the focus', async () => {
    const { names, press, dialog, large, said } = await setup(GroupHost);
    const opener = await press(open(1));
    expect(names(dialog()!)).toEqual(['Previous picture', 'Next picture', 'Close']);
    expect(said()).toBe('The side 2 of 3');
    const next = await press('Next picture');
    // Without a caption the large view shows the alt text.
    expect(said()).toBe('A lantern from above 3 of 3');
    expect(document.activeElement).toBe(next);
    await press('Next picture');
    expect(said()).toBe('The front 1 of 3');
    await press('Previous picture');
    expect(large()!.getAttribute('src')).toBe(PICTURES[2]!.src);
    await press('Close');
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('steps with the arrow keys only while open and without modifier keys', async () => {
    const { fixture, press, said } = await setup(GroupHost);
    expect(key('ArrowRight')).toBe(false);
    await press(open(1));
    expect(key('ArrowRight')).toBe(true);
    await fixture.whenStable();
    expect(said()).toBe('A lantern from above 3 of 3');
    expect(key('ArrowLeft')).toBe(true);
    await fixture.whenStable();
    for (const mod of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'])
      expect(key('ArrowLeft', { [mod]: true })).toBe(false);
    await fixture.whenStable();
    expect(said()).toBe('The side 2 of 3');
    await press('Close');
    expect(key('ArrowLeft')).toBe(false);
  });

  it('steps on a sideways touch swipe, not a short, steep, mouse, cancelled or two-finger one', async () => {
    const { fixture, press, large, said } = await setup(GroupHost);
    await press(open(1));
    const img = large()!;
    swipe(img, [200, 100], [152, 100]);
    await fixture.whenStable();
    expect(said()).toBe('A lantern from above 3 of 3');
    swipe(img, [100, 100], [148, 100]);
    await fixture.whenStable();
    expect(said()).toBe('The side 2 of 3');

    swipe(img, [200, 100], [153, 100]);
    swipe(img, [200, 100], [140, 150]);
    swipe(img, [200, 100], [100, 100], 'mouse');
    touch(img, 'pointerdown', 200, 100);
    touch(img, 'pointercancel', 100, 100);
    touch(img, 'pointerup', 100, 100);
    touch(img, 'pointerdown', 200, 100, 'touch', 1);
    touch(img, 'pointerdown', 220, 100, 'touch', 2);
    touch(img, 'pointerup', 100, 100, 'touch', 1);
    touch(img, 'pointerup', 120, 100, 'touch', 2);
    await fixture.whenStable();
    expect(said()).toBe('The side 2 of 3');

    swipe(img, [200, 100], [100, 105]);
    await fixture.whenStable();
    expect(said()).toBe('A lantern from above 3 of 3');
  });

  it('skips a failed picture, moves on when the open one fails, and closes when none is left', async () => {
    const { el, names, press, dialog, large, said, fail } = await setup(GroupHost);
    await fail(el.querySelectorAll('img')[1]!);
    await press(open(0));
    expect(said()).toBe('The front 1 of 2');
    await press('Next picture');
    expect(said()).toBe('A lantern from above 2 of 2');
    await fail(large()!);
    expect(said()).toBe('The front');
    expect(names(dialog()!)).toEqual(['Close']);
    await fail(large()!);
    expect(dialog()).toBeNull();
    expect(el.querySelectorAll('.bx-figure-failed')).toHaveLength(3);
    // The button that opened it is gone: the focus goes to what stands in its place.
    expect(document.activeElement).toBe(el.querySelector('.bx-figure-failed'));
  });

  it.each<[string, (host: GroupHost, el: HTMLElement) => void]>([
    ['is removed', (host) => host.pictures.set([PICTURES[0]!, PICTURES[2]!])],
    ['no longer opens', (host) => host.fixed.set(PICTURES[1]!.src)],
    [
      'gets a refused address',
      (host) =>
        host.pictures.set([
          PICTURES[0]!,
          { ...PICTURES[1]!, src: '//elsewhere.example/a.png' },
          PICTURES[2]!,
        ]),
    ],
    [
      'fails first in the page',
      (_, el) => el.querySelectorAll('img')[1]!.dispatchEvent(new Event('error')),
    ],
  ])('goes on to the next picture when the open one %s', async (_, change) => {
    const { el, host, fixture, press, dialog, large, said } = await setup(GroupHost);
    await press(open(1));
    change(host, el);
    await fixture.whenStable();
    expect(dialog()!.open).toBe(true);
    expect(large()!.getAttribute('src')).toBe(PICTURES[2]!.src);
    expect(said()).toBe('A lantern from above 2 of 2');
    await press('Close');
    expect(dialog()).toBeNull();
    // The pressed picture's own place, or the last one seen when nothing there takes the focus.
    expect(el.contains(document.activeElement)).toBe(true);
  });

  it('goes around to the first when the last one is removed while open, and keeps its place otherwise', async () => {
    const { host, fixture, press, said } = await setup(GroupHost);
    await press(open(2));
    host.pictures.set([PICTURES[0]!, PICTURES[1]!]);
    await fixture.whenStable();
    expect(said()).toBe('The front 1 of 2');
    host.pictures.set([PICTURES[2]!, PICTURES[0]!, PICTURES[1]!]);
    await fixture.whenStable();
    expect(said()).toBe('The front 2 of 3');
  });

  it('closes when every picture is removed while one is open', async () => {
    const { host, fixture, press, dialog } = await setup(GroupHost);
    await press(open(0));
    host.pictures.set([]);
    await fixture.whenStable();
    expect(dialog()).toBeNull();
  });

  it('leaves out of the large view a picture that does not open', async () => {
    const { host, fixture, press, said } = await setup(GroupHost);
    host.fixed.set(PICTURES[1]!.src);
    await fixture.whenStable();
    await press(open(0));
    expect(said()).toBe('The front 1 of 2');
  });

  it("gives its figures and its large view the host's words", async () => {
    const { host, fixture, names, press, dialog, said } = await setup(GroupHost);
    host.labels.set({
      open: 'Ingrandisci',
      previous: 'Immagine precedente',
      next: 'Immagine successiva',
      close: 'Chiudi',
      position: (at, count) => `${at} di ${count}`,
    });
    await fixture.whenStable();
    await press('Ingrandisci: A lantern from the front');
    expect(names(dialog()!)).toEqual(['Immagine precedente', 'Immagine successiva', 'Chiudi']);
    expect(said()).toBe('The front 1 di 3');
  });
});
