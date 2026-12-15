import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxNavLinks, type NavLink, type NavLinkSelect } from './nav-links';

const LINKS: readonly NavLink[] = [
  { label: 'Trips', href: '/trips' },
  { label: 'Spots', href: '/spots' },
  { label: 'Settings', href: '/settings' },
];

@Component({
  imports: [BxNavLinks],
  template: `
    <bx-nav-links
      label="Sections"
      [links]="links"
      [current]="current()"
      (linkSelect)="onSelect($event)"
    />
  `,
})
class Host {
  readonly links = LINKS;
  readonly current = signal('/spots');
  readonly chosen = signal('');
  onSelect(e: NavLinkSelect): void {
    e.event.preventDefault();
    this.chosen.set(e.link.href);
  }
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const links = () => Array.from(el.querySelectorAll<HTMLAnchorElement>('a'));
  return { fixture, el, links };
}

describe('BxNavLinks (F-079-T01)', () => {
  it('is a navigation named by its label with one native link per section', () => {
    const { el, links } = setup();
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Sections');
    expect(links().map((a) => a.textContent?.trim())).toEqual(['Trips', 'Spots', 'Settings']);
    expect(links().map((a) => a.getAttribute('href'))).toEqual(['/trips', '/spots', '/settings']);
  });

  it('marks only the current link with aria-current="page", and follows a change', () => {
    const { fixture, links } = setup();
    expect(links().map((a) => a.getAttribute('aria-current'))).toEqual([null, 'page', null]);
    fixture.componentInstance.current.set('/settings');
    fixture.detectChanges();
    expect(links().map((a) => a.getAttribute('aria-current'))).toEqual([null, null, 'page']);
  });

  it('emits linkSelect with the link and its click, so a host router can take it over', () => {
    const { fixture, links } = setup();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    links()[0]!.dispatchEvent(click);
    expect(fixture.componentInstance.chosen()).toBe('/trips');
    expect(click.defaultPrevented).toBe(true);
  });
});
