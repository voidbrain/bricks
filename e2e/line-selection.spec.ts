import { expect, test, type Locator, type Page } from '@playwright/test';
import { openTheme } from './open-theme';

/**
 * F-098 (owner of NERV, 2026-12-24): "when i click arrow it should stay selected. deselect clicking out". In every
 * component that draws dependency lines, in Chromium and in WebKit.
 */
const SECTION = 'section[data-bx-theme="base"]';

async function open(page: Page, testId = 'river-fit'): Promise<Locator> {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTheme(page, 'base', 'river-landing-board,work-graph');
  const river = page.locator(`${SECTION} [data-testid="${testId}"]`);
  await river.scrollIntoViewIfNeeded();
  await expect(river.locator('.bx-wg-line').first()).toBeAttached();
  return river;
}

/** A point of the line where it is on top, in the middle of the window. */
const placeOf = (line: Locator) =>
  line.evaluate(async (g: SVGGElement) => {
    const way = g.querySelector<SVGPathElement>('.bx-wg-edge, .bx-rv-return-line, [data-arrow]')!;
    way.scrollIntoView({ block: 'center' });
    await new Promise((done) => setTimeout(done, 300));
    for (const part of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]) {
      const { x, y } = way
        .getPointAtLength(way.getTotalLength() * part)
        .matrixTransform(way.getScreenCTM()!);
      if (g.contains(document.elementFromPoint(x, y))) return { x, y };
    }
    throw new Error('The line is under something everywhere.');
  });

async function press(page: Page, line: Locator): Promise<void> {
  const { x, y } = await placeOf(line);
  await page.mouse.click(x, y);
  // Away from every line and card.
  await page.mouse.move(1, 1);
}

const PRESSED = '[data-line][aria-pressed="true"]';

test('a line clicked stays selected, with its look and its words, when the pointer leaves; a click on another moves it', async ({
  page,
}) => {
  const river = await open(page);
  const lines = river.locator('.bx-wg-line[data-edge-kind="queue"]');
  const [one, two] = [lines.nth(0), lines.nth(1)];
  await expect(one).toHaveAttribute('aria-pressed', 'false');
  await press(page, one);
  await expect(river.locator(PRESSED)).toHaveCount(1);
  await expect(one).toHaveAttribute('aria-pressed', 'true');
  await expect(one).toHaveClass(/bx-dependency-lines-lit/);
  await expect(two).toHaveClass(/bx-dependency-lines-quiet/);
  await expect(river.locator('.bx-rv-tip')).toHaveCount(1);
  // Another one pointed at shows meanwhile; the selected one stays.
  const at = await placeOf(two);
  await page.mouse.move(at.x, at.y);
  await expect(two).toHaveClass(/bx-dependency-lines-lit/);
  await expect(one).toHaveClass(/bx-dependency-lines-lit/);
  await expect(one).toHaveAttribute('aria-pressed', 'true');
  await press(page, two);
  await expect(river.locator(PRESSED)).toHaveCount(1);
  await expect(two).toHaveAttribute('aria-pressed', 'true');
  await expect(one).not.toHaveClass(/bx-dependency-lines-lit/);
});

test('every kind of line can be selected: one that goes back, and an arrow of the landing board', async ({
  page,
}) => {
  const river = await open(page);
  await page.locator(`${SECTION} [data-return-lines]`).click();
  await expect(river.locator('.bx-rv-return')).toHaveCount(3);
  const back = river.locator('.bx-rv-return').first();
  await press(page, back);
  await expect(back).toHaveAttribute('aria-pressed', 'true');
  await expect(back).toHaveAttribute('data-lit', '');
  await expect(river.locator('.bx-rv-tip')).toHaveCount(1);
  const arrow = river.locator('.bx-lb-arrows [data-line]').first();
  await press(page, arrow);
  await expect(arrow).toHaveAttribute('aria-pressed', 'true');
  await expect(arrow).toHaveAttribute('data-look', 'lit');
  await expect(back).toHaveAttribute('aria-pressed', 'false');
  await expect(river.locator('.bx-rv-tip')).toHaveCount(1);
});

test('a click elsewhere, in the river or outside it, and Escape let the line go; the click still does its own work', async ({
  page,
}) => {
  const river = await open(page);
  const line = river.locator('.bx-wg-line[data-edge-kind="queue"]').first();
  const pressed = river.locator(PRESSED);

  await press(page, line);
  await expect(pressed).toHaveCount(1);
  const card = river.locator('bx-batch-band[data-batch-id]').first();
  await card.locator('button').first().click();
  await expect(pressed).toHaveCount(0);
  await expect(card).toHaveAttribute('data-link', 'selected');

  await press(page, line);
  await expect(pressed).toHaveCount(1);
  const outside = page.locator(`${SECTION} [data-return-lines]`);
  const was = await outside.getAttribute('aria-pressed');
  await outside.click();
  await expect(pressed).toHaveCount(0);
  await expect(outside).not.toHaveAttribute('aria-pressed', was!);

  await press(page, line);
  await expect(pressed).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(pressed).toHaveCount(0);
  await expect(river.locator('.bx-rv-tip')).toHaveCount(0);
});

