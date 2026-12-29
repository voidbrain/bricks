import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { ICON_NAMES } from '@voidbrain/bricks/foundations';
import { THEMES } from '@voidbrain/bricks/themes';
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

/** The catalogue at an address, its sections drawn as in a browser or, for the page's own frame, left out. */
async function catalogue(search: string, deferBlockBehavior = DeferBlockBehavior.Playthrough) {
  history.replaceState(null, '', `/${search}`);
  TestBed.configureTestingModule({ deferBlockBehavior });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('catalogue', () => {
  afterEach(() => history.replaceState(null, '', '/'));

  it('shows each of the seven themes and the variant preview on one page', async () => {
    const el = await catalogue('', DeferBlockBehavior.Manual);
    const themes = [...el.querySelectorAll('section.theme')].map((s) =>
      s.getAttribute('data-bx-theme'),
    );
    expect(themes).toEqual(['base', 'plain', 'eva', 'simple', 'blueprint', 'hobo', 'grover']);
    const preview = el.querySelector('[data-testid=variant-preview]')!;
    expect(preview.getAttribute('data-bx-theme')).toBe('simple');
    expect(preview.getAttribute('data-bx-mode')).toBe('dark');
    expect(preview.getAttribute('data-bx-accent')).toBe('orange');
  });

  // B-083: one section a test (`?theme=`, B-084-T02). All seven in one test took 28 to 32 s on CI, over its 30 s.
  for (const theme of [...THEMES, 'variant'] as const)
    it(`shows every surface sample in ${theme === 'variant' ? 'the variant preview' : `theme ${theme}`}`, async () => {
      const el = await catalogue(`?theme=${theme}`);
      const sections = el.querySelectorAll('section.theme, [data-testid=variant-preview]');
      expect(sections.length).toBe(1);
      const section = sections[0]!;
      if (theme !== 'variant') expect(section.getAttribute('data-bx-theme')).toBe(theme);
      if (theme === 'eva') expect(section.querySelector('[data-bx-theme="base"]')).not.toBeNull();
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
    }, 30_000);

  it('shows one sample section alone (B-084-T29)', async () => {
    const el = await catalogue('?theme=base&only=menu');
    const drawn = [...el.querySelectorAll('section.theme > *')].map((s) => s.localName);
    expect(drawn).toEqual(['h2', 'cat-menu-section']);
  });
});
