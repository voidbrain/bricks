import uiRoles from '../ui-roles.json';
import * as components from './public-api';

// The element selectors of every exported component (compiled metadata, not source text).
const exportedTags = new Set<string>();
for (const value of Object.values(components)) {
  const def = (value as { ɵcmp?: { selectors?: unknown[][] } }).ɵcmp;
  for (const selector of def?.selectors ?? []) {
    if (typeof selector[0] === 'string' && selector[0] !== '') exportedTags.add(selector[0]);
  }
}

describe('ui-roles.json', () => {
  it('is version 1 with at least one role', () => {
    expect(uiRoles.version).toBe(1);
    expect(uiRoles.roles.length).toBeGreaterThan(0);
  });

  it('names each role once', () => {
    const names = uiRoles.roles.map((entry) => entry.role);
    expect(new Set(names).size).toBe(names.length);
  });

  it('gives every role a match: a tag or an ARIA role', () => {
    for (const entry of uiRoles.roles) {
      expect(entry.match, entry.role).toMatch(/^([a-z][a-z-]*|\[role=[a-z]+\])$/);
    }
  });

  it('points every role at an exported component selector', () => {
    for (const entry of uiRoles.roles) {
      expect(exportedTags.has(entry.part), `${entry.role} → ${entry.part}`).toBe(true);
    }
  });
});
