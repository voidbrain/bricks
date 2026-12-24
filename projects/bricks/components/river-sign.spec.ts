import { signPlace } from './river-sign';

// F-033-T63: the lines point up, from the later card to the one before.
describe('signPlace', () => {
  const line = 'M 100 200 L 100 100';

  it('stands just below the card before', () => {
    expect(signPlace(line, [])).toEqual([100, 112]);
  });

  it('goes on past a line that crosses there, and past words', () => {
    const [, y] = signPlace(line, ['M 0 115 L 200 115'])!;
    expect(y).toBeGreaterThanOrEqual(126);
    const box = { left: 90, right: 200, top: 105, bottom: 140 };
    expect(signPlace(line, ['M 0 115 L 200 115'], [box])![1]).toBeGreaterThanOrEqual(151);
  });

  it('keeps clear of a line beside it, or takes the place with the most room', () => {
    expect(signPlace(line, ['M 106 200 L 106 130'])).toEqual([100, 112]);
    // Two lines all along: the lower end of one gives it more room.
    const at = signPlace(line, ['M 104 160 L 104 90'])!;
    expect(at[1]).toBeGreaterThanOrEqual(170);
  });

  it('stands in the middle of a line too short for it', () => {
    expect(signPlace('M 100 112 L 100 100', [])).toEqual([100, 106]);
  });
});
