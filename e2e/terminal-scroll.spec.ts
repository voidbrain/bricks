import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

// F-037-T03: a long output has a scroll bar all the time, and a page's marks to go to.
const long = async (page: Page, theme: string) => {
  await openTheme(page, theme, 'terminal');
  const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="terminal-long"]`);
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.locator('.xterm-rows')).toContainText('last line');
  // Nothing points at it, nothing in it has the focus.
  await page.mouse.move(0, 0);
  return demo;
};
const bar = (box: Locator) => box.locator('.xterm-scrollable-element > .scrollbar.vertical');
const top = (box: Locator) =>
  box
    .locator('.xterm-rows > div')
    .first()
    .evaluate((el) => el.textContent?.trim() ?? '');

for (const width of [1280, 390])
  test(`a long output shows its scroll bar in every theme, beside the text, at ${width} px (F-037-T03)`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width, height: 844 });
    for (const theme of THEMES) {
      const demo = await long(page, theme);
      await expect(bar(demo), theme).toHaveCSS('opacity', '1');
      const seen = await demo.locator('bx-terminal').evaluate((el) => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--bx-scrollbar-thumb)';
        el.append(probe);
        const want = getComputedStyle(probe).color;
        probe.remove();
        const slider = el.querySelector('.scrollbar.vertical > .slider')!;
        const box = el.getBoundingClientRect();
        const thumb = slider.getBoundingClientRect();
        return {
          want,
          got: getComputedStyle(slider).backgroundColor,
          inside: thumb.right <= box.right && thumb.bottom <= box.bottom && thumb.height >= 20,
          beside: el.querySelector('.xterm-screen')!.getBoundingClientRect().right <= thumb.left,
          page: document.documentElement.scrollWidth <= innerWidth,
        };
      });
      expect(seen, theme).toEqual({
        want: seen.want,
        got: seen.want,
        inside: true,
        beside: true,
        page: true,
      });
      // The short one beside it has nothing to scroll.
      const short = page.locator(`section[data-bx-theme="${theme}"] [data-testid="terminal"]`);
      await expect(bar(short), theme).toHaveCSS('opacity', '0');
      const { violations } = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="terminal-long"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

test('dragging the bar goes through the whole output, and Shift+Page Up does without a mouse (F-037-T03)', async ({
  page,
}) => {
  const demo = await long(page, 'plain');
  const thumb = (await bar(demo).locator('.slider').boundingBox())!;
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
  await page.mouse.down();
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y - 600, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => top(demo)).toBe('relay@base:~$ first question');

  await demo.locator('textarea').focus();
  await page.keyboard.press('Shift+PageDown');
  await expect.poll(() => top(demo)).not.toBe('relay@base:~$ first question');
  await page.keyboard.press('Shift+PageUp');
  await expect.poll(() => top(demo)).toBe('relay@base:~$ first question');
});

test('a page goes from mark to mark, hears which line it is, and is told at the ends (F-037-T03)', async ({
  page,
}) => {
  const demo = await long(page, 'plain');
  const said = demo.locator('bx-terminal [role="status"]');
  const answer = demo.getByTestId('terminal-mark-answer');
  const previous = demo.getByRole('button', { name: 'Previous mark' });
  const next = demo.getByRole('button', { name: 'Next mark' });
  await previous.focus();
  for (const word of ['third', 'second', 'first']) {
    await page.keyboard.press('Enter');
    await expect.poll(() => top(demo)).toBe(`relay@base:~$ ${word} question`);
    await expect(said).toHaveText(`relay@base:~$ ${word} question`);
    await expect(answer).toHaveText('');
  }
  await page.keyboard.press('Enter');
  await expect(answer).toHaveText('No mark before this');
  expect(await top(demo)).toBe('relay@base:~$ first question');
  await expect(previous).toBeFocused();

  await next.click();
  await expect.poll(() => top(demo)).toBe('relay@base:~$ second question');
  await next.click();
  await expect.poll(() => top(demo)).toBe('relay@base:~$ third question');
  // The present line's own mark: the last screen, where it stands.
  await demo.getByRole('button', { name: 'Mark this line' }).click();
  await next.click();
  await expect(demo.locator('.xterm-rows')).toContainText('last line');
  await expect(answer).toHaveText('');
  await next.click();
  await expect(answer).toHaveText('No mark after this');
});

test('the bar stays in forced colours (F-037-T03)', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const demo = await long(page, 'plain');
  await expect(bar(demo)).toHaveCSS('opacity', '1');
  const [thumb, ground] = await demo
    .locator('bx-terminal')
    .evaluate((el) =>
      ['.scrollbar.vertical > .slider', '.xterm-scrollable-element'].map(
        (part) => getComputedStyle(el.querySelector(part)!).backgroundColor,
      ),
    );
  expect(thumb).not.toBe(ground);
});
