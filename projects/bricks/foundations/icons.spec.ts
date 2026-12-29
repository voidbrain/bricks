import { ICONS, ICON_NAMES, ICON_VIEWBOX, iconPaths, isIconName } from './icons';

describe('icon foundations', () => {
  it('ships a small set, each drawn on the same 24 px box', () => {
    expect(ICON_VIEWBOX).toBe('0 0 24 24');
    expect(ICON_NAMES.length).toBeGreaterThanOrEqual(10);
    // A small set, grown on real demand (41 with F-017-T16's runner, 47 with F-033-T24's dot and circle, 48 with
    // F-033-T25's face, 56 with F-056-T02's drawing tools, 57 with F-033-T36's clock, 67 with F-058-T01's ten action
    // icons). Cap raised to 64 by the owner, 2026-12-15 in chat: "icons cap 64"; then to 128, 2026-12-17: "cap 128".
    expect(ICON_NAMES.length).toBeLessThanOrEqual(128);
    expect(Object.keys(ICONS).sort()).toEqual([...ICON_NAMES].sort());
  });

  it('draws every icon with path data only: no colour, no markup, no remote reference', () => {
    for (const name of ICON_NAMES) {
      const paths = iconPaths(name);
      expect(paths.length).toBeGreaterThan(0);
      for (const d of paths) expect(d).toMatch(/^[MmLlHhVvCcSsQqTtAaZz0-9 .,-]+$/);
    }
  });

  it('has the icons of a window that maximizes and comes back (F-095-T03)', () => {
    for (const name of ['maximize', 'restore']) expect(isIconName(name), name).toBe(true);
  });

  it('has the icon of a button that reads again (F-105)', () => {
    expect(isIconName('refresh')).toBe(true);
  });

  it('has the Workshop toolbar and view icons (F-006-T14)', () => {
    for (const name of [
      'collapse-all',
      'expand-all',
      'show-done',
      'hide-to-verify',
      'dependency-lines',
      'flow-lines',
      'chain',
      'area',
      'record',
      'graph',
      'tree',
      'kanban',
      'treemap',
      'list',
      'timeline',
    ]) {
      expect(isIconName(name)).toBe(true);
    }
  });

  it('has the clock, a waiting PR cell on the river (F-033-T36)', () => {
    expect(isIconName('clock')).toBe(true);
  });

  it('has the band tick icons: a filled dot and an empty circle (F-033-T24)', () => {
    expect(isIconName('dot')).toBe(true);
    expect(isIconName('circle')).toBe(true);
  });

  it('has an icon for each step category (F-006-T17, for 𖣂 NERV F-164-T22)', () => {
    for (const name of [
      'code',
      'docs',
      'research',
      'evaluation',
      'owner-check',
      'night-run',
      'purchase',
      'hardware',
    ]) {
      expect(isIconName(name)).toBe(true);
    }
  });

  it('has a runner icon for a queue mark (F-017-T16, for 𖣂 NERV F-185-T06)', () => {
    expect(isIconName('runner')).toBe(true);
  });

  it('recognises only known icon names', () => {
    expect(isIconName('check')).toBe(true);
    expect(isIconName('Check')).toBe(false);
    expect(isIconName('constructor')).toBe(false);
    expect(isIconName(undefined)).toBe(false);
  });
});
