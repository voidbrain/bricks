import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

test.use({ deviceScaleFactor: 4 });

const TONES = ['ok', 'warn', 'danger', 'info', 'accent'];

/** Each tick's contrast with the pixels on both sides of it, as drawn, for every tone: `[what, tone, the lower one]`. */
async function contrasts(page: Page): Promise<[string, string, number][]> {
  const box = page.locator('#ticks');
  const at = await box.evaluate((el) => {
    const origin = el.getBoundingClientRect();
    const spots: { what: string; tone: string; points: [number, number][] }[] = [];
    const add = (host: Element, what: string, x: number, y: number, dx: number, dy: number) =>
      spots.push({
        what,
        tone: host.getAttribute('data-tone')!,
        points: [
          [x, y],
          [x + dx, y + dy],
          [x - dx, y - dy],
        ].map(([a, b]) => [(a! - origin.x) * 4, (b! - origin.y) * 4]),
      });
    for (const host of el.querySelectorAll('bx-ring-meter')) {
      const ring = host.querySelector('svg')!.getBoundingClientRect();
      const unit = ring.width / 36;
      const turn = /rotate\(([\d.]+)/.exec(
        host.querySelector('.bx-ring-meter-mark')!.getAttribute('transform')!,
      )![1]!;
      const a = (Number(turn) * Math.PI) / 180;
      const [x, y] = [18 + 15 * Math.sin(a), 18 - 15 * Math.cos(a)];
      const what = `ring ${host.getAttribute('data-size')}, ${host.getAttribute('aria-label')}`;
      // Just beside the tick, which is 2 units wide.
      const side = 1.7 * unit;
      add(host, what, ring.x + x * unit, ring.y + y * unit, side * Math.cos(a), side * Math.sin(a));
    }
    for (const host of el.querySelectorAll('bx-meter')) {
      const mark = host.querySelector('.bx-meter-mark')!.getBoundingClientRect();
      const [x, y] = [mark.x + mark.width / 2, mark.y + mark.height / 2];
      add(host, `bar, ${host.getAttribute('aria-label')}`, x, y, 1.5, 0);
    }
    return spots;
  });
  const png = (await box.screenshot({ animations: 'disabled' })).toString('base64');
  return page.evaluate(
    async ({ png, at }) => {
      const blob = await (await fetch(`data:image/png;base64,${png}`)).blob();
      const image = await createImageBitmap(blob);
      const canvas = new OffscreenCanvas(image.width, image.height);
      const g = canvas.getContext('2d')!;
      g.drawImage(image, 0, 0);
      const light = ([x, y]: [number, number]) => {
        const [r, gr, b] = [...g.getImageData(Math.floor(x), Math.floor(y), 1, 1).data].map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * gr! + 0.0722 * b!;
      };
      return at.map(({ what, tone, points }) => {
        const [tick, ...beside] = points.map(light);
        const ratio = (l: number) => (Math.max(l, tick!) + 0.05) / (Math.min(l, tick!) + 0.05);
        const low = Math.min(...beside.map(ratio));
        return [what, tone, Math.round(low * 100) / 100] as [string, string, number];
      });
    },
    { png, at },
  );
}

test('B-098-T01: the threshold tick of a ring and of a bar reads at 3:1 on the filled part and on the track, in every tone, theme and mode; axe clean', async ({
  page,
}) => {
  await openTheme(page, 'base', 'meter,ring-meter');
  const rings = page.locator('section[data-bx-theme="base"] [data-testid="ring-meters"]');
  await expect(rings.locator('.bx-ring-meter-mark')).toHaveCount(2);
  await expect(page.locator('[data-testid="meters"] .bx-meter-mark')).toHaveCount(3);
  // Every meter with a tick, in every tone, on one plain surface.
  await page.evaluate((tones) => {
    const box = document.createElement('div');
    box.id = 'ticks';
    box.style.cssText =
      'position: fixed; inset: 0 auto auto 0; z-index: 9999; display: flex; flex-wrap: wrap; gap: 12px; inline-size: 600px; padding: 12px; background: var(--bx-surface)';
    const all = document.querySelectorAll(
      'section[data-bx-theme="base"] :is(bx-ring-meter:has(.bx-ring-meter-mark), bx-meter:has(.bx-meter-mark))',
    );
    for (const meter of all)
      for (const tone of tones)
        for (const size of meter.matches('[data-size="inner"]')
          ? ['inner']
          : meter.closest('bx-ring-stack')
            ? []
            : meter.matches('bx-ring-meter')
              ? ['md', 'sm']
              : ['']) {
          const copy = meter.cloneNode(true) as HTMLElement;
          copy.setAttribute('data-tone', tone);
          if (size) copy.setAttribute('data-size', size);
          else copy.style.inlineSize = '100px';
          // Beside the others here, not inside a ring.
          if (size === 'inner') copy.style.cssText = 'position: relative; inset: auto; margin: 0';
          box.append(copy);
        }
    document.body.append(box);
  }, TONES);
  for (const theme of THEMES)
    for (const mode of ['light', 'dark']) {
      await page.locator('#ticks').evaluate(
        (el, [theme, mode]) => {
          el.setAttribute('data-bx-theme', theme!);
          el.setAttribute('data-bx-mode', mode!);
        },
        [theme, mode],
      );
      const seen = await contrasts(page);
      expect(seen).toHaveLength(40);
      expect
        .soft(
          seen.filter(([, , c]) => c < 3),
          `${theme} ${mode}`,
        )
        .toEqual([]);
      const results = await new AxeBuilder({ page }).include('#ticks').analyze();
      expect
        .soft(
          results.violations.map((v) => v.id),
          `${theme} ${mode}`,
        )
        .toEqual([]);
    }
});

test('B-098-T01: a host on another background names it in --bx-meter-gap, so the gap never shows as a frame', async ({
  page,
}) => {
  await openTheme(page, 'base', 'meter,ring-meter');
  const theme = page.locator('section[data-bx-theme="base"]');
  const gaps = () =>
    theme.evaluate((el) => [
      getComputedStyle(el.querySelector('.bx-ring-meter-gap')!).stroke,
      getComputedStyle(el.querySelector('.bx-meter-mark')!).boxShadow.replace(/ 0px.*$/, ''),
    ]);
  await expect(theme.locator('.bx-ring-meter-gap').first()).toBeAttached();
  await expect(theme.locator('.bx-meter-mark').first()).toBeAttached();
  const surface = await theme.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await gaps()).toEqual([surface, surface]);
  await theme.evaluate((el) => el.style.setProperty('--bx-meter-gap', 'rgb(1, 2, 3)'));
  expect(await gaps()).toEqual(['rgb(1, 2, 3)', 'rgb(1, 2, 3)']);
});
