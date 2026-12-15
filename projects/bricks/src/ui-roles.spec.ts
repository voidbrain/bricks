import { reflectComponentType, type Type } from '@angular/core';
import { describe, expect, it } from 'vitest';
import * as components from '@voidbrain/bricks/components';
import * as patterns from '@voidbrain/bricks/patterns';
import * as surfaces from '@voidbrain/bricks/surfaces';
import uiRoles from '../ui-roles.json';

/** Every selector bricks exports, from its components, patterns and surfaces. */
function exportedSelectors(): Set<string> {
  const selectors = new Set<string>();
  for (const value of [
    ...Object.values(components),
    ...Object.values(patterns),
    ...Object.values(surfaces),
  ]) {
    if (typeof value !== 'function') continue;
    const mirror = reflectComponentType(value as Type<unknown>);
    if (mirror) selectors.add(mirror.selector);
  }
  return selectors;
}

describe('ui-roles.json (F-062-T01)', () => {
  it('is version 1 with one entry per role, each a tag or an ARIA role selector', () => {
    expect(uiRoles.version).toBe(1);
    const roles = uiRoles.roles.map((r) => r.role);
    expect(new Set(roles).size).toBe(roles.length);
    for (const r of uiRoles.roles) expect(r.match, r.role).toMatch(/^([a-z]+|\[role=[a-z]+\])$/);
    expect(roles).toEqual(expect.arrayContaining(['tablist', 'switch', 'dialog', 'disclosure']));
  });

  it('names as each part a selector bricks exports', () => {
    const selectors = exportedSelectors();
    for (const r of uiRoles.roles) expect(selectors.has(r.part), `${r.role}: ${r.part}`).toBe(true);
  });
});
