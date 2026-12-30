import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openTheme } from './open-theme';

// F-037-T04: an address in the output opens with Cmd (Ctrl elsewhere) and a press, also where the program has the mouse.
const open = async (page: Page) => {
  await openTheme(page, 'plain', 'terminal');
  const demo = page.locator('section[data-bx-theme="plain"] [data-testid="terminal-links"]');
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.locator('.xterm-rows')).toContainText('the notes');
  /** The middle of the cell `col` of a row. */
  const cell = async (row: number, col: number) => {
    const at = await demo.locator('bx-terminal').evaluate(
      (el, [row, col]) => {
        const box = el.querySelector('.xterm-screen')!.getBoundingClientRect();
        const rows = el.querySelectorAll('.xterm-rows > div');
        const line = rows[row!]!.getBoundingClientRect();
        const letter = document.createRange();
        const text = rows[row!]!.querySelector('span')!.firstChild!;
        letter.setStart(text, 0);
        letter.setEnd(text, 1);
        return {
          x: box.left + (col! + 0.5) * letter.getBoundingClientRect().width,
          y: line.top + line.height / 2,
        };
      },
      [row, col],
    );
    await page.mouse.move(at.x, at.y);
    return at;
  };
  return { demo, cell, answer: demo.getByTestId('terminal-link') };
};
const mac = process.platform === 'darwin';

test('an address opens with the key and a press, and the program hears nothing of it (F-037-T04)', async ({
  page,
}) => {
  const { demo, cell, answer } = await open(page);
  const terminal = demo.locator('bx-terminal');
  const press = async (row: number, col: number) => {
    await page.mouse.move(0, 0);
    await cell(row, col);
    await page.keyboard.down(mac ? 'Meta' : 'Control');
    await page.mouse.down();
    await page.mouse.up();
    await page.keyboard.up(mac ? 'Meta' : 'Control');
  };
  const sent = demo.getByTestId('terminal-link-sent');

  await cell(0, 20);
  await expect(terminal).toHaveAttribute(
    'title',
    '/srv/relay/docs/plan.md:12\nCmd or Ctrl and a press opens it',
  );
  await cell(0, 4);
  await expect(terminal).not.toHaveAttribute('title');
  await press(2, 12);
  await expect(answer).toHaveText('web: https://example.org/relay/pull/3');
  await press(3, 5);
  await expect(answer).toHaveText('web: https://example.org/relay/notes');
  await press(0, 20);
  await expect(answer).toHaveText('file: /srv/relay/docs/plan.md line 12');
  await expect(sent).toHaveText('');
});

test('a press without the key is the program’s (F-037-T04)', async ({ page }) => {
  const { demo, cell, answer } = await open(page);
  await cell(0, 20);
  await page.mouse.down();
  await page.mouse.up();
  await expect(demo.getByTestId('terminal-link-sent')).toHaveText('The program got a key');
  await expect(answer).toHaveText('');
});

test('the page lists the links on the screen for the keyboard (F-037-T04)', async ({ page }) => {
  const { demo, answer } = await open(page);
  await demo.getByRole('button', { name: 'List the links' }).focus();
  await page.keyboard.press('Enter');
  await expect(demo.getByRole('button')).toHaveText([
    'List the links',
    '/srv/relay/docs/plan.md:12',
    'https://example.org/relay/pull/3',
    'https://example.org/relay/notes',
  ]);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(answer).toHaveText('file: /srv/relay/docs/plan.md line 12');
  const { violations } = await new AxeBuilder({ page })
    .include('section[data-bx-theme="plain"] [data-testid="terminal-links"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
