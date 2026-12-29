import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

const PATTERNS = ['stripe', 'diag', 'dots', 'grid', 'band', 'solid'] as const;

/**
 * B-124-T01: with forced colours the edge's pattern is drawn in the system text colour, so the six patterns differ;
 * a paler mix of the area colour was lost there and all six looked alike.
 */
test('B-124-T01: with forced colours a step card edge keeps its six patterns apart, each drawn in the text colour', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openTheme(page, 'base', 'step-card-five-sizes');
  const card = page
    .locator('section[data-bx-theme="base"] bx-step-card:has(.bx-sc[data-size="row"])')
    .first();
  await expect(card).toBeAttached();
  const seen = await card.evaluate((host, patterns) => {
    const row = host.querySelector<HTMLElement>('.bx-sc[data-size="row"]')!;
    const text = getComputedStyle(row).color;
    return patterns.map((pattern) => {
      host.setAttribute('data-edge-pattern', pattern);
      const style = getComputedStyle(row, '::before');
      return { pattern, image: style.backgroundImage, text };
    });
  }, PATTERNS);
  const drawn = seen.filter((s) => s.pattern !== 'solid');
  for (const s of drawn) {
    expect.soft(s.image, s.pattern).not.toBe('none');
    expect.soft(s.image, `${s.pattern} in the text colour`).toContain(s.text);
  }
  expect(new Set(seen.map((s) => s.image)).size, 'six different looks').toBe(PATTERNS.length);
});
