import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test('B-116: where an action row wraps, its note and time go together, at the row’s end', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'base', 'timeline');
  const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-actions"]');
  await demo.scrollIntoViewIfNeeded();
  const rows = await demo.locator('.bx-tl-row:has(.bx-tl-result)').evaluateAll((all) =>
    all.map((row) => {
      const box = (sel: string) => row.querySelector(sel)!.getBoundingClientRect();
      const note = box('.bx-tl-result');
      const time = box('.bx-tl-time');
      return {
        text: (row as HTMLElement).innerText,
        wraps: note.top > box('.bx-tl-title').bottom - 1 || time.top > note.bottom - 1,
        together: Math.abs(note.top + note.height / 2 - (time.top + time.height / 2)) < 2,
        atEnd: Math.abs(row.getBoundingClientRect().right - time.right) < 1,
      };
    }),
  );
  expect(rows.some((r) => r.wraps)).toBe(true);
  expect(rows.filter((r) => !r.together || !r.atEnd)).toEqual([]);
});

test('B-116: a long note with no spaces keeps its beginning, inside the row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'base', 'timeline');
  const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-actions"]');
  await demo.scrollIntoViewIfNeeded();
  const seen = await demo
    .locator('.bx-tl-row:has(.bx-tl-result)')
    .first()
    .evaluate((row) => {
      const note = row.querySelector('.bx-tl-result')!;
      note.textContent = 'a_long_name_'.repeat(8);
      const [outer, inner, title] = [row, note, row.querySelector('.bx-tl-title')!].map((e) =>
        e.getBoundingClientRect(),
      );
      return {
        inside: inner!.left >= outer!.left && inner!.right <= outer!.right + 1,
        belowTitle: inner!.top >= title!.bottom - 1,
      };
    });
  expect(seen).toEqual({ inside: true, belowTitle: true });
});
