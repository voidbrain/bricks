import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

test('a block bx-button and its inner button take the container width, a plain one its text; axe in every theme (F-009-T03)', async ({
  page,
}) => {
  const width = (el: Element) => el.getBoundingClientRect().width;
  for (const theme of THEMES) {
    await openTheme(page, theme, 'button');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    const sample = section.getByTestId('block-buttons');
    const container = await sample.evaluate(width);
    const buttons = sample.getByRole('button');
    await expect(buttons).toHaveCount(2);
    for (const button of await buttons.all())
      expect(await button.evaluate(width), theme).toBeCloseTo(container, 0);
    const plain = section.getByRole('button', { name: 'secondary', exact: true }).first();
    expect(await plain.evaluate(width), theme).toBeLessThan(container / 2);
    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] [data-testid="block-buttons"]`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(
      results.violations.map((v) => v.id),
      theme,
    ).toEqual([]);
  }
});

test('one display: none class or hidden leaves a block bx-button shown; !important or a hidden wrapper hides it, as the style guide says (F-009-T06)', async ({
  page,
}) => {
  await page.goto(`/?theme=${THEMES[0]}`);
  await page.addStyleTag({
    content: '.t06-gone { display: none; } .t06-gone-important { display: none !important; }',
  });
  const sample = page.locator(`section[data-bx-theme="${THEMES[0]}"]`).getByTestId('block-buttons');
  const host = sample.locator('bx-button').first();
  await expect(host).toBeVisible();

  await host.evaluate((el) => el.classList.add('t06-gone'));
  await expect(host).toHaveCSS('display', 'block');
  await host.evaluate((el) => el.classList.replace('t06-gone', 't06-gone-important'));
  await expect(host).toBeHidden();
  await host.evaluate((el) => el.classList.remove('t06-gone-important'));

  await host.evaluate((el) => el.toggleAttribute('hidden', true));
  await expect(host).toHaveCSS('display', 'block');
  await host.evaluate((el) => el.toggleAttribute('hidden', false));

  await sample.evaluate((el) => el.classList.add('t06-gone'));
  await expect(host).toBeHidden();
});
