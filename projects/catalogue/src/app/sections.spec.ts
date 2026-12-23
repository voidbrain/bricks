import { pickSections } from './sections';

describe('pickSections (B-084-T02)', () => {
  it('picks the named theme alone', () => {
    expect(pickSections('?theme=eva')).toEqual({ themes: ['eva'], variant: false });
  });
  it('picks the variant preview alone', () => {
    expect(pickSections('?theme=variant')).toEqual({ themes: [], variant: true });
  });
  it('shows everything with no theme or an unknown one', () => {
    const all = { themes: ['base', 'plain', 'eva', 'simple', 'blueprint', 'hobo'], variant: true };
    expect(pickSections('')).toEqual(all);
    expect(pickSections('?theme=nope')).toEqual(all);
  });
});
