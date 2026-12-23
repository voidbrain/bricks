import { TestBed } from '@angular/core/testing';
import { ICON_NAMES } from '@voidbrain/bricks/foundations';
import { App } from './app';

// jsdom has no matchMedia: the terminal section's emulator (xterm) asks it for the pixel ratio once it has loaded,
// which can land while this test still runs (seen on CI, job 155760536602).
window.matchMedia ??= ((query: string) =>
  ({
    matches: false,
    media: query,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList) as typeof window.matchMedia;

describe('catalogue', () => {
  // B-083-T01: the whole catalogue in every theme rendered in one test passed vitest's 5 s on loaded CI runners.
  it('shows every surface sample in each of the six themes and in the variant preview', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const themes = [...el.querySelectorAll('section.theme')].map((s) =>
      s.getAttribute('data-bx-theme'),
    );
    expect(themes).toEqual(['base', 'plain', 'eva', 'simple', 'blueprint', 'hobo']);
    expect(el.querySelector('section[data-bx-theme="eva"] [data-bx-theme="base"]')).not.toBeNull();
    const preview = el.querySelector('[data-testid=variant-preview]')!;
    expect(preview.getAttribute('data-bx-theme')).toBe('simple');
    expect(preview.getAttribute('data-bx-mode')).toBe('dark');
    expect(preview.getAttribute('data-bx-accent')).toBe('orange');
    for (const section of [...el.querySelectorAll('section.theme'), preview]) {
      // 21 since F-054-T06 and F-054-T07 added the samples "Map of parts" and "Diagram of parts".
      expect(section.querySelectorAll('bx-surface').length).toBe(21);
      expect(section.querySelectorAll('bx-surface [role=alert]').length).toBe(1);
      expect(section.querySelectorAll('[data-testid=alerts] bx-alert[role=alert]').length).toBe(1);
      expect(section.querySelectorAll('[data-testid=icons] bx-icon svg').length).toBe(
        ICON_NAMES.length + 1,
      );
      expect(section.querySelector('[data-testid=layout-columns].bx-columns')).not.toBeNull();
      expect(section.querySelector('[data-testid=table-demo] bx-filter-bar')).not.toBeNull();
      expect(section.querySelector('[data-testid=table-demo] bx-data-table')).not.toBeNull();
    }
  }, 30_000);
});
