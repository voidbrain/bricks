import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

const KEY = 'bricks-catalogue-dock-simple';

const box = async (l: Locator) => (await l.boundingBox())!;

async function open(page: Page, theme = 'simple') {
  await openTheme(page, theme, 'dock');
  const stage = page.locator('[data-testid="dock-stage"]');
  await expect(stage.locator('[data-panel]')).toHaveCount(5);
  await page.evaluate(() => document.fonts.ready);
  // The sections above load lazily and push this one down: wait until it stands still.
  let y = NaN;
  await expect.poll(async () => y === (y = (await box(stage)).y), { intervals: [150] }).toBe(true);
  // The dock fits the window: 900 px tall, the stage 794.
  await stage.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 40));
  return parts(stage);
}

function parts(stage: Locator) {
  const panel = (id: string) => stage.locator(`[data-panel="${id}"]`);
  return {
    stage,
    panel,
    dock: stage.locator('.bx-dock'),
    beside: stage.getByTestId('dock-page'),
    title: (id: string) => panel(id).locator('.bx-dock-title'),
    body: (id: string) => panel(id).locator('.bx-dock-body'),
    drop: stage.locator('.bx-dock-drop'),
    said: stage.locator('.bx-dock-said'),
    order: () =>
      stage
        .locator('[data-panel]')
        .evaluateAll((all) => all.map((p) => p.getAttribute('data-panel'))),
  };
}

/** Presses on `from`, moves to a point and holds; the caller releases. */
async function dragTo(page: Page, from: Locator, x: number, y: number): Promise<void> {
  // hover waits until the panel stands still: opening another one moves it a frame later.
  await from.hover({ position: { x: 36, y: 14 } });
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 8 });
}