test('a scroll, a drag and data that arrives, the past too, keep the line and its words', async ({
  page,
}) => {
  const river = await open(page, 'river-late');
  const line = river.locator('.bx-wg-line[data-edge-kind="queue"]').first();
  const pressed = river.locator(PRESSED);
  await press(page, line);
  const name = (await line.getAttribute('data-line'))!;
  const kept = async () => {
    await page.waitForTimeout(500);
    await expect(pressed).toHaveCount(1);
    await expect(pressed).toHaveAttribute('data-line', name);
    await expect(river.locator('.bx-rv-tip')).toHaveCount(1);
  };
  await kept();
  const area = river.locator('.bx-rv-scroll');
  await area.hover();
  await page.mouse.wheel(0, 40);
  await kept();
  const box = (await area.boundingBox())!;
  const x = box.x + box.width - 30;
  await page.mouse.move(x, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 90, { steps: 4 });
  await page.mouse.up();
  await page.mouse.move(1, 1);
  await kept();
  for (const late of ['past', 'lands']) {
    // The data arrives by itself: off the page, the example's button is no click of the reader's.
    await page.locator(`${SECTION} [data-late="${late}"]`).evaluate((b: HTMLElement) => {
      const place = b.nextSibling;
      const parent = b.parentNode!;
      b.remove();
      b.click();
      parent.insertBefore(b, place);
    });
    await kept();
  }
  await expect(river.locator('button.bx-rv-past-row').first()).toBeAttached();
});

test('every kind of line that has the focus is selected by Enter or Space', async ({ page }) => {
  const river = await open(page);
  await page.locator(`${SECTION} [data-return-lines]`).click();
  await expect(river.locator('.bx-rv-return')).toHaveCount(3);
  for (const [line, key] of [
    [river.locator('.bx-wg-line[data-edge-kind="queue"]').first(), 'Enter'],
    [river.locator('.bx-rv-return').first(), 'Space'],
    [river.locator('.bx-lb-arrows [data-line]').first(), 'Enter'],
  ] as const) {
    await expect(line).toHaveAttribute('role', 'button');
    await expect(line).toHaveAttribute('aria-label', /^Line from .+ to .+/);
    await line.focus();
    await page.keyboard.press(key);
    await expect(line).toHaveAttribute('aria-pressed', 'true');
    await expect(river.locator(PRESSED)).toHaveCount(1);
    await expect(river.locator('.bx-rv-tip')).toHaveCount(1);
  }
  await page.keyboard.press('Escape');
  await expect(river.locator(PRESSED)).toHaveCount(0);
});

/** What the browser or a rule draws around the line. */
const outline = (line: Locator) => line.evaluate((el) => getComputedStyle(el).outlineStyle);

/** A mouse click on the line leaves no box around it. */
async function noMark(page: Page, line: Locator): Promise<void> {
  await press(page, line);
  await expect(line).toHaveAttribute('aria-pressed', 'true');
  expect(await outline(line), 'after a click').toBe('none');
}

/** Reached by Tab, it has one. */
async function focusMark(page: Page, line: Locator): Promise<void> {
  await noMark(page, line);
  await page.keyboard.press('Tab');
  await expect(line).not.toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(line).toBeFocused();
  expect(await outline(line), 'by keyboard').not.toBe('none');
  await page.keyboard.press('Escape');
}

test('a click draws no focus box around any kind of line, the keyboard does', async ({ page }) => {
  const river = await open(page);
  await page.locator(`${SECTION} [data-return-lines]`).click();
  await expect(river.locator('.bx-rv-return')).toHaveCount(3);
  // B-105-T02 (deliberate change): the river's own lines are no stops; their cards say them.
  await noMark(page, river.locator('.bx-wg-line[data-edge-kind="queue"]').first());
  await noMark(page, river.locator('.bx-rv-return').first());
  await focusMark(page, river.locator('.bx-lb-arrows [data-line]').first());
});

