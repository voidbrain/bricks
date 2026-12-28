import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxButton } from './public-api';

@Component({
  imports: [BxButton],
  template: `
    <bx-button id="plain">Plain</bx-button>
    <bx-button id="approve" [keyshortcuts]="keys()" [ariaDescribedBy]="why()">Approve</bx-button>
    <span id="only">Only in the chat</span>
  `,
})
class AriaHost {
  readonly keys = signal('a');
  readonly why = signal('only');
}

describe('bx-button key and description (F-006-T35, for NERV:F-178-T09)', () => {
  it('says its key and its description on the inner button, and nothing when not asked', async () => {
    const fixture = TestBed.createComponent(AriaHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const inner = (id: string) => root.querySelector<HTMLElement>(`#${id} button`)!;
    const said = (id: string) =>
      ['aria-keyshortcuts', 'aria-describedby'].map((name) => inner(id).getAttribute(name));

    expect(said('plain')).toEqual([null, null]);
    expect(said('approve')).toEqual(['a', 'only']);
    // On the inner button alone: the host has no role, so there they would say nothing.
    expect(root.querySelector('#approve')!.hasAttribute('aria-describedby')).toBe(false);

    fixture.componentInstance.keys.set('');
    fixture.componentInstance.why.set('');
    await fixture.whenStable();
    expect(said('approve')).toEqual([null, null]);
  });
});
