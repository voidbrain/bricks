import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

// F-099-T01: the box shows each mark whole or not at all, never over its ID and title, and takes the host's fill.
test.describe('F-099-T01: the marks and the fill of a step card box', () => {
  for (const theme of THEMES)
    test(`in the ${theme} theme`, async ({ page }) => {
      await openTheme(page, theme, 'step-card-five-sizes');
      const section = page.locator(`section.theme[data-bx-theme="${theme}"]`);
      const boxes = section.locator('[data-testid="step-card-boxes"] bx-step-card');
      await expect(boxes).toHaveCount(6);
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const seen = await boxes.evaluateAll((all) =>
          all.map((card) => {
            // The button clips what does not fit.
            const box = card.querySelector('.bx-sc-box-btn')!.getBoundingClientRect();
            const pill = card.querySelector('.bx-sc-pill')!.getBoundingClientRect();
            const line = card.querySelector('.bx-sc-marks')!.getBoundingClientRect();
            const marks = [...card.querySelectorAll('.bx-sc-marks > *')].map((e) =>
              e.getBoundingClientRect(),
            );
            const part = { shown: 0, cut: 0, over: 0 };
            for (const m of marks) {
              const inside = (a: DOMRect) =>
                Math.min(m.bottom, a.bottom) - Math.max(m.top, a.top) > 1 &&
                Math.min(m.right, a.right) - Math.max(m.left, a.left) > 1;
              if (!inside(box) || !inside(line)) continue;
              part.shown++;
              if (m.right > box.right || m.bottom > box.bottom + 0.5 || m.top < box.top) part.cut++;
              if (m.bottom > line.bottom + 0.5 || m.top < line.top - 0.5) part.cut++;
              if (inside(pill)) part.over++;
            }
            return part;
          }),
        );
        expect(seen, `${width} px`).toEqual([
          { shown: 5, cut: 0, over: 0 }, // large
          { shown: 5, cut: 0, over: 0 }, // large, the host's fill
          { shown: 2, cut: 0, over: 0 }, // narrow
          { shown: 0, cut: 0, over: 0 }, // low
          { shown: 0, cut: 0, over: 0 }, // a sliver
          { shown: 5, cut: 0, over: 0 }, // alone, as tall as its content
        ]);
      }
      const fill = (n: number) =>
        boxes
          .nth(n)
          .locator('.bx-sc')
          .evaluate((e) => getComputedStyle(e).backgroundColor);
      const surface = await section.evaluate((e) => {
        const probe = e.appendChild(document.createElement('span'));
        probe.style.background = 'var(--bx-surface)';
        const colour = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return colour;
      });
      expect(await fill(1), "the host's fill").toBe(surface);
      expect(await fill(0), 'its own fill').not.toBe(surface);
      // The whole box is the button.
      const [box, button] = [
        await boxes.nth(0).boundingBox(),
        await boxes.nth(0).locator('button').boundingBox(),
      ];
      expect(button!.height).toBeGreaterThan(box!.height - 16);
      const axe = await new AxeBuilder({ page })
        .include('[data-testid="step-card-boxes"]')
        .analyze();
      expect(axe.violations).toEqual([]);
    });
});
