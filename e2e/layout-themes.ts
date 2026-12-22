import { THEMES } from '../projects/bricks/themes/themes';

/**
 * B-084-T09 (owner, 2026-12-22): themes with base's font, corners and spacing, so a component is laid out, opened and
 * worked by keyboard exactly as in base. The component tests leave them out; their colours stay tested: the whole
 * section, every combination of mode and accent, and each test that reads a colour itself. A test in
 * catalogue.spec.ts fails when one of them starts to differ from base in more than colours. Hobo: F-007-T03.
 */
export const SAME_LAYOUT: ReadonlySet<string> = new Set(['plain', 'hobo']);

/**
 * One theme per distinct layout: base, eva, simple and blueprint today. A component test that loops over themes uses
 * these; a test that reads a colour itself uses THEMES.
 */
export const LAYOUT_THEMES = THEMES.filter((theme) => !SAME_LAYOUT.has(theme));