test.describe('bx-dock (F-056-T05)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('one 320 px column; the filling panel takes the free height; a click folds a panel to one line', async ({
    page,
  }) => {
    const d = await open(page);
    for (const id of ['run', 'calendar', 'planned', 'unplanned'])
      expect((await box(d.panel(id))).width, id).toBe(320);
    expect((await box(d.panel('run'))).height).toBeLessThanOrEqual(32);
    const column = await box(d.dock);
    const last = await box(d.panel('notes'));
    expect(Math.abs(last.y + last.height - (column.y + column.height))).toBeLessThanOrEqual(1);
    const planned = await box(d.panel('planned'));
    await d.title('calendar').click();
    await expect(d.body('calendar')).toBeHidden();
    await expect(d.title('calendar')).toContainText('Thu 11 Dec');
    expect((await box(d.panel('calendar'))).height).toBeLessThanOrEqual(32);
    // What the folded panel gave up goes to the one that fills.
    await expect
      .poll(async () => (await box(d.panel('planned'))).height)
      .toBeGreaterThan(planned.height + 30);
  });

  test('opening and closing a panel leaves the content beside the column where it was, the same size', async ({
    page,
  }) => {
    const d = await open(page);
    const before = await box(d.beside);
    const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    const card = d.beside.getByRole('button', { name: /S-106/ }).first();
    await card.click();
    await expect(d.panel('step')).toBeVisible();
    await expect(d.title('step')).toBeFocused();
    await d.beside.getByRole('button', { name: 'Open the batch' }).click();
    await expect(d.panel('batch')).toBeVisible();
    expect((await d.order()).slice(0, 2)).toEqual(['batch', 'step']);
    expect(await box(d.beside)).toEqual(before);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(pageHeight);
    // Room is short with both open: another panel folds, every one still shows its line inside the column.
    await expect(d.body('calendar')).toBeHidden();
    const column = await box(d.dock);
    for (const id of await d.order()) {
      const b = await box(d.panel(id!));
      expect(b.y + b.height, id!).toBeLessThanOrEqual(column.y + column.height + 1);
    }
    await expect(d.body('step')).toBeVisible();
    // Closing them gives the room, and the focus, back.
    await d.panel('batch').getByRole('button', { name: 'Close Batch' }).click();
    await expect(d.beside.getByRole('button', { name: 'Open the batch' })).toBeFocused();
    await d.title('step').focus();
    await page.keyboard.press('Escape');
    await expect(d.panel('step')).toHaveCount(0);
    await expect(d.body('calendar')).toBeVisible();
    expect(await box(d.beside)).toEqual(before);
  });

  test('a panel opened where room is short never pushes another out of the column, not for one frame', async ({
    page,
  }) => {
    const d = await open(page);
    await d.beside.getByRole('button', { name: 'Open the batch' }).click();
    await expect(d.title('batch')).toBeFocused();
    const lowest = await d.stage.evaluate(async (stage) => {
      const bottom = (el: Element) => el.getBoundingClientRect().bottom;
      const card = [...stage.querySelectorAll('button')].find((b) => /S-106/.test(b.textContent!))!;
      card.click();
      let most = -Infinity;
      for (let frame = 0; frame < 10; frame++) {
        await new Promise(requestAnimationFrame);
        for (const p of stage.querySelectorAll('[data-panel]'))
          most = Math.max(most, bottom(p) - bottom(stage.querySelector('.bx-dock')!));
      }
      return most;
    });
    await expect(d.panel('step')).toBeVisible();
    expect(lowest).toBeLessThanOrEqual(1);
  });

  test('dragged by its bar, a panel shows its drop place and lands there', async ({ page }) => {
    const d = await open(page);
    const run = await box(d.panel('run'));
    await dragTo(page, d.title('unplanned'), run.x + 100, run.y + 4);
    await expect(d.drop).toHaveText('Drop here: Unplanned snaps back');
    await page.mouse.up();
    await expect.poll(d.order).toEqual(['unplanned', 'run', 'calendar', 'planned', 'notes']);
    await expect(d.drop).toHaveCount(0);
    await expect(d.said).toHaveText('Unplanned moved to position 1 of 5.');
    await expect(d.body('unplanned')).toBeVisible();
    // The next press of a key on the title counts.
    await d.title('unplanned').focus();
    await page.keyboard.press('Enter');
    await expect(d.body('unplanned')).toBeHidden();
  });

  test('dragged out it floats inside the window, resizes, and snaps back near the column', async ({
    page,
  }) => {
    const d = await open(page);
    const beside = await box(d.beside);
    await dragTo(page, d.title('planned'), 700, 300);
    await expect(d.drop).toHaveCount(0);
    await page.mouse.up();
    const planned = d.panel('planned');
    await expect(planned).toHaveClass(/bx-dock-floating/);
    await expect(d.title('planned')).toContainText('6 slots · floating');
    expect(await box(d.beside)).toEqual(beside);
    const was = await box(planned);
    expect(Math.round(was.x + 60)).toBeGreaterThan(660);

    // Resize: the end edge and the bottom edge.
    await page.mouse.move(was.x + was.width - 4, was.y + 150);
    await page.mouse.down();
    await page.mouse.move(was.x + was.width + 46, was.y + 150, { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => Math.round((await box(planned)).width)).toBe(370);
    await page.mouse.move(was.x + 160, was.y + was.height - 6);
    await page.mouse.down();
    await page.mouse.move(was.x + 160, was.y + was.height - 106, { steps: 4 });
    await page.mouse.up();
    await expect
      .poll(async () => Math.round((await box(planned)).height))
      .toBe(Math.round(was.height) - 100);
    // Its content scrolls inside it.
    expect(await d.body('planned').evaluate((b) => b.scrollHeight > b.clientHeight)).toBe(true);

    // Far off the window it stays inside.
    await dragTo(page, d.title('planned'), 200, 5000);
    await page.mouse.up();
    const low = await box(planned);
    expect(low.y + low.height).toBeLessThanOrEqual(900);

    // Near the column (40 px before it) it drops in, at the marked place, 320 px wide again.
    const column = await box(d.dock);
    const calendar = await box(d.panel('calendar'));
    await dragTo(page, d.title('planned'), column.x - 40, calendar.y + calendar.height - 5);
    await expect(d.drop).toHaveText('Drop here: Planned snaps back');
    await page.mouse.up();
    await expect(planned).not.toHaveClass(/bx-dock-floating/);
    await expect.poll(d.order).toEqual(['run', 'calendar', 'planned', 'unplanned', 'notes']);
    expect((await box(planned)).width).toBe(320);
    await expect(d.said).toHaveText('Planned is back in the column, position 3 of 5.');
  });

  test('the column and a docked panel resize at their edges, within limits', async ({ page }) => {
    const d = await open(page);
    const column = await box(d.dock);
    await page.mouse.move(column.x - 8, column.y + 300);
    await page.mouse.down();
    await page.mouse.move(column.x - 88, column.y + 300, { steps: 4 });
    await expect.poll(async () => (await box(d.panel('run'))).width).toBe(400);
    await page.mouse.move(100, column.y + 300, { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => (await box(d.panel('run'))).width).toBe(560);

    const calendar = await box(d.panel('calendar'));
    const edge = d.panel('calendar').getByRole('separator', { name: 'Calendar height' });
    const e = await box(edge);
    await page.mouse.move(e.x + e.width / 2, e.y + 5);
    await page.mouse.down();
    await page.mouse.move(e.x + e.width / 2, e.y + 85, { steps: 4 });
    await page.mouse.up();
    await expect
      .poll(async () => Math.round((await box(d.panel('calendar'))).height - calendar.height))
      .toBe(80);
    // As tall as it goes, the others are still there to read.
    await edge.focus();
    await page.keyboard.press('End');
    await expect(d.body('planned')).toBeVisible();
    await expect(d.body('unplanned')).toBeVisible();
    const last = await box(d.panel('unplanned'));
    expect(last.y + last.height).toBeLessThanOrEqual(column.y + column.height + 1);
    expect(await d.body('planned').evaluate((b) => b.scrollHeight > b.clientHeight)).toBe(true);
  });

  test('the arrangement comes back after a reload, and a smaller window or a damaged one is repaired', async ({
    page,
  }) => {
    let d = await open(page);
    await d.title('unplanned').click();
    await d.title('calendar').focus();
    await page.keyboard.press('ArrowUp');
    await dragTo(page, d.title('planned'), 760, 500);
    await page.mouse.up();
    await expect(d.panel('planned')).toHaveClass(/bx-dock-floating/);
    const floated = await box(d.panel('planned'));

    d = await open(page);
    expect(await d.order()).toEqual(['calendar', 'run', 'planned', 'unplanned', 'notes']);
    await expect(d.body('unplanned')).toBeHidden();
    await expect
      .poll(async () => {
        const b = await box(d.panel('planned'));
        return [Math.round(b.x), Math.round(b.y)];
      })
      .toEqual([Math.round(floated.x), Math.round(floated.y)]);

    // A smaller window: inside it. Under 900 px the app draws no dock; wide again, the arrangement is as it was.
    await page.setViewportSize({ width: 950, height: 600 });
    await expect
      .poll(async () => {
        const b = await box(d.panel('planned'));
        return b.x + b.width <= 950 && b.y + b.height <= 600;
      })
      .toBe(true);
    await page.setViewportSize({ width: 800, height: 600 });
    await expect(page.locator('bx-dock')).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(d.panel('planned')).toBeVisible();
    await expect
      .poll(async () => Math.round((await box(d.panel('planned'))).x))
      .toBe(Math.round(floated.x));

    await page.evaluate(
      ([key]) =>
        localStorage.setItem(
          key!,
          JSON.stringify({
            width: 1e6,
            order: ['ghost', 'unplanned', 'unplanned', 3],
            folded: { run: 'no' },
            heights: { calendar: -40 },
            floats: { ghost: { x: 0, y: 0, width: 300 }, planned: { x: -9e5, y: 9e5, width: 9e5 } },
          }),
        ),
      [KEY],
    );
    d = await open(page);
    await expect(d.stage.locator('[data-panel]')).toHaveCount(5);
    await expect.poll(async () => (await box(d.dock)).width).toBe(560);
    await expect
      .poll(async () => {
        const b = await box(d.panel('planned'));
        return b.x >= 0 && b.x + b.width <= 1440 && b.y + b.height <= 900;
      })
      .toBe(true);
  });

  test('all of it works from the keyboard, announced', async ({ page }) => {
    const d = await open(page);
    const choose = async (id: string, item: string) => {
      await d.panel(id).locator('.bx-dock-grip').focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toBeVisible();
      const option = page.getByRole('menuitem', { name: item, exact: true });
      for (let i = 0; i < 8 && !(await option.evaluate((o) => o === document.activeElement)); i++)
        await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(d.panel(id).locator('.bx-dock-grip')).toBeFocused();
    };
    await d.title('run').focus();
    await page.keyboard.press('Space');
    await expect(d.body('run')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect.poll(d.order).toEqual(['calendar', 'run', 'planned', 'unplanned', 'notes']);
    await expect(d.said).toHaveText('Run moved to position 2 of 5.');
    await expect(d.title('run')).toBeFocused();

    await choose('planned', 'Float over the page');
    await expect(d.said).toHaveText('Planned floats over the page.');
    const at = await box(d.panel('planned'));
    await page.keyboard.press('Tab');
    await expect(d.title('planned')).toBeFocused();
    await page.keyboard.press('Shift+ArrowLeft');
    await expect.poll(async () => Math.round((await box(d.panel('planned'))).x - at.x)).toBe(-50);
    const side = d.panel('planned').getByRole('separator', { name: 'Planned width' });
    await side.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => (await box(d.panel('planned'))).width).toBe(336);
    await choose('planned', 'Shorter');
    await expect(d.said).toHaveText(/^Planned: \d+ pixels\.$/);
    await choose('planned', 'Put back in the column');
    await expect(d.panel('planned')).not.toHaveClass(/bx-dock-floating/);

    await choose('calendar', 'Wider');
    await expect.poll(async () => (await box(d.panel('run'))).width).toBe(368);
    await choose('calendar', 'Reset all panels');
    await expect.poll(async () => (await box(d.panel('run'))).width).toBe(320);
    await expect.poll(d.order).toEqual(['run', 'calendar', 'planned', 'unplanned', 'notes']);
    await expect(d.body('run')).toBeHidden();
  });

  test('dragged out of a full column a panel shows all its content; a long one is capped, its top where it was dropped', async ({
    page,
  }) => {
    const d = await open(page);
    await d.beside.getByRole('button', { name: 'Open the batch' }).click();
    await d.beside.getByRole('button', { name: /S-106/ }).first().click();
    await expect(d.panel('step')).toBeVisible();
    const cut = (id: string) => d.body(id).evaluate((b) => b.scrollHeight - b.clientHeight);
    await expect.poll(() => cut('planned')).toBeGreaterThan(50);
    await dragTo(page, d.title('planned'), 700, 330);
    const held = await box(d.panel('planned'));
    await page.mouse.up();
    await expect.poll(() => cut('planned')).toBeLessThanOrEqual(0);
    expect((await box(d.panel('planned'))).y).toBeCloseTo(held.y, 0);

    await d.title('notes').click();
    await dragTo(page, d.title('notes'), 300, 120);
    const top = (await box(d.panel('notes'))).y;
    await page.mouse.up();
    await expect.poll(async () => Math.round((await box(d.panel('notes'))).height)).toBe(630);
    expect((await box(d.panel('notes'))).y).toBeCloseTo(top, 0);
    // Lower down it ends at the window's edge, and its top still follows the drag.
    await dragTo(page, d.title('notes'), 300, 500);
    await page.mouse.up();
    const low = await box(d.panel('notes'));
    expect(low.y).toBeGreaterThan(470);
    expect(Math.round(low.y + low.height)).toBe(900);
  });

  test('a panel the reader resized keeps its height when dragged out', async ({ page }) => {
    const d = await open(page);
    const edge = d.panel('planned').getByRole('separator', { name: 'Planned height' });
    await edge.focus();
    await page.keyboard.press('Home');
    await expect.poll(async () => (await box(d.panel('planned'))).height).toBe(80);
    await dragTo(page, d.title('planned'), 700, 300);
    await page.mouse.up();
    await expect(d.panel('planned')).toHaveClass(/bx-dock-floating/);
    expect((await box(d.panel('planned'))).height).toBe(80);
  });

  test('a long heading ends in an ellipsis before the arrow and the close button', async ({
    page,
  }) => {
    const d = await open(page);
    await d.beside.getByRole('button', { name: /S-106/ }).first().click();
    // The panel takes the focus to its title once it is drawn.
    await expect(d.title('step')).toBeFocused();
    await d.stage.locator('.bx-dock-width').focus();
    await page.keyboard.press('Home');
    await expect.poll(async () => (await box(d.panel('step'))).width).toBe(240);
    const heading = d.panel('step').locator('.bx-dock-heading');
    await heading.evaluate((h) => (h.textContent = 'Pianificazione settimanale dei turni'));
    const h = await box(heading);
    const arrow = await box(d.panel('step').locator('.bx-dock-bar > bx-icon'));
    expect(h.x + h.width).toBeLessThanOrEqual(arrow.x);
    expect(
      await heading.evaluate(
        (el) => el.scrollWidth > el.clientWidth && getComputedStyle(el).textOverflow,
      ),
    ).toBe('ellipsis');
    await expect(d.title('step')).toHaveAccessibleName(/^Pianificazione settimanale dei turni/);
  });

  test('Escape cancels a drag: the panel stays open where it was, and the drop place goes', async ({
    page,
  }) => {
    const d = await open(page);
    await d.beside.getByRole('button', { name: /S-106/ }).first().click();
    await expect(d.title('step')).toBeFocused();
    const order = await d.order();
    const low = await box(d.panel('run'));
    await dragTo(page, d.title('step'), low.x + 100, low.y + 200);
    await expect(d.drop).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(d.drop).toHaveCount(0);
    await expect(d.panel('step')).not.toHaveClass(/bx-dock-floating/);
    await page.mouse.move(500, 300);
    await expect(d.panel('step')).not.toHaveClass(/bx-dock-floating/);
    await page.mouse.up();
    expect(await d.order()).toEqual(order);
    await expect(d.body('step')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(d.panel('step')).toHaveCount(0);
  });

  test('the panel in use stays open when the window shrinks; those folded for room are announced', async ({
    page,
  }) => {
    const d = await open(page);
    await d.stage.evaluate((el) => el.style.setProperty('--bx-dock-height', '768px'));
    await d.panel('calendar').getByRole('button', { name: 'Week' }).focus();
    await d.stage.evaluate((el) => el.style.setProperty('--bx-dock-height', '360px'));
    await expect(d.body('unplanned')).toBeHidden();
    await expect(d.body('calendar')).toBeVisible();
    await expect(d.stage.locator('.bx-dock-room')).toHaveText(/Unplanned.* folded to make room\./);
  });

  test('a panel keeps its scroll and the focus when the order changes', async ({ page }) => {
    const d = await open(page);
    await d.title('notes').click();
    const scrolled = () => d.body('notes').evaluate((b) => b.scrollTop);
    // A panel that opens gets its height, and so its scrolling, a frame later.
    await expect
      .poll(async () => {
        await d.body('notes').evaluate((b) => (b.scrollTop = 40));
        return scrolled();
      })
      .toBe(40);
    for (let i = 0; i < 3; i++) {
      await d.title('notes').focus();
      await page.keyboard.press('ArrowUp');
      await expect(d.said).toHaveText(`Notes moved to position ${4 - i} of 5.`);
      expect(await scrolled()).toBe(40);
    }
    // By pointer too: the focus stays on what was dragged.
    const run = await box(d.panel('run'));
    await dragTo(page, d.title('notes'), run.x + 100, run.y + 4);
    await page.mouse.up();
    await expect(d.said).toHaveText('Notes moved to position 1 of 5.');
    expect(await scrolled()).toBe(40);
    await expect(d.title('notes')).toBeFocused();
  });

  test('the control in the bar neither folds nor drags; the rest of the bar does', async ({
    page,
  }) => {
    const d = await open(page);
    const week = d.panel('calendar').getByRole('button', { name: 'Week' });
    await week.click();
    await expect(page.getByRole('menu', { name: 'Calendar view' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(d.body('calendar')).toBeVisible();
    await week.hover();
    await page.mouse.down();
    await page.mouse.move(600, 300, { steps: 5 });
    await expect(d.panel('calendar')).not.toHaveClass(/bx-dock-floating/);
    await page.mouse.up();
    // The fold's own mark, between the control and the panel's buttons.
    // The title's press area lies over it, so the mouse goes to the place, not to the element.
    const mark = await box(d.panel('calendar').locator('.bx-dock-bar > bx-icon'));
    await page.mouse.click(mark.x + mark.width / 2, mark.y + mark.height / 2);
    await expect(d.body('calendar')).toBeHidden();
  });

  test('an opened batch and landing have one title, one frame and one Close (F-107-T01)', async ({
    page,
  }) => {
    const d = await open(page);
    for (const [id, name, inside] of [
      ['batch', 'Batch', '.bx-gp'],
      ['landing', 'Landing', '.bx-tp'],
    ] as const) {
      await d.beside.getByRole('button', { name: `Open the ${id}` }).click();
      const panel = d.panel(id);
      const content = panel.locator(inside);
      await expect(content).toBeVisible();
      await expect(panel.getByRole('heading', { level: 2 })).toHaveCount(0);
      await expect(panel.getByRole('region')).toHaveCount(0);
      await expect(panel.getByRole('button', { name: /close/i })).toHaveCount(1);
      expect(
        await content.evaluate((el) => {
          const s = getComputedStyle(el);
          return [s.borderTopWidth, s.paddingTop, s.backgroundColor];
        }),
        id,
      ).toEqual(['0px', '0px', 'rgba(0, 0, 0, 0)']);
      // One scroll: the dock's body holds it, the part inside is as tall as what it shows.
      expect(
        await content.evaluate(
          (el) =>
            [el, ...el.querySelectorAll('ul')].filter(
              (x) => getComputedStyle(x).overflowY !== 'visible',
            ).length,
        ),
        id,
      ).toBe(0);
      await panel.getByRole('button', { name: `Close ${name}` }).focus();
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
    }
  });

  test('the focus ring goes round the whole bar, not through its words (F-107-T01)', async ({
    page,
  }) => {
    const d = await open(page);
    await d.panel('calendar').locator('.bx-dock-grip').focus();
    await page.keyboard.press('Tab');
    await expect(d.title('calendar')).toBeFocused();
    const ring = await d.title('calendar').evaluate((el) => {
      const own = getComputedStyle(el);
      const bar = getComputedStyle(el, '::after');
      const box = el.closest('.bx-dock-bar')!;
      return {
        own: own.outlineStyle,
        bar: bar.outlineStyle,
        wide: Math.abs(parseFloat(bar.width) - box.clientWidth) <= 1,
        tall: Math.abs(parseFloat(bar.height) - box.clientHeight) <= 1,
      };
    });
    expect(ring).toEqual({ own: 'none', bar: 'solid', wide: true, tall: true });
  });

  test('a wheel at the end of a panel leaves the page where it is (F-107-T01)', async ({
    page,
  }) => {
    const d = await open(page);
    await d.title('notes').click();
    const body = d.body('notes');
    await expect(body).toHaveAttribute('tabindex', '0');
    await body.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    const before = await page.evaluate(() => scrollY);
    await body.hover();
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(before);
  });

  test('the drop place is readable over the dragged panel', async ({ page }) => {
    const d = await open(page);
    const calendar = await box(d.panel('calendar'));
    await dragTo(page, d.title('planned'), calendar.x + 100, calendar.y + 4);
    await expect(d.drop).toBeVisible();
    expect(
      await d.drop.evaluate((el) => {
        const b = el.getBoundingClientRect();
        return document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2) === el;
      }),
    ).toBe(true);
    await page.mouse.up();
  });

  for (const theme of LAYOUT_THEMES)
    test(`axe clean in ${theme}, docked, floating and with the menu open`, async ({ page }) => {
      const d = await open(page, theme);
      const axe = async (what: string) => {
        const results = await new AxeBuilder({ page })
          .include('[data-testid="dock-stage"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          ),
          what,
        ).toEqual([]);
      };
      await d.title('notes').click();
      await expect(d.body('notes')).toBeVisible();
      expect(await d.body('notes').evaluate((b) => b.scrollHeight > b.clientHeight)).toBe(true);
      await axe('docked');
      // F-107-T01: the parts that stand in a panel without a frame of their own, on the dock's surface.
      for (const id of ['landing', 'batch'])
        await d.beside.getByRole('button', { name: `Open the ${id}` }).click();
      await expect(d.panel('landing').locator('.bx-tp')).toBeVisible();
      await expect(d.panel('batch').locator('.bx-gp')).toBeVisible();
      await axe('landing and batch');
      for (const name of ['Batch', 'Landing'])
        await d.stage.getByRole('button', { name: `Close ${name}` }).click();
      await d.beside.getByRole('button', { name: /S-106/ }).first().click();
      await dragTo(page, d.title('planned'), 700, 300);
      await page.mouse.up();
      await expect(d.panel('planned')).toHaveClass(/bx-dock-floating/);
      await axe('floating');
      await d.panel('planned').locator('.bx-dock-grip').click();
      await expect(page.getByRole('menu')).toBeVisible();
      await axe('menu');
    });
});
