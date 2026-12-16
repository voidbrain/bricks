import { reflectComponentType, type Type } from '@angular/core';
import * as components from '@voidbrain/bricks/components';
import * as patterns from '@voidbrain/bricks/patterns';
import * as surfaces from '@voidbrain/bricks/surfaces';
import map from './ui-roles.json';

// F-062-T01: the role map consumers' check:conventions reads (conventions.uiRoles) names only parts the package exports.
describe('ui-roles.json', () => {
  it('names an exported component selector as the part of every role', () => {
    const selectors = new Set(
      [components, patterns, surfaces]
        .flatMap((entry) => Object.values(entry))
        .filter((value): value is Type<unknown> => typeof value === 'function')
        .map((value) => reflectComponentType(value)?.selector),
    );
    expect(map.version).toBe(1);
    expect(map.roles.length).toBeGreaterThan(0);
    expect(map.roles.filter(({ part }) => !selectors.has(part))).toEqual([]);
  });
});
