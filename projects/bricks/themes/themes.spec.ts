import {
  ACCENTS,
  ACCENT_ATTRIBUTE,
  MODES,
  MODE_ATTRIBUTE,
  THEMES,
  THEME_ATTRIBUTE,
  THEME_COMBINATIONS,
  VARIANT_THEMES,
  applyTheme,
  applyThemeChoice,
  isThemeName,
  themeChoice,
} from './themes';

describe('themes', () => {
  // F-025-T01: base and plain joined VARIANT_THEMES so every theme supports light and dark modes.
  it('ships base, plain, eva and simple; every theme takes a mode and an accent', () => {
    expect([...THEMES]).toEqual(['base', 'plain', 'eva', 'simple']);
    expect([...VARIANT_THEMES]).toEqual(['base', 'plain', 'simple', 'eva']);
    expect([...MODES]).toEqual(['dark', 'light']);
    expect([...ACCENTS]).toEqual(['orange', 'blue', 'green', 'violet', 'ochre']);
  });

  it('lists all 40 variant combinations once (4 themes × 2 modes × 5 accents)', () => {
    expect(THEME_COMBINATIONS.length).toBe(40);
    const keys = THEME_COMBINATIONS.map((c) => `${c.theme}·${c.mode}·${c.accent}`);
    expect(new Set(keys).size).toBe(40);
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

  it('checks a stored choice part by part', () => {
    expect(themeChoice(null)).toEqual({ theme: 'base', mode: 'light', accent: 'blue' });
    expect(themeChoice({ theme: 'eva', mode: 'light', accent: 'violet' })).toEqual({
      theme: 'eva',
      mode: 'light',
      accent: 'violet',
    });
    expect(themeChoice({ theme: 'simple', mode: 'dim', accent: 'toString' })).toEqual({
      theme: 'simple',
      mode: 'dark',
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
      mode: 'light',
      accent: 'blue',
    });
  });

  it('sets the theme attribute and falls back to base for an unknown name', () => {
    const el = document.createElement('div');
    expect(applyTheme(el, 'plain')).toBe('plain');
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('plain');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('dark');
    expect(applyTheme(el, 'neon')).toBe('base');
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('base');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('light');
  });

  it('puts theme, mode and accent on one element for every theme', () => {
    const el = document.createElement('div');
    expect(applyThemeChoice(el, { theme: 'eva', mode: 'light', accent: 'green' })).toEqual({
      theme: 'eva',
      mode: 'light',
      accent: 'green',
    });
    expect(el.getAttribute(THEME_ATTRIBUTE)).toBe('eva');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('light');
    expect(el.getAttribute(ACCENT_ATTRIBUTE)).toBe('green');
    applyTheme(el, 'simple');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('dark');
    expect(el.getAttribute(ACCENT_ATTRIBUTE)).toBe('orange');
    applyTheme(el, 'base');
    expect(el.getAttribute(MODE_ATTRIBUTE)).toBe('light');
    expect(el.getAttribute(ACCENT_ATTRIBUTE)).toBe('blue');
  });
});
