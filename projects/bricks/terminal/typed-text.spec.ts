import { describe, expect, it } from 'vitest';
import { typedChange } from './typed-text';

describe('typedChange (B-144)', () => {
  it('types only what is new, and takes back only what changed', () => {
    expect(typedChange('', 'a')).toBe('a');
    expect(typedChange('go bac', 'go back')).toBe('k');
    expect(typedChange('go back', 'go bac')).toBe('\x7f');
    expect(typedChange('teh ', 'the ')).toBe('\x7f\x7f\x7fhe ');
    expect(typedChange('same', 'same')).toBe('');
  });

  it('counts an emoji as one letter, and leaves what stands after the caret', () => {
    expect(typedChange('ok 👍', 'ok ')).toBe('\x7f');
    expect(typedChange('one three', 'one two three', 8)).toBe('two ');
    expect(typedChange('aa', 'aaa', 1)).toBe('a');
  });
});
