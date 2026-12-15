import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxPhotoStrip, type PhotoStripLabels, type PhotoStripPhoto } from './photo-strip';

const ITALIAN: Partial<PhotoStripLabels> = {
  prompt: 'Trascina qui le foto',
  choose: 'Aggiungi foto',
  remove: 'Rimuovi',
  busy: 'Caricamento',
  wrongType: 'non è una foto',
};

const photo = (n: number): PhotoStripPhoto => ({
  id: `p${n}.jpg`,
  src: `data:image/gif;base64,R0lGODlhAQABAAAAACw=#${n}`,
  alt: `Collina ${n}`,
});

@Component({
  imports: [BxPhotoStrip],
  template: `
    <bx-photo-strip
      [photos]="photos()"
      [busy]="busy()"
      [error]="error()"
      [labels]="labels()"
      (filesChosen)="chosen.set($event)"
      (photoRemoved)="removed.set($event)"
    />
  `,
})
class Host {
  readonly photos = signal<readonly PhotoStripPhoto[]>([photo(1), photo(2), photo(3)]);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly labels = signal<Partial<PhotoStripLabels>>(ITALIAN);
  readonly chosen = signal<File[] | null>(null);
  readonly removed = signal('');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const removeButtons = () => [...el.querySelectorAll<HTMLButtonElement>('li button')];
  const choose = () => el.querySelector('bx-file-drop button') as HTMLButtonElement;
  return { fixture, el, host: fixture.componentInstance, removeButtons, choose };
}

/** The host removes the photo the strip asked to remove, as Hobo's page does after its API call. */
async function hostRemoves(fixture: Awaited<ReturnType<typeof render>>['fixture']) {
  const host = fixture.componentInstance;
  host.photos.update((photos) => photos.filter((p) => p.id !== host.removed()));
  await fixture.whenStable();
}

describe('bx-photo-strip (F-063-T01)', () => {
  it('draws a thumbnail per photo with its src and alt, and a Remove button named with the alt (Italian)', async () => {
    const { el, removeButtons } = await render();
    const imgs = [...el.querySelectorAll('li img')] as HTMLImageElement[];
    expect(imgs.map((i) => i.getAttribute('alt'))).toEqual(['Collina 1', 'Collina 2', 'Collina 3']);
    expect(imgs[0]!.getAttribute('src')).toBe(photo(1).src);
    expect(imgs[0]!.getAttribute('loading')).toBe('lazy');
    expect(removeButtons().map((b) => b.textContent?.trim())).toEqual([
      'Rimuovi',
      'Rimuovi',
      'Rimuovi',
    ]);
    expect(removeButtons()[1]!.getAttribute('aria-label')).toBe('Rimuovi Collina 2');
    expect(el.querySelector('bx-file-drop')?.textContent).toContain('Trascina qui le foto');
  });

  it('is in English by default', async () => {
    const { fixture, removeButtons, choose } = await render();
    fixture.componentInstance.labels.set({});
    await fixture.whenStable();
    expect(choose().textContent?.trim()).toBe('Add photos');
    expect(removeButtons()[0]!.getAttribute('aria-label')).toBe('Remove Collina 1');
  });

  it('emits the id of the photo to remove, and the files taken by its file drop, images only', async () => {
    const { fixture, el, host, removeButtons } = await render();
    removeButtons()[1]!.click();
    expect(host.removed()).toBe('p2.jpg');
    const input = el.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.getAttribute('accept')).toBe('image/*');
    const jpg = new File([new Uint8Array(4)], 'lake.jpg', { type: 'image/jpeg' });
    Object.defineProperty(input, 'files', { value: [new File(['x'], 'notes.txt'), jpg] });
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.chosen()).toEqual([jpg]);
    expect(el.querySelector('bx-file-drop [role="alert"]')?.textContent).toContain(
      'notes.txt: non è una foto',
    );
  });

  it('while busy says so, marks the list busy and takes no Remove and no file, keeping focus on its buttons', async () => {
    const { fixture, el, host, removeButtons, choose } = await render();
    host.busy.set(true);
    await fixture.whenStable();
    expect(el.querySelector('.bx-sr-only[role="status"]')?.textContent?.trim()).toBe('Caricamento');
    expect(el.querySelector('bx-spinner')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('ul')?.getAttribute('aria-busy')).toBe('true');
    const button = removeButtons()[0]!;
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.disabled).toBe(false);
    button.click();
    expect(host.removed()).toBe('');
    expect(choose().getAttribute('aria-disabled')).toBe('true');
    host.busy.set(false);
    await fixture.whenStable();
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('');
    expect(el.querySelector('bx-spinner')).toBeNull();
  });

  it("shows the host's error as an alert", async () => {
    const { fixture, el, host } = await render();
    host.error.set('Impossibile rimuovere la foto.');
    await fixture.whenStable();
    expect(el.querySelector('[role="alert"] .bx-photo-strip-error')?.textContent?.trim()).toBe(
      'Impossibile rimuovere la foto.',
    );
  });

  it('after a removal, focus goes to the next Remove button, the previous at the end, then to the add button', async () => {
    const { fixture, removeButtons, choose } = await render();
    removeButtons()[1]!.focus();
    removeButtons()[1]!.click();
    await hostRemoves(fixture);
    expect(removeButtons()).toHaveLength(2);
    expect(document.activeElement).toBe(removeButtons()[1]);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Rimuovi Collina 3');

    removeButtons()[1]!.click();
    await hostRemoves(fixture);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Rimuovi Collina 1');

    removeButtons()[0]!.click();
    await hostRemoves(fixture);
    expect(removeButtons()).toHaveLength(0);
    expect(document.activeElement).toBe(choose());
  });

  it('a removal that failed moves no focus later', async () => {
    const { fixture, host, removeButtons } = await render();
    removeButtons()[0]!.click();
    host.error.set('Could not remove the photo.');
    await fixture.whenStable();
    removeButtons()[2]!.focus();
    host.removed.set('p1.jpg');
    await hostRemoves(fixture);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Rimuovi Collina 3');
  });

  it('a removal whose busy state ends with the photo still there moves no focus later', async () => {
    const { fixture, host, removeButtons } = await render();
    removeButtons()[0]!.click();
    host.busy.set(true);
    await fixture.whenStable();
    host.busy.set(false);
    await fixture.whenStable();
    removeButtons()[2]!.focus();
    host.removed.set('p1.jpg');
    await hostRemoves(fixture);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Rimuovi Collina 3');
  });

  it("names a Remove button with the photo's removeLabel when the host gives one", async () => {
    const { fixture, host, removeButtons } = await render();
    host.photos.set([{ ...photo(1), removeLabel: 'Remove photo 1 of Lantern Hill' }]);
    await fixture.whenStable();
    expect(removeButtons()[0]!.getAttribute('aria-label')).toBe('Remove photo 1 of Lantern Hill');
  });

  it('draws no list with no photos', async () => {
    const { fixture, el, host } = await render();
    host.photos.set([]);
    await fixture.whenStable();
    expect(el.querySelector('ul')).toBeNull();
  });
});
