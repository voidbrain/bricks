import { expect, test } from '@playwright/test';

// B-110: the browser sends a dialog's `close` event at the next frame, after the host may have opened it again.
test('a dialog opened again within a frame of its close stays open', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('[data-testid="dialog-demo"]').first();
  const opener = demo.getByRole('button', { name: /^Open dialog/ });
  const dialog = demo.locator('dialog');
  await opener.click();
  await expect(dialog).toHaveJSProperty('open', true);
  await dialog.evaluate((el: HTMLDialogElement) => {
    const again = el
      .closest('[data-testid="dialog-demo"]')!
      .querySelector<HTMLButtonElement>('bx-button button')!;
    const seen = new MutationObserver(() => {
      if (el.open) return;
      seen.disconnect();
      again.click();
    });
    seen.observe(el, { attributes: true, attributeFilter: ['open'] });
  });
  const closes = dialog.evaluate(
    (el) =>
      new Promise<boolean>((done) =>
        el.addEventListener('close', () => done(true), { once: true }),
      ),
  );
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await closes;
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await expect(dialog).toHaveJSProperty('open', true);
  // Its own close still closes it, and the focus goes back to the opener.
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveJSProperty('open', false);
  await expect(opener).toBeFocused();
});
