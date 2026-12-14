import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { BxFileDrop, type FileDropLabels } from './file-drop';

const ITALIAN: FileDropLabels = {
  prompt: 'Trascina qui i file',
  choose: 'Scegli i file',
  hint: 'STL, 3MF o GLB, fino a 1 kB',
  wrongType: 'tipo non accettato',
  tooLarge: 'più grande del limite',
};

@Component({
  imports: [BxFileDrop],
  template: `
    <bx-file-drop
      accept=".stl,.3mf,model/gltf-binary"
      [maxBytes]="1024"
      [multiple]="multiple()"
      [disabled]="disabled()"
      [labels]="labels()"
      (filesChosen)="chosen.set($event)"
    />
  `,
})
class Host {
  readonly multiple = signal(true);
  readonly disabled = signal(false);
  readonly labels = signal<Partial<FileDropLabels>>(ITALIAN);
  readonly chosen = signal<File[] | null>(null);
}

const file = (name: string, bytes = 10, type = '') =>
  new File([new Uint8Array(bytes)], name, { type });

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const zone = el.querySelector('.bx-file-drop') as HTMLElement;
  const input = el.querySelector('input[type="file"]') as HTMLInputElement;
  const button = el.querySelector('button') as HTMLButtonElement;
  return { fixture, el, zone, input, button, host: fixture.componentInstance };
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

function drag(zone: HTMLElement, type: 'dragover' | 'dragleave' | 'drop', files: File[] = []) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files, dropEffect: 'none' } });
  zone.dispatchEvent(event);
  return event;
}

describe('bx-file-drop (F-043-T01)', () => {
  it("shows the prompt, the hint and a choose button in the host's words (Italian)", async () => {
    const { el, button } = await render();
    expect(el.textContent).toContain('Trascina qui i file');
    expect(el.textContent).toContain('STL, 3MF o GLB, fino a 1 kB');
    expect(button.textContent?.trim()).toBe('Scegli i file');
  });

  it('is in English by default', async () => {
    const { fixture, el, button } = await render();
    fixture.componentInstance.labels.set({});
    await fixture.whenStable();
    expect(button.textContent?.trim()).toBe('Choose files');
    expect(el.textContent).toContain('Drop files here');
  });

  it('the choose button opens the file picker, from the keyboard too, as it is a native button', async () => {
    const { input, button } = await render();
    expect(button.getAttribute('type')).toBe('button');
    const open = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    button.click();
    expect(open).toHaveBeenCalledTimes(1);
    expect(input.hidden).toBe(true);
    expect(input.getAttribute('accept')).toBe('.stl,.3mf,model/gltf-binary');
    expect(input.multiple).toBe(true);
  });

  it('emits picked files and clears the picker, so the same file can be picked again', async () => {
    const { input, host } = await render();
    const files = [file('bracket.stl'), file('PLATE.3MF')];
    const value = pick(input, files);
    expect(host.chosen()).toEqual(files);
    expect(value()).toBe('');
  });

  it('refuses a file of another type or over the size limit with a visible reason, and emits the rest', async () => {
    const { fixture, el, input, host } = await render();
    const ok = file('rover.glb', 10, 'model/gltf-binary');
    pick(input, [file('notes.txt', 10, 'text/plain'), ok, file('big.stl', 2048)]);
    await fixture.whenStable();
    expect(host.chosen()).toEqual([ok]);
    const reasons = [...el.querySelectorAll('[role="alert"] li')].map((li) =>
      li.textContent?.trim(),
    );
    expect(reasons).toEqual(['notes.txt: tipo non accettato', 'big.stl: più grande del limite']);
  });

  it('emits nothing when every file is refused or the picker is cancelled; a new choice clears old reasons', async () => {
    const { fixture, el, input, host } = await render();
    pick(input, [file('notes.txt')]);
    pick(input, []);
    await fixture.whenStable();
    expect(host.chosen()).toBeNull();
    expect(el.querySelectorAll('[role="alert"] li')).toHaveLength(1);
    pick(input, [file('part.stl')]);
    await fixture.whenStable();
    expect(el.querySelectorAll('[role="alert"] li')).toHaveLength(0);
  });

  it('takes dropped files the same way, and marks the zone while files are dragged over it', async () => {
    const { fixture, zone, host } = await render();
    const over = drag(zone, 'dragover');
    expect(over.defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(zone.classList).toContain('bx-dragging');
    drag(zone, 'dragleave');
    await fixture.whenStable();
    expect(zone.classList).not.toContain('bx-dragging');
    drag(zone, 'dragover');
    const ok = file('part.stl');
    const drop = drag(zone, 'drop', [file('photo.png', 10, 'image/png'), ok]);
    await fixture.whenStable();
    expect(drop.defaultPrevented).toBe(true);
    expect(host.chosen()).toEqual([ok]);
    expect(zone.classList).not.toContain('bx-dragging');
  });

  it('takes only the first file when multiple is off', async () => {
    const { fixture, zone, input, host } = await render();
    host.multiple.set(false);
    await fixture.whenStable();
    expect(input.multiple).toBe(false);
    const first = file('a.stl');
    drag(zone, 'drop', [first, file('b.stl')]);
    expect(host.chosen()).toEqual([first]);
  });

  it('when disabled, keeps focus on its button but opens nothing and takes no drop', async () => {
    const { fixture, zone, input, button, host } = await render();
    host.disabled.set(true);
    await fixture.whenStable();
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.disabled).toBe(false);
    const open = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    button.click();
    expect(open).not.toHaveBeenCalled();
    drag(zone, 'drop', [file('part.stl')]);
    expect(host.chosen()).toBeNull();
  });
});
