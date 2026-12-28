import {
  ACCENTS,
  THEME_ACCENTS,
  ACCENT_ATTRIBUTE,
  MODES,
  MODE_ATTRIBUTE,
  MODE_CHOICES,
  THEMES,
  THEME_ATTRIBUTE,
  THEME_COMBINATIONS,
  VARIANT_THEMES,
  applyTheme,
  applyThemeChoice,
  isMode,
  isThemeName,
  resolveMode,
  stopAutoTheme,
  themeChoice,
} from './themes';

describe('themes', () => {
  // F-025-T01: base and plain joined VARIANT_THEMES so every theme supports light and dark modes.
  // F-007-T03: hobo (🗺️ Hobo's look) is the sixth theme, with its own teal accent.
  it('ships base, plain, eva, simple, blueprint, hobo and grover; every theme takes a mode and an accent', () => {
    expect([...THEMES]).toEqual(['base', 'plain', 'eva', 'simple', 'blueprint', 'hobo', 'grover']);
    expect([...VARIANT_THEMES]).toEqual([
      'base',
      'plain',
      'simple',
      'eva',
      'blueprint',
      'hobo',
      'grover',
    ]);
    expect([...MODES]).toEqual(['dark', 'light']);
    expect([...ACCENTS]).toEqual(['orange', 'blue', 'green', 'violet', 'ochre', 'mono', 'teal']);
  });

  // F-038-T01: mono (greys only) is a colour choice for simple and eva; base and plain keep their five accents.
  it('offers mono to simple and eva only', () => {
    const five = ['orange', 'blue', 'green', 'violet', 'ochre'];
    expect([...THEME_ACCENTS.base]).toEqual(five);
    expect([...THEME_ACCENTS.plain]).toEqual(five);
    expect([...THEME_ACCENTS.simple]).toEqual([...five, 'mono']);
    expect([...THEME_ACCENTS.eva]).toEqual([...five, 'mono']);
    expect(themeChoice({ theme: 'eva', mode: 'light', accent: 'mono' }).accent).toBe('mono');
    expect(themeChoice({ theme: 'simple', accent: 'mono' }).accent).toBe('mono');
    expect(themeChoice({ theme: 'base', accent: 'mono' }).accent).toBe('blue');
    expect(themeChoice({ theme: 'plain', accent: 'mono' }).accent).toBe('blue');
  });

  it('gives hobo its teal only, light by default, following the device under auto', () => {
    expect([...THEME_ACCENTS.hobo]).toEqual(['teal']);
    expect(themeChoice({ theme: 'hobo', accent: 'blue' })).toEqual({
      theme: 'hobo',
      mode: 'auto',
      accent: 'teal',
    });
    expect(themeChoice({ theme: 'eva', accent: 'teal' }).accent).toBe('orange');
    const el = document.createElement('div');
    const dark = ((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })) as unknown as (query: string) => MediaQueryList;
    applyThemeChoice(el, { theme: 'hobo' }, dark);
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('hobo');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('dark');
    expect(el.getAttribute(ACCENT_ATTRIBUTE)).toBe('teal');
    stopAutoTheme(el);
  });

  // F-008-T04: grover (🌱 Grover's green look) takes its one green, dark as in hobo (data-bx-mode, auto follows the device).
  it('gives grover its green only, light by default, following the device under auto', () => {
    expect([...THEME_ACCENTS.grover]).toEqual(['green']);
    expect(themeChoice({ theme: 'grover', accent: 'blue' })).toEqual({
      theme: 'grover',
      mode: 'auto',
      accent: 'green',
    });
    const el = document.createElement('div');
    const dark = ((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })) as unknown as (query: string) => MediaQueryList;
    applyThemeChoice(el, { theme: 'grover' }, dark);
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('grover');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('dark');
    expect(el.getAttribute(ACCENT_ATTRIBUTE)).toBe('green');
    stopAutoTheme(el);
  });

  it('lists all 50 variant combinations once (4 themes × 2 modes × 5 accents, plus mono for simple and eva, plus blueprint in blue, hobo in teal and grover in green, 2 modes each)', () => {
    expect(THEME_COMBINATIONS.length).toBe(50);
    const keys = THEME_COMBINATIONS.map((c) => `${c.theme}·${c.mode}·${c.accent}`);
    expect(new Set(keys).size).toBe(50);
    expect(keys).toContain('grover·light·green');
    expect(keys).toContain('grover·dark·green');
    expect(keys).toContain('hobo·light·teal');
    expect(keys).toContain('hobo·dark·teal');
    expect(keys).not.toContain('base·light·teal');
    expect(keys).toContain('simple·dark·mono');
    expect(keys).toContain('eva·light·mono');
    expect(keys).not.toContain('base·dark·mono');
    expect(keys).not.toContain('plain·light·mono');
    expect(keys).toContain('base·dark·blue');
    expect(keys).toContain('plain·light·blue');
    expect(keys).toContain('simple·dark·orange');
    expect(keys).toContain('eva·light·ochre');
  });

  it('recognises only known theme names', () => {
    expect(isThemeName('eva')).toBe(true);
    expect(isThemeName('simple')).toBe(true);
    expect(isThemeName('Eva')).toBe(false);
    expect(isThemeName(undefined)).toBe(false);
  });

  // F-025-T02: mode defaults to 'auto' for a new choice; explicit light and dark stay explicit.
  it('checks a stored choice part by part (mode defaults to auto)', () => {
    expect([...MODE_CHOICES]).toEqual(['auto', 'dark', 'light']);
    expect(isMode('dark')).toBe(true);
    expect(isMode('auto')).toBe(false);
    expect(themeChoice(null)).toEqual({ theme: 'base', mode: 'auto', accent: 'blue' });
    expect(themeChoice({ theme: 'eva', mode: 'light', accent: 'violet' })).toEqual({
      theme: 'eva',
      mode: 'light',
      accent: 'violet',
    });
    expect(themeChoice({ theme: 'simple', mode: 'dim', accent: 'toString' })).toEqual({
      theme: 'simple',
      mode: 'auto',
      accent: 'orange',
    });
    expect(themeChoice({ theme: 'plain', mode: 'light', accent: 'green' })).toEqual({
      theme: 'plain',
      mode: 'light',
      accent: 'green',
    });
    expect(themeChoice({ theme: 'base', mode: 'dark' })).toEqual({
      theme: 'base',
      mode: 'dark',
      accent: 'blue',
    });
    expect(themeChoice({ theme: 'neon' })).toEqual({
      theme: 'base',
      mode: 'auto',
      accent: 'blue',
    });
  });

  it('sets the theme attribute and falls back to base for an unknown name', () => {
    const el = document.createElement('div');
    expect(applyTheme(el, 'plain')).toBe('plain');
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('plain');
    expect(applyTheme(el, 'neon')).toBe('base');
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('base');
  });

  it('puts theme, mode and accent on one element for explicit choices', () => {
    const el = document.createElement('div');
    expect(applyThemeChoice(el, { theme: 'eva', mode: 'light', accent: 'green' })).toEqual({
      theme: 'eva',
      mode: 'light',
      accent: 'green',
    });
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('eva');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('light');
    expect(el.getAttribute(ACCENT_ATTRIBUTE)).toBe('green');
    applyThemeChoice(el, { theme: 'simple', mode: 'dark' });
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('dark');
    expect(el.getAttribute(ACCENT_ATTRIBUTE)).toBe('orange');
  });

  it('F-025-T02: auto mode follows prefers-color-scheme and live changes while open, and detaches on explicit mode', () => {
    let matches = true;
    const listeners = new Set<(ev: MediaQueryListEvent) => void>();
    const fakeMatchMedia = () =>
      ({
        get matches() {
          return matches;
        },
        addEventListener: (_: string, fn: (ev: MediaQueryListEvent) => void) => listeners.add(fn),
        removeEventListener: (_: string, fn: (ev: MediaQueryListEvent) => void) =>
          listeners.delete(fn),
      }) as unknown as MediaQueryList;

    expect(resolveMode('auto', 'light', fakeMatchMedia)).toBe('dark');
    expect(resolveMode('light', 'dark', fakeMatchMedia)).toBe('light');

    const el = document.createElement('div');
    const chosen = applyThemeChoice(el, { theme: 'base', mode: 'auto' }, fakeMatchMedia);
    expect(chosen).toEqual({ theme: 'base', mode: 'auto', accent: 'blue' });
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('dark');
    expect(listeners.size).toBe(1);

    // Device switches to light while open
    matches = false;
    for (const fn of listeners) fn({ matches: false } as MediaQueryListEvent);
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('light');

    // Explicit mode detaches the listener
    applyThemeChoice(el, { theme: 'base', mode: 'dark' }, fakeMatchMedia);
    expect(listeners.size).toBe(0);
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('dark');

    // stopAutoTheme detaches an active listener
    applyThemeChoice(el, { theme: 'plain' }, fakeMatchMedia);
    expect(listeners.size).toBe(1);
    stopAutoTheme(el);
    expect(listeners.size).toBe(0);
  });
});
