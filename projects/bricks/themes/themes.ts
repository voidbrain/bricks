/**
 * The themes bricks ships (styles/themes/<name>.css). Projects restyle by theme, never by overriding a component.
 * Every theme takes a mode and an accent (NERV's Theme · Mode · Accent selector, F-006-T02; F-025-T01). `hobo` is
 * 🗺️ Hobo's look (F-007-T03), `grover` 🌱 Grover's (F-008-T04).
 */
export const THEMES = ['base', 'plain', 'eva', 'simple', 'blueprint', 'hobo', 'grover'] as const;
export type ThemeName = (typeof THEMES)[number];

/** The themes that take a mode and an accent (F-025-T01: every theme supports light and dark). */
export const VARIANT_THEMES = [
  'base',
  'plain',
  'simple',
  'eva',
  'blueprint',
  'hobo',
  'grover',
] as const;
export type VariantTheme = (typeof VARIANT_THEMES)[number];

export const MODES = ['dark', 'light'] as const;
export type Mode = (typeof MODES)[number];
/** F-025-T02: a user's mode preference: explicit dark/light, or auto (follows prefers-color-scheme). */
export const MODE_CHOICES = ['auto', 'dark', 'light'] as const;
export type ModeChoice = (typeof MODE_CHOICES)[number];

export const ACCENTS = ['orange', 'blue', 'green', 'violet', 'ochre', 'mono', 'teal'] as const;
export type Accent = (typeof ACCENTS)[number];

const HUES = ['orange', 'blue', 'green', 'violet', 'ochre'] as const;
const HUES_AND_MONO = [...HUES, 'mono'] as const;
/** The accents each theme takes (F-038-T01): mono, black, white and greys only, is for simple and eva. */
export const THEME_ACCENTS: Readonly<Record<VariantTheme, readonly Accent[]>> = {
  base: HUES,
  plain: HUES,
  simple: HUES_AND_MONO,
  eva: HUES_AND_MONO,
  /** F-053-T01: the Blueprint theme draws in its own ink, so it takes one accent. */
  blueprint: ['blue'],
  /** F-007-T03: Hobo's look keeps its one teal. */
  hobo: ['teal'],
  /** F-008-T04: Grover's look keeps its one green. */
  grover: ['green'],
};

/** The attribute a theme's CSS is scoped to: `<body data-bx-theme="eva">`. */
export const THEME_ATTRIBUTE = 'data-bx-theme';
/** Mode and accent attributes: they take effect only on the element that carries `data-bx-theme`. */
export const MODE_ATTRIBUTE = 'data-bx-mode';
export const ACCENT_ATTRIBUTE = 'data-bx-accent';

/** A theme with its mode (`auto`, `dark`, or `light`) and accent. */
export interface ThemeChoice {
  theme: ThemeName;
  mode?: ModeChoice;
  accent?: Accent;
}

/** Each theme's default concrete mode and accent when no attribute is set. */
export const VARIANT_DEFAULTS: Readonly<Record<VariantTheme, { mode: Mode; accent: Accent }>> = {
  base: { mode: 'light', accent: 'blue' },
  plain: { mode: 'dark', accent: 'blue' },
  simple: { mode: 'dark', accent: 'orange' },
  eva: { mode: 'dark', accent: 'orange' },
  blueprint: { mode: 'light', accent: 'blue' },
  hobo: { mode: 'light', accent: 'teal' },
  grover: { mode: 'light', accent: 'green' },
};

/**
 * Every variant combination: 4 themes × 2 modes × 5 accents, plus mono for simple and eva, plus the 2 modes of
 * blueprint, of hobo and of grover with their one accent = 50 (the catalogue and the browser suite check each).
 */
export const THEME_COMBINATIONS: readonly { theme: VariantTheme; mode: Mode; accent: Accent }[] =
  VARIANT_THEMES.flatMap((theme) =>
    MODES.flatMap((mode) => THEME_ACCENTS[theme].map((accent) => ({ theme, mode, accent }))),
  );

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value);
}

