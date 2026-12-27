import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-033-T67 (owner of NERV, 2026-12-26): "why expanding a batch pushes down others?" */
for (const [theme, width] of [...THEMES.map((t) => [t, 1440] as const), ['base', 390] as const])
  for (const mode of ['light', 'dark'])
    test(`opening a batch moves only what is below it in its queue, in ${theme}, ${mode}, at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openTheme(page, theme, 'river-queue-status');
      await page
        .locator(`section[data-bx-theme="${theme}"]`)
        .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-opens"]`);
      await river.scrollIntoViewIfNeeded();
      await expect(river.locator('[data-batch-id="quiet-o1-2"]')).toBeVisible();
      const read = async () => {
        await page.waitForTimeout(400);
        return river.evaluate((el) => {
          const origin = el.querySelector('.bx-rv')!.getBoundingClientRect().top;
          const cards: Record<string, { top: number; bottom: number; left: number }> = {};
          for (const c of el.querySelectorAll<HTMLElement>('[data-batch-id]')) {
            const r = c.querySelector('.bx-bb-frame')!.getBoundingClientRect();
            if (!r.height) continue;
            cards[c.dataset['batchId']!.replace('quiet-', '')] = {
              top: r.top - origin,
              bottom: r.bottom - origin,
              left: r.left,
            };
          }
          // Each start time stands at its row's cards.
          const off = [...el.querySelectorAll('.bx-rv-rail')].map((t) => {
            const card = t.closest('.bx-rv-cols')!.querySelector('[data-batch-id] .bx-bb-frame');
            return card
              ? Math.abs(t.getBoundingClientRect().top - card.getBoundingClientRect().top)
              : 0;
          });
          const over = Object.values(cards).flatMap((a, i, all) =>
            all
              .slice(i + 1)
              .filter((b) => Math.abs(a.left - b.left) < 5 && a.top < b.bottom && b.top < a.bottom),
          );
          const box = el.querySelector('.bx-rv')!.getBoundingClientRect();
          return {
            cards,
            off: Math.max(0, ...off),
            over: over.length,
            spill: Math.max(...Object.values(cards).map((c) => c.bottom)) - box.height,
            lines: el.querySelectorAll('.bx-wg-line').length,
          };
        });
      };
      // A waiting batch opens as "5 steps · 5 h", then its list.
      const flip = async (id: string, open = true) => {
        const card = river.locator(`[data-batch-id="quiet-${id}"]`);
        await card.locator('.bx-bb-stack-toggle').click();
        if (open) await card.locator('.bx-bb-stack summary').click();
      };
      const before = await read();
      await flip('o1-2');
      const open = await read();
      expect(open.over).toBe(0);
      expect(open.off).toBeLessThan(20);
      expect(open.lines).toBe(before.lines);
      if (width > 480) {
        for (const id of ['o2-2', 'o3-2', 'o2-3', 'o3-3'])
          expect(Math.abs(open.cards[id]!.top - before.cards[id]!.top), id).toBeLessThan(2);
        expect(open.cards['o1-3']!.top).toBeGreaterThan(open.cards['o1-2']!.bottom + 20);
        // The last of its queue, longer than all below it: nothing moves, and the river holds it.
        await flip('o3-4');
        const last = await read();
        expect(Math.abs(last.cards['o2-4']!.top - open.cards['o2-4']!.top)).toBeLessThan(2);
        expect(last.over).toBe(0);
        expect(last.spill).toBeLessThanOrEqual(0);
      }
      if (process.env['BRICKS_SHOTS'])
        await river.screenshot({
          path: `${process.env['BRICKS_SHOTS']}/${theme}-${mode}-${width}.png`,
        });
      const axe = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-opens"]`)
        .analyze();
      expect(axe.violations).toEqual([]);
      if (width > 480) await flip('o3-4', false);
      await flip('o1-2', false);
      const after = await read();
      for (const [id, c] of Object.entries(before.cards))
        expect(Math.abs(after.cards[id]!.top - c.top), id).toBeLessThan(2);
    });
