import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test('B-077-T01: a step card row keeps its state word and meta inside the card, the cut words in a tooltip, at 390 and 1440 px', async ({
  page,
}) => {
  await openTheme(page, 'base', 'step-card-five-sizes');
  const cards = page.locator(
    'section[data-bx-theme="base"] [data-testid="step-card-long"] bx-step-card',
  );
  await expect(cards).toHaveCount(9);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const seen = await cards.evaluateAll((all) =>
      all.map((card) => {
        const box = card.querySelector('.bx-sc')!.getBoundingClientRect();
        const state = card.querySelector<HTMLElement>('.bx-sc-row-state')!;
        const meta = card.querySelector<HTMLElement>('.bx-sc-meta-text')!;
        const texts = [state, meta];
        const cut = texts.filter((t) => t.scrollWidth > t.clientWidth && t.clientWidth > 0);
        return {
          width: Math.round(box.width),
          past: texts.filter((t) => t.getBoundingClientRect().right > box.right + 1).length,
          onTop: (() => {
            const [a, b] = [state.getBoundingClientRect(), meta.getBoundingClientRect()];
            return a.bottom > b.top + 1 && b.bottom > a.top + 1 && a.right > b.left + 1;
          })(),
          cutWithoutTitle: cut.filter((t) => t.title !== t.textContent!.trim()).length,
          cut: cut.map((t) => t.className),
        };
      }),
    );
    for (const [n, card] of seen.entries()) {
      const about = `card ${n} at ${width} px: ${JSON.stringify(card)}`;
      expect.soft(card.past, about).toBe(0);
      expect.soft(card.onTop, about).toBe(false);
      expect.soft(card.cutWithoutTitle, about).toBe(0);
      // The hours and the finish stay readable beside a long state word.
      if (n < 6) expect.soft(card.cut, about).not.toContain('bx-sc-meta-text');
      // By default the second line stays one line: the long state word is cut.
      if (n === 0 || n === 3) expect.soft(card.cut, about).toEqual(['bx-sc-row-state']);
      // Asked to wrap, nothing is cut.
      if (n % 3 === 1) expect.soft(card.cut, about).toEqual([]);
    }
  }
});

test('B-077-T01: a state word is cut only when it and its meta do not both fit, on the sample and on the river, also in a wider font', async ({
  page,
}) => {
  // Every river of the page: no sample alone.
  await openTheme(page, 'base');
  const theme = page.locator('section[data-bx-theme="base"]');
  await expect(theme.locator('[data-testid="step-card-fits"] bx-step-card')).toHaveCount(4);
  const river = theme.locator('bx-river .bx-sc-two', { hasText: 'waits on you' });
  await expect(river.first()).toBeAttached();
  const read = () =>
    theme.evaluate((el) =>
      [...el.querySelectorAll('.bx-sc-two:not([data-wrap-meta]) .bx-sc-line:last-child')]
        .map((line) => {
          const words = [...line.querySelectorAll('.bx-sc-row-state, .bx-sc-meta-text')];
          const gap = parseFloat(getComputedStyle(line).columnGap) * (words.length - 1);
          const used = words.reduce((sum, w) => sum + w.getBoundingClientRect().width, gap);
          return {
            text: line.textContent!.trim(),
            fits: !!line.closest('[data-testid="step-card-fits"]'),
            cut: words.some((w) => w.scrollWidth > w.clientWidth + 1),
            free: Math.round(line.clientWidth - used),
          };
        })
        .filter((line) => line.cut),
    );
  for (const width of [1440, 1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const spacing of ['normal', '0.5px']) {
      // Linux draws the same words wider.
      await theme.evaluate((el, s) => {
        for (const line of el.querySelectorAll<HTMLElement>('.bx-sc-two .bx-sc-line'))
          line.style.letterSpacing = s;
      }, spacing);
      const cut = await read();
      const about = `${width} px, letter spacing ${spacing}`;
      expect
        .soft(
          cut.filter((line) => line.free > 1),
          about,
        )
        .toEqual([]);
      if (spacing === 'normal')
        expect
          .soft(
            cut.filter((line) => line.fits),
            about,
          )
          .toEqual([]);
    }
  }
});
