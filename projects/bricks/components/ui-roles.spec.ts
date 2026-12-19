import * as components from '@voidbrain/bricks/components';
import map from '../ui-roles.json';

/** Every selector of every component the entry point exports (Angular keeps them on the compiled definition). */
const exported = new Set(
  Object.values(components).flatMap((member) => {
    const def = (member as { ɵcmp?: { selectors?: unknown[][] } }).ɵcmp;
    return (def?.selectors ?? []).flat().filter((s): s is string => typeof s === 'string');
  }),
);

describe('ui-roles.json', () => {
  it('is version 1 and lists each role once', () => {
    expect(map.version).toBe(1);
    const roles = map.roles.map((r) => r.role);
    expect(new Set(roles).size).toBe(roles.length);
  });

  it('gives every role a part the components entry point exports', () => {
    for (const { role, part } of map.roles) {
      expect(exported.has(part), `${role}: ${part} is not an exported selector`).toBe(true);
    }
  });

  it('matches by a tag or an ARIA role, as check:conventions reads it', () => {
    for (const { role, match } of map.roles) {
      expect(match.length, role).toBeGreaterThan(0);
      for (const m of match) expect(m, role).toMatch(/^([a-z][a-z0-9-]*|\[role=[a-z]+\])$/);
    }
  });
});
