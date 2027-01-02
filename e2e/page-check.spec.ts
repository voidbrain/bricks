import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { allDrawn } from './open-theme';

// The check is a plain .mjs copied from the harness and has no types here.
type Driver = {
  open: (
    route: string,
    view: { width: number; height: number; theme: 'light' | 'dark' },
  ) => Promise<void>;
  evaluate: (expression: string) => Promise<unknown>;
  press: (key: string) => Promise<void>;
  picture: (path: string) => Promise<void>;
};
const CHECK = '../tools/page-check.mjs';

// F-103-T14: every page in every view (tools/page-check.mjs, docs/agents/angular-checks.md). The catalogue is one page
// with invented samples and no live service; it opens with the plain theme alone and writes page-pictures/.
test('every page passes the page check in every view', async ({ page }) => {
  test.setTimeout(900_000);
  const { pageCheck } = JSON.parse(readFileSync('.harness.json', 'utf8'));
  const { checkPages } = (await import(CHECK)) as {
    checkPages: (settings: unknown, driver: Driver) => Promise<{ text: string }>;
  };
  const report = await checkPages(pageCheck, {
    open: async (route, { width, height, theme }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(`${route}?theme=plain`);
      await allDrawn(page);
    },
    evaluate: (expression: string) => page.evaluate(expression),
    press: (key: string) => page.keyboard.press(key),
    picture: (path: string) => page.screenshot({ path, fullPage: true }).then(() => undefined),
  });
  expect(report.text).toBe('');
});