test('two rivers on a page: a line chosen by key in one lets go the line of the other', async ({
  page,
}) => {
  const river = await open(page);
  const other = page.locator(`${SECTION} [data-testid="river-late"]`);
  await press(page, river.locator('.bx-wg-line[data-edge-kind="queue"]').first());
  await expect(river.locator(PRESSED)).toHaveCount(1);
  await other.scrollIntoViewIfNeeded();
  await other.locator('.bx-wg-line').first().focus();
  await page.keyboard.press('Enter');
  await expect(other.locator(PRESSED)).toHaveCount(1);
  await expect(river.locator(PRESSED)).toHaveCount(0);
});

test('a finger 10 px beside a line selects it, and one on a card is the card’s', async ({
  page,
}) => {
  const river = await open(page);
  const line = river.locator('.bx-wg-line[data-edge-kind="queue"]').first();
  const { x, y } = await placeOf(line);
  // Playwright's WebKit has no touch on a desktop page: the events are sent.
  const tap = (x: number, y: number) =>
    page.evaluate(
      ([x, y]) => {
        const at = document.elementFromPoint(x!, y!)!;
        const how = { bubbles: true, cancelable: true, clientX: x!, clientY: y! };
        at.dispatchEvent(new PointerEvent('pointerdown', { ...how, pointerType: 'touch' }));
        at.dispatchEvent(new PointerEvent('pointerup', { ...how, pointerType: 'touch' }));
        at.dispatchEvent(new MouseEvent('click', how));
      },
      [x, y],
    );
  await tap(x + 10, y);
  await expect(line).toHaveAttribute('aria-pressed', 'true');
  await tap(x + 60, y);
  await expect(river.locator(PRESSED)).toHaveCount(0);
  const card = (await river.locator('bx-batch-band[data-batch-id]').first().boundingBox())!;
  await tap(card.x + 20, card.y + 3);
  await expect(river.locator(PRESSED)).toHaveCount(0);
});

/**
 * B-106-T03: a line has 12 px to point at: somewhere on its way, the way itself and 6 px either side of it reach the
 * line. Arrows to one train share most of their way, so a line is looked for along all of it, its own start included.
 */
const reachable = (line: Locator) =>
  line.evaluate(async (g: SVGGElement) => {
    const way = g.querySelector<SVGPathElement>('.bx-wg-edge, .bx-rv-return-line, [data-arrow]')!;
    way.scrollIntoView({ block: 'center' });
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const total = way.getTotalLength();
    const m = way.getScreenCTM()!;
    for (let along = 1; along < total - 1; along += 2) {
      const a = way.getPointAtLength(along).matrixTransform(m);
      const b = way.getPointAtLength(along + 1).matrixTransform(m);
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = -(b.y - a.y) / len;
      const ny = (b.x - a.x) / len;
      // 5.5 px: inside the 12 px, not on their edge.
      const sides = [0, 5.5, -5.5].map((d) =>
        g.contains(document.elementFromPoint(a.x + nx * d, a.y + ny * d)),
      );
      if (sides.every(Boolean)) return true;
    }
    return false;
  });

test('a return line and a landing arrow have 12 px to point at: beside its way still reaches it (B-106-T03)', async ({
  page,
}) => {
  const river = await open(page);
  await page.locator(`${SECTION} [data-return-lines]`).click();
  await expect(river.locator('.bx-rv-return')).toHaveCount(3);
  const lines = [
    ...(await river.locator('.bx-rv-return').all()),
    ...(await river.locator('.bx-lb-arrows [data-line]').all()),
  ];
  expect(lines.length).toBeGreaterThan(3);
  for (const line of lines)
    expect(await reachable(line), (await line.getAttribute('data-line')) ?? '').toBe(true);
});

test('in the work graph too: a line clicked stays selected until a click elsewhere or Escape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTheme(page, 'base', 'river-landing-board,work-graph');
  const graph = page.locator(SECTION).getByTestId('work-graph-tones');
  const lines = graph.locator('.bx-wg-line[role="button"]');
  await graph.scrollIntoViewIfNeeded();
  await expect(lines.first()).toBeAttached();
  const name = (await lines.first().getAttribute('data-line'))!;
  // Lit, a line may be drawn in another layer.
  const line = graph.locator(`[data-line="${name}"]`).first();
  await press(page, line);
  await expect(line).toHaveAttribute('aria-pressed', 'true');
  await expect(line).toHaveClass(/bx-dependency-lines-lit/);
  await page.keyboard.press('Escape');
  await expect(graph.locator(PRESSED)).toHaveCount(0);
  await press(page, line);
  await expect(line).toHaveAttribute('aria-pressed', 'true');
  await page.locator(`${SECTION} h2, ${SECTION} h3`).first().click();
  await expect(graph.locator(PRESSED)).toHaveCount(0);
});
