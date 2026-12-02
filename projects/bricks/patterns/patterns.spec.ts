import { PATTERNS } from './patterns';

describe('patterns', () => {
  // F-003-T05 landed the first three patterns; the empty list was the state before any demand.
  it('names the patterns that landed on demand (F-003-T05)', () => {
    expect(PATTERNS).toEqual(['bx-status-row', 'bx-approval-card', 'bx-empty-state']);
  });
});
