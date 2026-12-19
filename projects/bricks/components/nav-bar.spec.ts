import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxNavBar, type NavBarItem, type NavBarNavigate } from './nav-bar';

@Component({
  imports: [BxNavBar],
  template: `<bx-nav-bar
    [label]="label()"
    [items]="items"
    [current]="current()"
    (navigate)="onNavigate($event)"
  />`,
})
class Host {
  readonly label = signal('Main');
  readonly current = signal<string | null>('/flights');
  readonly items: readonly NavBarItem[] = [
    { href: '/flights', icon: 'list', label: 'Flights' },
    { href: '/calendar', icon: 'calendar', label: 'Calendar' },
    { href: '/spots', icon: '⌖', label: 'Spots' },
  ];
  readonly navigations: NavBarNavigate[] = [];
  onNavigate(event: NavBarNavigate): void {
    event.event.preventDefault();
    this.navigations.push(event);
  }
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const links = () => [...el.querySelectorAll<HTMLAnchorElement>('nav a')];
  return { fixture, el, links };
}

describe('bx-nav-bar (F-009-T04)', () => {
  it('is a nav landmark named by the host, with one link per item: href, icon and label', () => {
    const { el, links } = setup();
    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('Main');
    expect(links().map((a) => a.getAttribute('href'))).toEqual(['/flights', '/calendar', '/spots']);
    expect(links().map((a) => a.querySelector('.bx-nav-bar-label')!.textContent!.trim())).toEqual([
      'Flights',
      'Calendar',
      'Spots',
    ]);
    expect(links()[0]!.querySelector('bx-icon')!.getAttribute('aria-hidden')).toBe('true');
    expect(links()[2]!.querySelector('bx-icon')).toBeNull();
    expect(links()[2]!.querySelector('.bx-nav-bar-symbol')!.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('marks the current route with aria-current=page and moves the mark when the host does', () => {
    const { fixture, links } = setup();
    expect(links().map((a) => a.getAttribute('aria-current'))).toEqual(['page', null, null]);
    fixture.componentInstance.current.set('/calendar');
    fixture.detectChanges();
    expect(links().map((a) => a.getAttribute('aria-current'))).toEqual([null, 'page', null]);
    fixture.componentInstance.current.set(null);
    fixture.detectChanges();
    expect(links().every((a) => a.getAttribute('aria-current') === null)).toBe(true);
  });

  it('emits navigate with the item and the click, so a host router can take it over', () => {
    const { fixture, links } = setup();
    links()[1]!.click();
    const [first] = fixture.componentInstance.navigations;
    expect(first!.item.href).toBe('/calendar');
    expect(first!.event.defaultPrevented).toBe(true);
  });

  it('takes its name in the host language', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.label.set('Principale');
    fixture.detectChanges();
    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('Principale');
  });
});
