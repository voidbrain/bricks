import { pickSamples, pickSections } from './sections';

describe('pickSections (B-084-T02)', () => {
  it('picks the named theme alone', () => {
    expect(pickSections('?theme=eva')).toEqual({ themes: ['eva'], variant: false });
  });
  it('picks the variant preview alone', () => {
    expect(pickSections('?theme=variant')).toEqual({ themes: [], variant: true });
  });
  it('shows everything with no theme or an unknown one', () => {
    const all = {
      themes: ['base', 'plain', 'eva', 'simple', 'blueprint', 'hobo', 'grover'],
      variant: true,
    };
    expect(pickSections('')).toEqual(all);
    expect(pickSections('?theme=nope')).toEqual(all);
  });
});

describe('pickSamples (B-084-T29)', () => {
  it('draws the named sample sections alone', () => {
    const drawn = pickSamples('?theme=base&only=menu,tabs');
    expect(['menu', 'tabs', 'tabs-on-a-title-line', 'river'].filter(drawn)).toEqual([
      'menu',
      'tabs',
    ]);
  });
  it('draws every section without a name', () => {
    expect(['menu', 'river'].filter(pickSamples('?theme=base'))).toEqual(['menu', 'river']);
  });
});
