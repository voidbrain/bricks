import { PATTERNS } from './patterns';

describe('patterns', () => {
  // F-003-T05 landed the first three patterns; F-003-T06 adds the data table and filter bar on demand.
  it('names the patterns that landed on demand (F-003-T05, F-003-T06)', () => {
    expect(PATTERNS).toEqual([
      'bx-status-row',
      'bx-approval-card',
      'bx-empty-state',
      'bx-data-table',
      'bx-filter-bar',
    ]);
  });
});
