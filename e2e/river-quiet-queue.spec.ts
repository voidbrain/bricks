import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-033-T63 (owner of NERV, 2026-12-24): a quiet queue is "grey with a pause sign". */
const contrast = (a: readonly number[], b: readonly number[]) => {
  const light = (c: readonly number[]) => {
    const [r, g, bl] = c.map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [light(a), light(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

for (const [theme, width] of [...THEMES.map((t) => [t, 1440] as const), ['base', 390] as const])
  for (const mode of ['light', 'dark'])
    test(`a quiet queue is muted, readable and says so without colour in ${theme}, ${mode}, at ${width} px; no line cuts its sign`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openTheme(page, theme, 'river-queue-status');
      await page
        .locator(`section[data-bx-theme="${theme}"]`)
        .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-quiet"]`);
      await river.scrollIntoViewIfNeeded();
      if (width === 390) await river.getByRole('tab', { name: 'Q-03' }).click();
      await expect(river.locator('.bx-rv-sign').first()).toBeAttached();
      await page.waitForTimeout(300);
      const seen = await river.evaluate((el) => {
        const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const of = (e: Element, p: string) => getComputedStyle(e).getPropertyValue(p);
        const muted = document.createElement('i');
        muted.style.color = 'var(--bx-text-muted)';
        el.append(muted);
        const grey = of(muted, 'color');
        muted.remove();
        const label = el.querySelector('bx-batch-band[data-quiet] .bx-bb-label')!;
        const signs = [...el.querySelectorAll('.bx-rv-sign')].map((g) => {
          const r = g.querySelector('circle')!.getBoundingClientRect();
          const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
          // The nearest any other line comes to the middle of the sign.
          let near = Infinity;
          for (const p of el.querySelectorAll<SVGPathElement>('.bx-wg-edge, .bx-rv-return-line')) {
            const line = p.closest('[data-line]')?.getAttribute('data-line');
            if (line === g.getAttribute('data-sign')) continue;
            const m = p.getScreenCTM()!;
            for (let s = 0; s <= p.getTotalLength(); s += 1) {
              const q = p.getPointAtLength(s).matrixTransform(m);
              near = Math.min(near, Math.hypot(q.x - x, q.y - y));
            }
          }
          return { near, radius: r.width / 2, name: g.getAttribute('aria-label') };
        });
        return {
          grey: rgb(grey),
          text: rgb(of(label, 'color')),
          card: rgb(of(label.closest('.bx-bb-frame')!, 'background-color')),
          opacity: of(label.closest('bx-batch-band')!, 'opacity'),
          signs,
          held: [...el.querySelectorAll('.bx-wg-line[data-held] .bx-wg-edge')].map((e) => ({
            colour: rgb(of(e, 'stroke')),
            width: parseFloat(of(e, 'stroke-width')),
            arrow: e.hasAttribute('marker-end'),
          })),
          running: [...el.querySelectorAll('bx-batch-band[data-status="running"]')].map((b) =>
            b.hasAttribute('data-quiet'),
          ),
        };
      });
      expect(seen.text).toEqual(seen.grey);
      expect(seen.opacity).toBe('1');
      expect(contrast(seen.text, seen.card)).toBeGreaterThanOrEqual(4.5);
      expect(seen.held.length).toBe(seen.signs.length);
      for (const line of seen.held) {
        expect(line.colour).toEqual(seen.grey);
        expect(line.width).toBeLessThanOrEqual(1.5);
        expect(line.arrow).toBe(false);
      }
      for (const sign of seen.signs) {
        expect(sign.name).toMatch(/^(Paused|Stopped|Over max 4)$/);
        expect(sign.near, 'no line through the sign').toBeGreaterThan(sign.radius);
      }
      expect(seen.running).not.toContain(true);
      // The line of work elsewhere that waits on this queue keeps the queue's colour and its arrow.
      if (width === 1440) {
        const other = river.locator('[data-line="quiet-q3-1->quiet-q1-2"]');
        await expect(other).toHaveCount(1);
        await expect(other).not.toHaveAttribute('data-held', '');
        await expect(other.locator('.bx-wg-edge')).toHaveAttribute('marker-end', /^url/);
      }
      const axe = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-quiet"]`)
        .analyze();
      expect(axe.violations).toEqual([]);
    });

test('F-033-T64: a long word in the head is shortened and stays inside it; on a phone it stands under the tabs', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTheme(page, 'base', 'river-queue-status');
  const river = page.locator('section[data-bx-theme="base"] [data-testid="river-quiet"]');
  await river.scrollIntoViewIfNeeded();
  await expect(river).not.toContainText('starts 21:00');
  const inside = (head: string) =>
    river.locator(head).evaluate((el) => {
      const badge = el.querySelector('.bx-rv-head-quiet')!;
      const word = badge.querySelector('.bx-badge')!;
      word.textContent = 'Stopped until somebody looks at the runner and says that it may go on';
      const [h, b] = [el.getBoundingClientRect(), badge.getBoundingClientRect()];
      const meta = el.querySelector('.bx-rv-head-meta')?.getBoundingClientRect();
      return {
        cut: word.scrollWidth > word.clientWidth,
        over: Math.round(b.right - (meta ? meta.left : h.right)),
        end: Math.round((meta ?? b).right - h.right),
        wide: b.width > 40,
      };
    });
  const head = await inside('.bx-rv-head[data-queue="Q-03"]');
  expect(head.cut).toBe(true);
  expect(head.wide).toBe(true);
  expect(head.over).toBeLessThanOrEqual(0);
  expect(head.end).toBeLessThanOrEqual(0);

  await page.setViewportSize({ width: 390, height: 900 });
  await river.getByRole('tab', { name: 'Q-04' }).click();
  await expect(river.locator('.bx-rv-head-phone .bx-rv-head-quiet')).toHaveText('Over max 4');
  const phone = await inside('.bx-rv-head-phone');
  expect(phone.cut).toBe(true);
  expect(phone.end).toBeLessThanOrEqual(0);
  await river.getByRole('tab', { name: 'Q-01' }).click();
  await expect(river.locator('.bx-rv-head-quiet')).toHaveCount(0);
});
