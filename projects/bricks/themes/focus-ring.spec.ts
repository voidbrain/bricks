import {
  BxBatchBand,
  BxToolbar,
  BxToolbarGroup,
  BxToolbarOverflow,
} from '@voidbrain/bricks/components';
import { SEMANTIC_TOKENS } from '@voidbrain/bricks/tokens';

// B-078-T01: a focus ring in a component names the theme's --bx-focus, never a token no theme defines.
const styles = (component: unknown): string =>
  ((component as { ɵcmp: { styles?: string[] } }).ɵcmp.styles ?? []).join('\n');

describe('focus rings use the theme --bx-focus (B-078-T01)', () => {
  it('--bx-focus is a semantic token, so every theme defines it; --bx-focus-ring is not', () => {
    expect(SEMANTIC_TOKENS).toContain('--bx-focus');
    expect(SEMANTIC_TOKENS).not.toContain('--bx-focus-ring');
  });

  it.each([
    ['the batch band', [BxBatchBand]],
    ['the toolbar', [BxToolbar, BxToolbarGroup, BxToolbarOverflow]],
  ])('every ring in %s computes to the theme --bx-focus', (_name, components) => {
    const outlines = components.flatMap(
      (c) => styles(c).match(/outline:[^;]*var\(--bx-focus[^;]*;/g) ?? [],
    );
    expect(outlines.length).toBeGreaterThan(0);
    for (const outline of outlines) expect(outline).toMatch(/solid var\(--bx-focus\);/);
  });
});
