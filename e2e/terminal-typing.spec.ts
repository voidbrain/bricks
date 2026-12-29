import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

// B-144: what is typed goes out once, by the emulator's own keys, the system's text input and a composition.
test('a terminal sends each typed letter once, whoever handles the key', async ({ page }) => {
  await openTheme(page, 'plain', 'terminal');
  const term = page.locator('section[data-bx-theme="plain"] [data-testid="terminal"] bx-terminal');
  await expect(term.locator('.xterm-rows')).toContainText('42 passed');
  await term.locator('textarea').focus();
  const typed = term.locator('.xterm-rows > div', { hasText: 'relay@base:~$ ' }).last();

  await page.keyboard.type('Ordinary keys, ');
  const cdp = await page.context().newCDPSession(page);
  const system = async (text: string) => {
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', windowsVirtualKeyCode: 229 });
    await cdp.send('Input.insertText', { text });
  };
  // Without waiting between them, as when typing fast.
  await Promise.all([...'nothing'].map(system));
  await page.keyboard.type(' twice ');
  // The emoji picker and dictation press no key at all.
  await page.keyboard.insertText('ok ');
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', windowsVirtualKeyCode: 229 });
  await cdp.send('Input.imeSetComposition', { text: '`', selectionStart: 1, selectionEnd: 1 });
  await cdp.send('Input.insertText', { text: 'è' });
  await page.waitForTimeout(50);
  await system('!');
  await expect(typed).toHaveText('relay@base:~$ Ordinary keys, nothing twice ok è!');
});

test('Return with Shift starts a new line, and does not send the text (B-144-T02)', async ({
  page,
}) => {
  await openTheme(page, 'plain', 'terminal');
  const term = page.locator('section[data-bx-theme="plain"] [data-testid="terminal"] bx-terminal');
  await expect(term.locator('.xterm-rows')).toContainText('42 passed');
  await term.locator('textarea').focus();
  // The page's echo starts a new row only for a plain Return.
  const row = () =>
    term
      .locator('.xterm-rows')
      .evaluate((el) => [...el.children].findIndex((r) => r.querySelector('.xterm-cursor')));
  await page.keyboard.type('ok');
  const at = await row();
  expect(at).toBeGreaterThan(0);
  await page.keyboard.press('Shift+Enter');
  await page.waitForTimeout(100);
  expect(await row()).toBe(at);
  await page.keyboard.press('Enter');
  await expect.poll(row).toBe(at + 1);
});
