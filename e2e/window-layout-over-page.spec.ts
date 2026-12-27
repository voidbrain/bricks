import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-095-T07: the catalogue's windows laid over a page that stays usable through empty parts. */
const demoOf = (page: Page, theme: string) =>
  page.locator(`section[data-bx-theme="${theme}"] [data-testid="window-layout-over-page"]`);
const winOf = (demo: Locator, id: string) => demo.locator(`.bx-wl-window[data-window-id="${id}"]`);
const boxOf = async (at: Locator) => (await at.boundingBox())!;

const axe = async (page: Page, theme: string) => {
  const results = await new AxeBuilder({ page })
    .include(`section[data-bx-theme="${theme}"] [data-testid="window-layout-over-page"]`)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
};

for (const theme of THEMES)
  test(`F-095-T07: empty parts let clicks, hover and wheel reach the page, drag/preset/bar still work, axe clean, in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openTheme(page, theme, 'window-layout');
    const demo = demoOf(page, theme);
    await demo.scrollIntoViewIfNeeded();

    const toggle = demo.getByRole('switch', { name: 'Pass through empty area' });
    const under = demo.getByTestId('over-page-under');
    const ping = demo.getByRole('button', { name: 'Ping relay' });
    const clicks = demo.getByTestId('over-page-clicks');
    const area = demo.locator('.bx-wl-area');
    const signal = winOf(demo, 'signal');
    const beacon = winOf(demo, 'beacon');

    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(await axe(page, theme), theme).toEqual([]);

    // With overPage on, a real press and hover over an empty part reach the button behind it.
    let pingBox = await boxOf(ping);
    await page.mouse.move(pingBox.x + pingBox.width / 2, pingBox.y + pingBox.height / 2);
    expect(await ping.evaluate((el) => el.matches(':hover')), theme).toBe(true);
    await page.mouse.click(pingBox.x + pingBox.width / 2, pingBox.y + pingBox.height / 2);
    await expect(clicks).toHaveText('Pings: 1');

    // With overPage off, presses and wheel over the same empty spot stop at the layout.
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    pingBox = await boxOf(ping);
    await page.mouse.click(pingBox.x + pingBox.width / 2, pingBox.y + pingBox.height / 2);
    await expect(clicks).toHaveText('Pings: 1');
    let areaBox = await boxOf(area);
    await page.mouse.move(areaBox.x + 80, areaBox.y + areaBox.height / 2);
    await page.mouse.wheel(0, 160);
    expect(await under.evaluate((el) => el.scrollTop), theme).toBe(0);

    // Back on: wheel over an empty part scrolls the page behind it.
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await demo.scrollIntoViewIfNeeded();
    areaBox = await boxOf(area);
    await page.mouse.move(areaBox.x + 80, areaBox.y + areaBox.height / 2);
    await page.mouse.wheel(0, 160);
    await expect.poll(() => under.evaluate((el) => el.scrollTop), theme).toBeGreaterThan(0);
    await under.evaluate((el) => (el.scrollTop = 0));

    // Dragging a window across empty parts onto the button moves it and does not press the button.
    pingBox = await boxOf(ping);
    const signalBefore = await boxOf(signal);
    const bar = await boxOf(signal.locator('.bx-wl-name'));
    await page.mouse.move(bar.x + 10, bar.y + 8);
    await page.mouse.down();
    await page.mouse.move(pingBox.x + pingBox.width / 2, pingBox.y + pingBox.height / 2, {
      steps: 6,
    });
    await page.mouse.up();
    await expect
      .poll(async () => (await boxOf(signal)).x, theme)
      .toBeLessThan(signalBefore.x - 100);
    await expect(demo.locator('.bx-wl-dragging')).toHaveCount(0);
    await expect(clicks).toHaveText('Pings: 1');

    // A preset still tiles both windows across the area.
    await signal.focus();
    await page.keyboard.press('Alt+Digit2');
    const tiledWidth = async () => (await boxOf(signal)).width + (await boxOf(beacon)).width;
    await expect
      .poll(async () => Math.abs((await tiledWidth()) - areaBox.width), theme)
      .toBeLessThan(2);

    // Minimizing frees its half for presses again, and the minimized bar restores it on a real click.
    await signal.getByRole('button', { name: 'Minimize' }).click();
    await expect(signal).toBeHidden();
    const chip = demo.getByRole('button', { name: 'Restore Signal' });
    await expect(chip).toBeVisible();
    pingBox = await boxOf(ping);
    await page.mouse.click(pingBox.x + pingBox.width / 2, pingBox.y + pingBox.height / 2);
    await expect(clicks).toHaveText('Pings: 2');
    expect(await axe(page, theme), `${theme}, minimized`).toEqual([]);
    const chipBox = await boxOf(chip);
    await page.mouse.click(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
    await expect(signal).toBeVisible();
    await expect(demo.locator('.bx-wl-bar')).toHaveCount(0);
  });

test('F-095-T07: at 320 px with overPage on, tabs take clicks and axe finds nothing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openTheme(page, 'base', 'window-layout');
  const demo = demoOf(page, 'base');
  await expect(demo.getByRole('switch', { name: 'Pass through empty area' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  const beaconTab = demo.getByRole('tab', { name: 'Beacon' });
  await beaconTab.click();
  await expect(beaconTab).toHaveAttribute('aria-selected', 'true');
  await expect(demo.getByText('Channel 4 open.')).toBeVisible();
  expect(await axe(page, 'base')).toEqual([]);
});
