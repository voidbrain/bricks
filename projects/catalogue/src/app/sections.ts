import { THEMES, type ThemeName } from '@voidbrain/bricks/themes';

/**
 * B-084-T02: the sections a catalogue address asks for. `?theme=<name>` is that theme's section alone and
 * `?theme=variant` the variant preview alone, so a browser test loads a fifth of the page; with no or another value the
 * page shows every theme and the variant preview (the catalogue's own use).
 */
export function pickSections(search: string): { themes: readonly ThemeName[]; variant: boolean } {
  const picked = new URLSearchParams(search).get('theme');
  if (picked === 'variant') return { themes: [], variant: true };
  const theme = THEMES.find((t) => t === picked);
  return theme ? { themes: [theme], variant: false } : { themes: THEMES, variant: true };
}
