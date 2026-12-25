import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { BUTTON_SIZES, BUTTON_VARIANTS, type ButtonSize, type ButtonVariant } from './button';
import { BxFileButton, type FileButtonLabels } from './file-button';
import { FILE_CHECK_LABELS, checkFiles } from './file-drop';

const ITALIAN: FileButtonLabels = {
  choose: 'Scegli un file',
  wrongType: 'tipo non accettato',
  tooLarge: 'più grande del limite',
  onlyOne: 'si accetta un solo file',
};

@Component({
  imports: [BxFileButton],
  template: `
    <bx-file-button
      [variant]="variant()"
      [size]="size()"
      [block]="block()"
      [disabled]="disabled()"
      [ariaLabel]="ariaLabel()"
      [accept]="accept()"
      [maxBytes]="maxBytes()"
      [multiple]="multiple()"
      [labels]="labels()"
      (filesChosen)="onChosen($event)"
      >Import track</bx-file-button
    >
    <button type="button">Other</button>
  `,
})
class Host {
  readonly variant = signal<ButtonVariant>('secondary');
  readonly size = signal<ButtonSize | 'lg'>('md');
  readonly block = signal(false);
  readonly disabled = signal(false);
  readonly ariaLabel = signal('');
  readonly accept = signal('.json,.bbl,model/gltf-binary');
  readonly maxBytes = signal<number | null>(1024);
  readonly multiple = signal(false);
  readonly labels = signal<Partial<FileButtonLabels>>({});
  readonly picks = signal<File[][]>([]);
  moveFocusTo: HTMLElement | null = null;

  onChosen(files: File[]): void {
    this.picks.update((all) => [...all, files]);
    this.moveFocusTo?.focus();
  }
}

@Component({
  imports: [BxFileButton],
  template: `<bx-file-button [labels]="labels()" />`,
})
class FallbackHost {
  readonly labels = signal<Partial<FileButtonLabels>>({});
}

@Component({
  imports: [BxFileButton],
  template: `<bx-file-button accept="image/*" (filesChosen)="chosen.set($event)" />`,
})
class FamilyHost {
  readonly chosen = signal<File[] | null>(null);
}

const file = (name: string, bytes = 10, type = '') =>
  new File([new Uint8Array(bytes)], name, { type });

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const button = el.querySelector('bx-file-button button') as HTMLButtonElement;
  const input = el.querySelector('bx-file-button input[type="file"]') as HTMLInputElement;
  const other = el.querySelectorAll('button')[1] as HTMLButtonElement;
  const component = fixture.debugElement.children[0]!.componentInstance as BxFileButton;
  return { fixture, el, button, input, other, component, host: fixture.componentInstance };
}

/** A picker change: the input's files, then its change event; the value is a getter so the reset is seen. */
function pick(input: HTMLInputElement, files: File[]) {
  let value = files.length ? `C:\\fakepath\\${files[0]!.name}` : '';
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  Object.defineProperty(input, 'value', {
    configurable: true,
    get: () => value,
    set: (v: string) => (value = v),
  });
  input.dispatchEvent(new Event('change'));
  return () => value;
}

describe('checkFiles (F-094-T06)', () => {
  it('splits accepted and refused files and checks size and multiple limits', () => {
    const exact = file('exact.json', 100);
    const second = file('second.json', 10);
    const res = checkFiles(
      [file('notes.txt', 10, 'text/plain'), exact, file('over.json', 101), second],
      { accept: '.json', maxBytes: 100, multiple: false, labels: FILE_CHECK_LABELS },
    );
    expect(res.taken).toEqual([exact]);
    expect(res.refused).toEqual([
      { text: 'notes.txt: not an accepted type' },
      { text: 'over.json: larger than the limit' },
      { text: 'second.json: only one file is taken' },
    ]);
  });

  it('takes any type and size when accept is empty and maxBytes is null', () => {
    const files = [file('a.bin', 5000), file('b.bin', 5000)];
    const res = checkFiles(files, {
      accept: '',
      maxBytes: null,
      multiple: true,
      labels: FILE_CHECK_LABELS,
    });
    expect(res.taken).toEqual(files);
    expect(res.refused).toEqual([]);
  });
});

