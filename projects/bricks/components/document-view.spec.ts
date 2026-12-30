import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { BxDocumentView } from './document-view';

@Component({
  imports: [BxDocumentView],
  template: `<bx-document-view
    label="The plan"
    [html]="html()"
    [picture]="picture()"
    [page]="page()"
    (linkPressed)="pressed.push($event)"
  />`,
})
class Host {
  readonly html = signal('');
  readonly picture = signal('');
  readonly page = signal<SafeResourceUrl | null>(null);
  readonly pressed: string[] = [];
  readonly safe = inject(DomSanitizer);
}

const setup = () => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  return { host: fixture.componentInstance, el, draw: () => fixture.detectChanges() };
};

describe('bx-document-view', () => {
  it('shows formatted text, without what could run in it', () => {
    const { host, el, draw } = setup();
    host.html.set('<h1>Plan</h1><script>alert(1)</script><img src="x" onerror="alert(1)">');
    draw();
    const text = el.querySelector('[role="document"]')!;
    expect(text.querySelector('h1')!.textContent).toBe('Plan');
    expect(text.querySelector('script')).toBeNull();
    expect(text.querySelector('[onerror]')).toBeNull();
    expect([text.getAttribute('aria-label'), text.getAttribute('tabindex')]).toEqual([
      'The plan',
      '0',
    ]);
  });

  it('hands a pressed link to the host as it is written, and follows none', () => {
    const { host, el, draw } = setup();
    host.html.set(
      '<a href="../notes/a.md#L3"><b>Notes</b></a> <a href="https://example.org/">Site</a>',
    );
    draw();
    for (const link of el.querySelectorAll('a')) {
      const press = new MouseEvent('click', { bubbles: true, cancelable: true });
      (link.querySelector('b') ?? link).dispatchEvent(press);
      expect(press.defaultPrevented).toBe(true);
    }
    expect(host.pressed).toEqual(['../notes/a.md#L3', 'https://example.org/']);
  });

  it('does the same for a middle press, which would open a tab', () => {
    const { host, el, draw } = setup();
    host.html.set('<a href="/coding">Notes</a>');
    draw();
    const press = (button: number) => {
      const event = new MouseEvent('auxclick', { button, bubbles: true, cancelable: true });
      el.querySelector('a')!.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect([press(1), press(2), host.pressed]).toEqual([true, false, ['/coding']]);
  });

  it('goes to the heading that a link inside the text names', () => {
    const { host, el, draw } = setup();
    host.html.set('<a href="#the-se%C3%A7ond-part">On</a><h2>The seçond: part</h2>');
    draw();
    let shown = 0;
    el.querySelector('h2')!.scrollIntoView = () => void shown++;
    el.querySelector('a')!.click();
    expect([shown, host.pressed]).toEqual([1, []]);
  });

  it('shows a picture under its name', () => {
    const { host, el, draw } = setup();
    host.picture.set('data:image/png;base64,AAAA');
    draw();
    expect(el.querySelector('img')!.alt).toBe('The plan');
    expect(el.querySelector('[role="document"]')).toBeNull();
  });

  it('shuts a page in a frame that may do nothing, not run a script either', () => {
    const { host, el, draw } = setup();
    host.page.set(host.safe.bypassSecurityTrustResourceUrl('about:blank'));
    draw();
    const frame = el.querySelector('iframe')!;
    expect(frame.getAttribute('sandbox')).toBe('');
    expect(frame.getAttribute('referrerpolicy')).toBe('no-referrer');
    expect(frame.title).toBe('The plan');
  });
});