export function isVariantTheme(value: unknown): value is VariantTheme {
  return typeof value === 'string' && (VARIANT_THEMES as readonly string[]).includes(value);
}

export function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && (MODES as readonly string[]).includes(value);
}

export function isModeChoice(value: unknown): value is ModeChoice {
  return typeof value === 'string' && (MODE_CHOICES as readonly string[]).includes(value);
}

export function isAccent(value: unknown): value is Accent {
  return typeof value === 'string' && (ACCENTS as readonly string[]).includes(value);
}

/**
 * A stored or typed choice, each part checked: an unknown theme falls back to `base`, an omitted or unknown mode
 * defaults to `auto` (F-025-T02), and an unknown accent, or one the theme does not take, falls back to the theme's default.
 */
export function themeChoice(value: unknown): Required<ThemeChoice> {
  const v = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const theme: VariantTheme = isVariantTheme(v['theme']) ? v['theme'] : 'base';
  const defaults = VARIANT_DEFAULTS[theme];
  return {
    theme,
    mode: isModeChoice(v['mode']) ? v['mode'] : 'auto',
    accent:
      isAccent(v['accent']) && THEME_ACCENTS[theme].includes(v['accent'])
        ? v['accent']
        : defaults.accent,
  };
}

const autoCleanups = new WeakMap<Element, () => void>();

/** Stops any active `prefers-color-scheme` listener attached to `element` by `applyThemeChoice(..., { mode: 'auto' })`. */
export function stopAutoTheme(element: Element): void {
  const cleanup = autoCleanups.get(element);
  if (cleanup) {
    cleanup();
    autoCleanups.delete(element);
  }
}

/** Resolves `mode` to a concrete `'dark' | 'light'` using `prefers-color-scheme` when `mode === 'auto'`. */
export function resolveMode(
  mode: ModeChoice,
  fallback: Mode,
  matchMediaFn?: (query: string) => MediaQueryList,
): Mode {
  if (mode !== 'auto') return mode;
  const mm =
    matchMediaFn ??
    (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia.bind(window)
      : null);
  if (!mm) return fallback;
  return mm('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Applies a theme, mode and accent to one element (all three attributes on it, so the theme's tokens resolve with
 * them) and returns the checked choice. When `mode` is `'auto'` (the default for a new choice, F-025-T02), sets
 * `data-bx-mode` from `prefers-color-scheme` and tracks live changes until replaced or stopped via `stopAutoTheme`.
 */
export function applyThemeChoice(
  element: Element,
  value: unknown,
  matchMediaFn?: (query: string) => MediaQueryList,
): Required<ThemeChoice> {
  stopAutoTheme(element);
  const choice = themeChoice(value);
  const defaults = VARIANT_DEFAULTS[choice.theme];
  element.setAttribute(THEME_ATTRIBUTE, choice.theme);
  element.setAttribute(ACCENT_ATTRIBUTE, choice.accent);
  if (choice.mode === 'auto') {
    const mm =
      matchMediaFn ??
      (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia.bind(window)
        : null);
    if (mm) {
      const mql = mm('(prefers-color-scheme: dark)');
      element.setAttribute(MODE_ATTRIBUTE, mql.matches ? 'dark' : 'light');
      const onChange = (ev: MediaQueryListEvent) => {
        element.setAttribute(MODE_ATTRIBUTE, ev.matches ? 'dark' : 'light');
      };
      mql.addEventListener('change', onChange);
      autoCleanups.set(element, () => mql.removeEventListener('change', onChange));
    } else {
      element.setAttribute(MODE_ATTRIBUTE, defaults.mode);
    }
  } else {
    element.setAttribute(MODE_ATTRIBUTE, choice.mode);
  }
  return choice;
}

/** Applies a theme to an element with its default mode (`auto`) and accent; an unknown name falls back to `base`. */
export function applyTheme(element: Element, theme: unknown): ThemeName {
  return applyThemeChoice(element, { theme }).theme;
}