describe('bx-file-button (F-094-T06)', () => {
  it('renders bx-button variants and sizes, block, ariaLabel and content', async () => {
    const { fixture, el, button, host } = await render();
    expect(button.textContent?.trim()).toBe('Import track');
    expect(button.getAttribute('type')).toBe('button');

    for (const variant of BUTTON_VARIANTS) {
      host.variant.set(variant);
      await fixture.whenStable();
      expect(button.getAttribute('data-variant')).toBe(variant);
    }

    for (const size of [...BUTTON_SIZES, 'lg'] as const) {
      host.size.set(size);
      await fixture.whenStable();
      expect(button.getAttribute('data-size')).toBe(size);
    }

    host.block.set(true);
    host.ariaLabel.set('Import track JSON');
    await fixture.whenStable();
    expect(el.querySelector('bx-file-button')?.hasAttribute('data-block')).toBe(true);
    expect(el.querySelector('bx-button')?.hasAttribute('data-block')).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Import track JSON');
  });

  it('falls back to Choose file when empty and takes labels.choose', async () => {
    const fixture = TestBed.createComponent(FallbackHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const button = el.querySelector('button') as HTMLButtonElement;
    expect(button.textContent?.trim()).toBe('Choose file');

    fixture.componentInstance.labels.set(ITALIAN);
    await fixture.whenStable();
    expect(button.textContent?.trim()).toBe('Scegli un file');
  });

  it('opens the hidden native file picker with accept and multiple (off by default)', async () => {
    const { input, button } = await render();
    const open = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    button.click();
    expect(open).toHaveBeenCalledTimes(1);
    expect(input.hidden).toBe(true);
    expect(input.getAttribute('accept')).toBe('.json,.bbl,model/gltf-binary');
    expect(input.multiple).toBe(false);
  });

  it('resets the input after each pick so the same file counts twice', async () => {
    const { input, host } = await render();
    const track = file('track.json');
    const firstValue = pick(input, [track]);
    expect(firstValue()).toBe('');
    const secondValue = pick(input, [track]);
    expect(secondValue()).toBe('');
    expect(host.picks()).toEqual([[track], [track]]);
  });

  it('keeps focus on the button after pick, refusal or cancel unless moved', async () => {
    const { button, input, other, component, host } = await render();

    other.focus();
    expect(document.activeElement).toBe(other);
    pick(input, [file('track.json')]);
    expect(document.activeElement).toBe(button);

    other.focus();
    pick(input, [file('notes.txt')]);
    expect(document.activeElement).toBe(button);

    other.focus();
    input.dispatchEvent(new Event('cancel'));
    expect(document.activeElement).toBe(button);

    other.focus();
    pick(input, []);
    expect(document.activeElement).toBe(button);

    other.focus();
    component.focus();
    expect(document.activeElement).toBe(button);

    host.moveFocusTo = other;
    pick(input, [file('track.json')]);
    expect(document.activeElement).toBe(other);
  });

  it('refuses bad files with bx-file-drop words and announces them', async () => {
    const { fixture, el, input, host } = await render();
    const ok = file('track.glb', 10, 'model/gltf-binary');
    pick(input, [
      file('notes.txt', 10, 'text/plain'),
      ok,
      file('huge.json', 2048),
      file('two.bbl'),
    ]);
    await fixture.whenStable();
    expect(host.picks()).toEqual([[ok]]);
    const reasons = [...el.querySelectorAll('[role="alert"] li')].map((li) =>
      li.textContent?.trim(),
    );
    expect(reasons).toEqual([
      'notes.txt: not an accepted type',
      'huge.json: larger than the limit',
      'two.bbl: only one file is taken',
    ]);

    host.labels.set(ITALIAN);
    await fixture.whenStable();
    pick(input, [file('notes.txt'), file('huge.json', 2048)]);
    await fixture.whenStable();
    expect(host.picks()).toHaveLength(1);
    expect(
      [...el.querySelectorAll('[role="alert"] li')].map((li) => li.textContent?.trim()),
    ).toEqual(['notes.txt: tipo non accettato', 'huge.json: più grande del limite']);

    pick(input, [file('LOG.BBL')]);
    await fixture.whenStable();
    expect(el.querySelectorAll('[role="alert"] li')).toHaveLength(0);
  });

  it('redraws a repeated refusal and ignores empty cancel changes', async () => {
    const { fixture, el, input, host } = await render();
    pick(input, [file('notes.txt')]);
    await fixture.whenStable();
    const first = el.querySelector('[role="alert"] li');
    pick(input, []);
    await fixture.whenStable();
    expect(el.querySelector('[role="alert"] li')).toBe(first);
    expect(host.picks()).toEqual([]);

    pick(input, [file('notes.txt')]);
    await fixture.whenStable();
    const again = el.querySelector('[role="alert"] li');
    expect(again?.textContent?.trim()).toBe('notes.txt: not an accepted type');
    expect(again).not.toBe(first);
  });

  it('takes several files when multiple is on and matches image/*', async () => {
    const { fixture, input, host } = await render();
    host.multiple.set(true);
    await fixture.whenStable();
    expect(input.multiple).toBe(true);
    const files = [file('run-1.bbl'), file('run-2.json')];
    pick(input, files);
    expect(host.picks()).toEqual([files]);

    const family = TestBed.createComponent(FamilyHost);
    await family.whenStable();
    const familyEl = family.nativeElement as HTMLElement;
    const familyInput = familyEl.querySelector('input[type="file"]') as HTMLInputElement;
    const png = file('gate.png', 10, 'image/png');
    pick(familyInput, [png, file('gate.pdf', 10, 'application/pdf')]);
    expect(family.componentInstance.chosen()).toEqual([png]);
  });

  it('when disabled, disables button and picker and ignores events', async () => {
    const { fixture, button, input, other, host } = await render();
    host.disabled.set(true);
    await fixture.whenStable();
    expect(button.disabled).toBe(true);
    expect(input.disabled).toBe(true);

    const open = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    button.click();
    expect(open).not.toHaveBeenCalled();

    other.focus();
    pick(input, [file('track.json')]);
    input.dispatchEvent(new Event('cancel'));
    expect(host.picks()).toEqual([]);
    expect(document.activeElement).toBe(other);
  });
});
