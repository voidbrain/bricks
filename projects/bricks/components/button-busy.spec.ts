import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxButton, BxIconButton, BxMenu, BxSpinner, type MenuEntry } from './public-api';

@Component({
  imports: [BxButton, BxIconButton, BxMenu, BxSpinner],
  template: `
    <form (submit)="$event.preventDefault(); sent.set(sent() + 1)">
      <bx-button id="save" type="submit" [busy]="busy()" (pressed)="presses.set(presses() + 1)"
        >Save</bx-button
      >
    </form>
    <bx-button id="toggle" [busy]="busy()" busyLabel="Updating" [(on)]="on">Telemetry</bx-button>
    <bx-icon-button
      id="icon"
      icon="chain"
      label="Link"
      kind="toggle"
      busyLabel="Linking"
      [busy]="busy()"
      [(on)]="iconOn"
      (pressed)="presses.set(presses() + 1)"
    />
    <bx-button id="plain">Plain</bx-button>
    <bx-icon-button id="plain-icon" icon="chain" label="Plain icon" />
    <bx-spinner label="Refreshing" />
    <bx-menu [items]="items()" [(open)]="open" (chosen)="chosen.set($event)" />
  `,
})
class Host {
  readonly busy = signal(false);
  readonly sent = signal(0);
  readonly presses = signal(0);
  readonly on = signal<boolean | undefined>(false);
  readonly iconOn = signal(false);
  readonly open = signal(false);
  readonly chosen = signal('');
  readonly items = signal<readonly MenuEntry[]>([
    { label: 'Export', value: 'export', busy: true },
    { label: 'Rename', value: 'rename' },
    { kind: 'heading', label: 'Remove' },
    { label: 'Archive', value: 'archive', busy: true },
    { label: 'Delete', value: 'delete' },
  ]);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    part: (id: string) => root.querySelector<HTMLElement>(`#${id}`)!,
    button: (id: string) => root.querySelector<HTMLButtonElement>(`#${id} button`)!,
  };
}

describe('the busy state of bx-button, bx-icon-button and a bx-menu item (F-006-T28, for nerv:F-266)', () => {
  it('emits no press, sends no form and flips no toggle while busy, and does all three after', async () => {
    const { fixture, host, button } = await setup();
    host.busy.set(true);
    await fixture.whenStable();
    for (const id of ['save', 'toggle', 'icon']) button(id).click();
    expect([host.sent(), host.presses(), host.on(), host.iconOn()]).toEqual([0, 0, false, false]);

    host.busy.set(false);
    await fixture.whenStable();
    for (const id of ['save', 'toggle', 'icon']) button(id).click();
    expect([host.sent(), host.presses(), host.on(), host.iconOn()]).toEqual([1, 2, true, true]);
  });

  it('keeps the focus and its name, and says aria-busy and aria-disabled, never disabled', async () => {
    const { fixture, host, button } = await setup();
    button('save').focus();
    host.busy.set(true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(button('save'));
    for (const id of ['save', 'toggle', 'icon']) {
      expect(button(id).disabled, id).toBe(false);
      expect(button(id).getAttribute('aria-disabled'), id).toBe('true');
      expect(button(id).getAttribute('aria-busy'), id).toBe('true');
      expect(button(id).querySelectorAll('.bx-spinner-ring[aria-hidden="true"]').length, id).toBe(
        1,
      );
    }
    expect(button('save').textContent!.trim()).toBe('Save');
    expect(button('icon').getAttribute('aria-label')).toBe('Link');
  });

  it('says busyLabel in one polite status that is there before it is busy, outside the button', async () => {
    const { fixture, host, part } = await setup();
    const said = (id: string) => part(id).querySelectorAll('[role="status"][aria-live="polite"]');
    for (const id of ['save', 'toggle', 'icon']) {
      expect(said(id).length, id).toBe(1);
      expect(said(id)[0]!.textContent, id).toBe('');
      expect(said(id)[0]!.closest('button'), id).toBeNull();
    }
    const before = said('save')[0];
    host.busy.set(true);
    await fixture.whenStable();
    expect(said('save')[0]).toBe(before);
    expect(said('save')[0]!.textContent).toBe('Saving');
    expect(said('toggle')[0]!.textContent).toBe('Updating');
    expect(said('icon')[0]!.textContent).toBe('Linking');
  });

  it('adds nothing to a button without the input', async () => {
    const { part, button } = await setup();
    for (const id of ['plain', 'plain-icon']) {
      expect(part(id).querySelector('[role="status"], .bx-spinner-ring'), id).toBeNull();
      expect(button(id).hasAttribute('aria-busy'), id).toBe(false);
      expect(button(id).hasAttribute('aria-disabled'), id).toBe(false);
    }
  });

  it('draws the ring of bx-spinner, not one of its own', async () => {
    const { fixture, host, root, button } = await setup();
    host.busy.set(true);
    await fixture.whenStable();
    const tag = root.querySelector('bx-spinner .bx-spinner-ring')!.tagName;
    expect(tag).toBe('BX-SPINNER-RING');
    expect(button('save').querySelector('.bx-spinner-ring')!.tagName).toBe(tag);
  });

  it('a busy menu item has a ring beside its words, is skipped and cannot be chosen, alone or in a group', async () => {
    const { fixture, host, root } = await setup();
    host.open.set(true);
    await fixture.whenStable();
    const items = [...root.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const [exporting, rename, archive, remove] = items;
    for (const item of [exporting!, archive!]) {
      expect(item.getAttribute('aria-busy')).toBe('true');
      expect(item.getAttribute('aria-disabled')).toBe('true');
      expect(item.querySelectorAll('.bx-spinner-ring').length).toBe(1);
      item.click();
    }
    expect(exporting!.textContent!.trim()).toBe('Export');
    expect(host.chosen()).toBe('');
    expect(host.open()).toBe(true);
    expect(rename!.hasAttribute('aria-busy')).toBe(false);
    expect(rename!.querySelector('.bx-spinner-ring')).toBeNull();

    expect(document.activeElement).toBe(rename);
    rename!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(remove);
    remove!.click();
    expect(host.chosen()).toBe('delete');
  });
});
