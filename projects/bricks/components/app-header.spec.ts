import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxAppHeader, type AppHeaderLink } from './app-header';

const BRAND: AppHeaderLink = { id: 'home', label: 'Atlas', href: '/' };
const LINKS: readonly AppHeaderLink[] = [
  { id: 'places', label: 'Places', href: '/places' },
  { id: 'trips', label: 'Trips', href: '/trips' },
];

@Component({
  imports: [BxAppHeader],
  template: `
    <bx-app-header
      [brand]="brand"
      [links]="links"
      [current]="current()"
      [label]="label()"
      (linkSelect)="picked.set($event.id)"
    />
  `,
})
class Host {
  readonly brand = BRAND;
  readonly links = LINKS;
  readonly current = signal<string | null>('trips');
  readonly label = signal('Main navigation');
  readonly picked = signal<string | null>(null);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const link = (text: string) =>
    Array.from(el.querySelectorAll('a')).find((a) => a.textContent?.trim() === text)!;
  return { fixture, el, link };
}

describe('BxAppHeader (F-064-T02)', () => {
  it('puts the brand first and the links in a named nav, each with its href', () => {
    const { el, link } = setup();
    const header = el.querySelector('header')!;
    expect(header.firstElementChild).toBe(link('Atlas'));
    expect(link('Atlas').getAttribute('href')).toBe('/');
    const nav = el.querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).toBe('Main navigation');
    expect(Array.from(nav.querySelectorAll('a')).map((a) => a.getAttribute('href'))).toEqual([
      '/places',
      '/trips',
    ]);
  });

  it('marks only the current link with aria-current="page", the brand too when it is current', () => {
    const { fixture, el, link } = setup();
    expect(link('Trips').getAttribute('aria-current')).toBe('page');
    expect(el.querySelectorAll('[aria-current]').length).toBe(1);
    fixture.componentInstance.current.set('home');
    fixture.detectChanges();
    expect(link('Atlas').getAttribute('aria-current')).toBe('page');
    expect(link('Trips').hasAttribute('aria-current')).toBe(false);
    fixture.componentInstance.current.set(null);
    fixture.detectChanges();
    expect(el.querySelectorAll('[aria-current]').length).toBe(0);
  });

  it('emits linkSelect on a plain click and keeps the browser from following the link', () => {
    const { fixture, link } = setup();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    link('Places').dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.picked()).toBe('places');
    const brand = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    link('Atlas').dispatchEvent(brand);
    expect(fixture.componentInstance.picked()).toBe('home');
  });

  it('leaves a modified or middle click to the browser and emits nothing', () => {
    const { fixture, link } = setup();
    for (const init of [
      { ctrlKey: true },
      { metaKey: true },
      { shiftKey: true },
      { altKey: true },
      { button: 1 },
    ]) {
      const click = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
      link('Places').dispatchEvent(click);
      expect(click.defaultPrevented).toBe(false);
    }
    expect(fixture.componentInstance.picked()).toBeNull();
  });

  it('takes the nav name in the page language', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.label.set('Navigazione principale');
    fixture.detectChanges();
    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('Navigazione principale');
  });
});

@Component({
  imports: [BxAppHeader],
  template: `
    <bx-app-header [brand]="{ id: 'home', label: 'Relay', href: '/' }" [links]="links">
      <p bxAppHeaderStatus>Live</p>
      <button type="button">Display</button>
    </bx-app-header>
  `,
})
class PlacesHost {
  readonly links = [{ id: 'log', label: 'Log', href: '/log' }];
}

@Component({
  imports: [BxAppHeader],
  template: `<bx-app-header [brand]="brand" [links]="links()" />`,
})
class LinksHost {
  readonly brand = BRAND;
  readonly links = signal<readonly AppHeaderLink[]>([]);
}

describe('bx-app-header without links (B-146)', () => {
  it('draws no nav and no list when the links are empty, and the nav with one link', () => {
    const fixture = TestBed.createComponent(LinksHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('nav')).toBeNull();
    expect(el.querySelector('ul')).toBeNull();
    fixture.componentInstance.links.set([LINKS[0]]);
    fixture.detectChanges();
    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('Main navigation');
    expect(el.querySelectorAll('nav li').length).toBe(1);
  });
});

@Component({
  imports: [BxAppHeader],
  template: `
    <bx-app-header [brand]="{ id: 'home', label: 'Relay', href: '/' }" [links]="links">
      <span bxAppHeaderTitle>Settings</span>
      <button type="button">Display</button>
    </bx-app-header>
  `,
})
class TitleHost {
  readonly links = [{ id: 'log', label: 'Log', href: '/log' }];
}

describe('bx-app-header title (F-110-T01)', () => {
  it("shows the host's title after the brand and before the links, and leaves the rest as before", async () => {
    const fixture = TestBed.createComponent(TitleHost);
    await fixture.whenStable();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('header')!;
    expect([...bar.querySelectorAll('a, span, button')].map((e) => e.textContent?.trim())).toEqual([
      'Relay',
      'Settings',
      'Log',
      'Display',
    ]);
    expect(bar.querySelector('nav')!.textContent).not.toContain('Settings');
  });

  it('is as before when no title is given', async () => {
    const fixture = TestBed.createComponent(PlacesHost);
    await fixture.whenStable();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('header')!;
    expect(bar.querySelector('[bxAppHeaderTitle]')).toBeNull();
    expect([...bar.querySelectorAll('a, p, button')].map((e) => e.textContent?.trim())).toEqual([
      'Relay',
      'Live',
      'Log',
      'Display',
    ]);
  });
});

describe('bx-app-header places (F-105)', () => {
  it("shows the host's status after the brand and its controls after the links, inside the banner", async () => {
    const fixture = TestBed.createComponent(PlacesHost);
    await fixture.whenStable();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('header')!;
    expect([...bar.querySelectorAll('a, p, button')].map((e) => e.textContent?.trim())).toEqual([
      'Relay',
      'Live',
      'Log',
      'Display',
    ]);
    expect(bar.querySelector('nav')!.querySelector('p, button')).toBeNull();
  });
});
