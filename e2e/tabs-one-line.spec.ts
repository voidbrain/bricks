import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

test('F-095-T05: oneLine keeps the tabs on one line that scrolls to the selected one, its ring whole, at 320 px in every theme @one-theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const theme of THEMES) {
    await openTheme(page, theme, 'tabs,window-layout');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    const tabs = section.getByTestId('tabs-one-line');
    const list = tabs.getByRole('tablist');
    await list.scrollIntoViewIfNeeded();
    const tops = await tabs
      .getByRole('tab')
      .evaluateAll((all) => all.map((t) => Math.round(t.getBoundingClientRect().top)));
    expect(tops.length).toBeGreaterThan(5);
    expect(new Set(tops).size, theme).toBe(1);
    const pageAt = () => page.evaluate(() => [scrollX, scrollY]);
    const before = await pageAt();
    for (const key of ['End', 'Home']) {
      await tabs.getByRole('tab', { selected: true }).focus();
      await page.keyboard.press(key);
      const selected = tabs.getByRole('tab', { selected: true });
      await expect(selected).toBeFocused();
      // The tab and its focus ring lie inside the line.
      await expect
        .poll(
          () =>
            selected.evaluate((tab) => {
              const s = getComputedStyle(tab);
              const ring = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset);
              const t = tab.getBoundingClientRect();
              const l = tab.parentElement!.getBoundingClientRect();
              return (
                t.left - ring >= l.left - 0.5 &&
                t.right + ring <= l.right + 0.5 &&
                t.top - ring >= l.top - 0.5 &&
                t.bottom + ring <= l.bottom + 0.5
              );
            }),
          `${theme} ${key}`,
        )
        .toBe(true);
      expect(await pageAt(), theme).toEqual(before);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] [data-testid="tabs-one-line"]`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => v.id),
      theme,
    ).toEqual([]);
    // The windows' tabs are such a line; other tabs still wrap.
    const flow = (id: string) => section.getByTestId(id).getByRole('tablist').first();
    await expect(flow('window-layout-bar')).toHaveCSS('flex-wrap', 'nowrap');
    await expect(flow('tabs')).toHaveCSS('flex-wrap', 'wrap');
  }
});
