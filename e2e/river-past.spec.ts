import { expect, test, type Locator, type Page } from '@playwright/test';
import { openTheme } from './open-theme';

/**
 * B-096-T02 (owner, 2026-12-22 and 2026-12-23): the past loads late and stands above; it never moves the now line, and
 * nothing hides it. Every test reads the places at each painted frame, and first makes sure that the past is there.
 */
const SIZES = [
  [1440, 900],
  [390, 844],
] as const;
const NOW = '.bx-rv-now';
const ROW = 'button.bx-rv-past-row';

const lateRiver = (page: Page) =>
  page.locator('section[data-bx-theme="base"] [data-testid="river-late"]');
const area = (river: Locator) => river.locator('.bx-rv-scroll');
const rows = (river: Locator) => river.locator(ROW);

async function open(page: Page, width: number, height: number, room?: string): Promise<Locator> {
  await page.setViewportSize({ width, height });
  await openTheme(page, 'base', 'river-landing-board');
  const river = lateRiver(page);
  if (room)
    await page.addStyleTag({
      content: `.river-late.river-late.river-late { --bx-river-max-height: ${room} !important; }`,
    });
  await river.scrollIntoViewIfNeeded();
  await expect(river.locator('[data-zone="running"] bx-batch-band').first()).toBeVisible();
  await page.waitForTimeout(300);
  return river;
}

/** Presses the example's button `late` and gives where `at` stands in the river's area at every frame after it. */
const during = (page: Page, late: string, at = NOW, frames = 20) =>
  page.evaluate(
    async ([late, at, frames]) => {
      const root = document.querySelector('section[data-bx-theme="base"]')!;
      const river = () => root.querySelector('[data-testid="river-late"]')!;
      const top = () =>
        river().querySelector(at)!.getBoundingClientRect().top -
        river().querySelector('.bx-rv-scroll')!.getBoundingClientRect().top;
      const height = river().querySelector('.bx-rv')!.getBoundingClientRect().height;
      const seen = [top()];
      root.querySelector<HTMLElement>(`[data-late="${late}"]`)!.click();
      for (let i = 0; i < frames; i++) {
        await new Promise((done) => requestAnimationFrame(done));
        // After this frame's layout and its resize observers: what was painted.
        await new Promise((done) => setTimeout(done));
        seen.push(top());
      }
      return {
        from: seen[0]!,
        moved: Math.max(...seen.map((y) => Math.abs(y - seen[0]!))),
        grew: river().querySelector('.bx-rv')!.getBoundingClientRect().height - height,
      };
    },
    [late, at, frames] as const,
  );

/** What arrives is drawn at once (`count` landed trains in all), above, and `at` stays. */
async function stays(page: Page, late: string, count: number, at = NOW): Promise<void> {
  const { moved, grew } = await during(page, late, at);
  await expect(rows(lateRiver(page)), late).toHaveCount(count, { timeout: 1 });
  if (late !== 'landers' && late !== 'lands') expect(grew, late).toBeGreaterThan(100);
  expect(moved, `${at} as "${late}" arrives`).toBeLessThanOrEqual(1);
}

/** Scrolls the area as a reader does, and waits for the frames after it. */
async function scrollTo(river: Locator, top: number): Promise<void> {
  await area(river).evaluate((el, y) => (el.scrollTop = y), top);
  await river.page().waitForTimeout(150);
}

for (const [width, height] of SIZES)
  test.describe(`the river's past at ${width} px (B-096-T02)`, () => {
    test('nothing opens or folds the past: all of it stands above the now line, and scrolling up shows it', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      await stays(page, 'past', 8);
      const past = river.locator('[data-zone="past"]');
      await expect(past.locator('.bx-rv-past-head')).toHaveText(/^\s*▲ Past\s*· 8 landed\s*$/);
      await expect(past.locator('.bx-rv-past-head button')).toHaveCount(0);
      await expect(past.locator('[data-batch-id="late-loose"]')).toHaveCount(1);
      // Out of the way, above, until the reader scrolls up: the head line is at the very top, over the oldest day.
      const frame = (await area(river).boundingBox())!;
      const head = past.locator('.bx-rv-past-head');
      const top = async () => (await head.boundingBox())!.y - frame.y;
      expect(await top()).toBeLessThan(-200);
      await area(river).hover();
      await page.mouse.wheel(0, -5000);
      await expect.poll(() => area(river).evaluate((el) => el.scrollTop)).toBe(0);
      expect(await top()).toBeGreaterThanOrEqual(0);
      expect(await top()).toBeLessThanOrEqual(12);
      const day = (await past.locator('.bx-rv-dayline').first().boundingBox())!;
      expect(day.y).toBeGreaterThanOrEqual((await top()) + frame.y + 23);
      await expect(rows(river).first()).toBeInViewport();
      // Older days go between it and what was there; it does not follow the reader.
      await stays(page, 'more', 13, '[data-train-id="late-6"]');
      expect(await top()).toBeLessThan(-100);
      await scrollTo(river, 0);
      expect(await top()).toBeLessThanOrEqual(12);
      await expect(past.locator('.bx-rv-past-head')).toHaveCount(1);
      await expect(past.locator('[data-train-id], .bx-rv-past-head').first()).toHaveClass(
        'bx-rv-past-head',
      );
    });

    for (const order of [
      ['past', 'landers', 'more', 'many', 'lands'],
      ['landers', 'more', 'past', 'lands', 'many'],
    ])
      test(`late ${order.join(', ')}: the now line stays, in view and out of it`, async ({
        page,
      }) => {
        const trains = { past: 8, more: 5, many: 400, lands: 1, landers: 0 };
        for (const down of [0, 260]) {
          const river = await open(page, width, height);
          if (down) await scrollTo(river, down);
          let count = 0;
          for (const late of order)
            await stays(page, late, (count += trains[late as keyof typeof trains]));
        }
      });

    test('drawn for the first time with its past, the now line is where it is without one', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      const { from } = await during(page, 'again');
      await during(page, 'past');
      await during(page, 'more');
      // The river is a new element, with 13 landed trains from its first frame.
      const { moved, from: before } = await during(page, 'again');
      await expect(rows(river)).toHaveCount(13);
      expect(Math.abs(before - from)).toBeLessThanOrEqual(1);
      expect(moved).toBeLessThanOrEqual(1);
    });

    test('drawn for the first time with its landers, it starts at its head line, with no empty room above, and its now line stands where it does with a past', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      const head = () =>
        river
          .locator('.bx-rv-past-head')
          .evaluate(
            (el) =>
              el.getBoundingClientRect().top -
              el.closest('.bx-rv-scroll')!.getBoundingClientRect().top,
          );
      await during(page, 'landers');
      await during(page, 'again');
      const line = () =>
        river
          .locator(NOW)
          .evaluate(
            (el) =>
              el.getBoundingClientRect().top -
              el.closest('.bx-rv-scroll')!.getBoundingClientRect().top,
          );
      const start = await head();
      const now = await line();
      expect(start).toBeGreaterThanOrEqual(0);
      expect(start).toBeLessThanOrEqual(12);
      await during(page, 'past');
      await during(page, 'more');
      await during(page, 'again');
      await expect(rows(river)).toHaveCount(13);
      expect(Math.abs((await line()) - now)).toBeLessThanOrEqual(1);
    });

    test('the reader at the very top keeps the row they read, and the now line in view, as older days arrive', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      await during(page, 'past');
      await scrollTo(river, 0);
      expect(await area(river).evaluate((el) => el.scrollTop)).toBe(0);
      await stays(page, 'more', 13, '[data-train-id="late-6"]');
      await scrollTo(river, 0);
      await stays(page, 'many', 413, '[data-train-id="late-1"]');
      // A river that shows all it has, its now line too: that line stays.
      const whole = await open(page, width, height, 'none');
      await during(page, 'past');
      await scrollTo(whole, 0);
      await scrollTo(whole, 0);
      await stays(page, 'more', 13);
    });

    test('a train lands and the landers go, also with nothing above to scroll: the now line stays', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      await during(page, 'landers');
      await during(page, 'again');
      await scrollTo(river, 0);
      expect(await area(river).evaluate((el) => el.scrollTop)).toBe(0);
      const at = await river
        .locator(NOW)
        .evaluate(
          (el) =>
            el.getBoundingClientRect().top -
            el.closest('.bx-rv-scroll')!.getBoundingClientRect().top,
        );
      // With the now line further down than the area is high, bring it into view.
      if (at > 380) await scrollTo(river, at - 300);
      await stays(page, 'lands', 1);
      await stays(page, 'landers', 1);
      await stays(page, 'past', 9);
      await stays(page, 'landers', 9);
    });

    test('an area with room to spare, and one with no height of its own: the now line stays, with no empty gap', async ({
      page,
    }) => {
      for (const room of [`${height - 90}px`, '2000px', 'none']) {
        const river = await open(page, width, height, room);
        const gap = () =>
          area(river).evaluate(
            (el) =>
              el.getBoundingClientRect().bottom -
              el.querySelector('.bx-rv')!.getBoundingClientRect().bottom,
          );
        const before = Math.max(await gap(), 0);
        await stays(page, 'landers', 0);
        await stays(page, 'past', 8);
        await stays(page, 'more', 13);
        expect(await gap(), room).toBeLessThanOrEqual(before + 1);
        // The reader scrolls up to what arrived: the area takes the room it has again.
        await scrollTo(river, 0);
        await scrollTo(river, 0);
        expect(await gap(), room).toBeLessThanOrEqual(1);
        if (!room.startsWith(`${height - 90}`))
          expect(
            await area(river).evaluate((el) => el.scrollHeight - el.clientHeight),
          ).toBeLessThan(2);
      }
    });

    test('a landed train opens and closes under a still pointer: neither its row nor the now line moves', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      await during(page, 'past');
      await during(page, 'more');
      /** Clicks where the pointer is, and gives how far the row and the now line moved at any frame after it. */
      const click = async (id: string) => {
        const seen = river.evaluate(async (el, id) => {
          const row = el.querySelector(`[data-train-id="${id}"] button`)!;
          const now = el.querySelector('.bx-rv-now')!;
          const top = () => [row.getBoundingClientRect().top, now.getBoundingClientRect().top];
          const [y, line] = top() as [number, number];
          let moved = 0;
          let line2 = 0;
          for (let i = 0; i < 40; i++) {
            await new Promise((done) => requestAnimationFrame(done));
            await new Promise((done) => setTimeout(done));
            moved = Math.max(moved, Math.abs(top()[0]! - y));
            line2 = Math.max(line2, Math.abs(top()[1]! - line));
          }
          return { row: moved, now: line2 };
        }, id);
        await page.mouse.down();
        await page.mouse.up();
        return seen;
      };
      const twice = async (id: string) => {
        const row = river.locator(`[data-train-id="${id}"] button.bx-rv-past-row`);
        const box = (await row.boundingBox())!;
        expect(box.y, `${id} is in view`).toBeGreaterThanOrEqual(
          (await area(river).boundingBox())!.y,
        );
        await page.mouse.move(box.x + 40, box.y + box.height / 2);
        const size = async () =>
          (await river.locator(`[data-train-id="${id}"]`).boundingBox())!.height;
        const folded = await size();
        for (const open of ['true', 'false']) {
          const { row: moved, now } = await click(id);
          await expect(row, `${id} open: ${open}`).toHaveAttribute('aria-expanded', open);
          // Its chevron turns to what it opened, above: the row at the very top shows it too.
          const path = open === 'true' ? 'M6 15l6-6 6 6' : 'M9 6l6 6-6 6';
          await expect(row.locator(`bx-icon path[d="${path}"]`)).toBeVisible();
          await expect(row.locator('bx-icon')).toBeInViewport();
          if (open === 'true') expect(await size()).toBeGreaterThan(folded + 10);
          expect(moved, `${id}'s row`).toBeLessThanOrEqual(1);
          expect(now, 'the now line').toBeLessThanOrEqual(1);
        }
      };
      // A little up: the last train and the now line are both in view.
      await area(river).evaluate((el) => (el.scrollTop -= 170));
      await page.waitForTimeout(150);
      await expect(river.locator(NOW)).toBeInViewport();
      await twice('late-13');
      // At the river's very top, with the now line away under the area.
      await river.evaluate((el) =>
        (el as HTMLElement).style.setProperty('--bx-river-max-height', '200px'),
      );
      await scrollTo(river, 0);
      await expect(river.locator('.bx-rv-nowbtn')).toBeVisible();
      await twice('late-1');
    });

    test('landers that go while the now line is out of view never leave the river blank: it comes back into view', async ({
      page,
    }) => {
      for (const landed of [0, 1]) {
        const river = await open(page, width, height);
        await during(page, 'landers');
        if (landed) await during(page, 'lands');
        await river.evaluate((el) =>
          (el as HTMLElement).style.setProperty('--bx-river-max-height', '200px'),
        );
        // The reader looks at the landers, a little under the river's top.
        await scrollTo(river, 0);
        await scrollTo(river, landed ? 90 : 20);
        await expect(river.locator('.bx-rv-nowbtn')).toBeVisible();
        const { grew } = await during(page, 'landers');
        expect(grew).toBeLessThan(-100);
        const view = await area(river).evaluate((el) => {
          const frame = el.getBoundingClientRect();
          const now = el.querySelector('.bx-rv-now')!.getBoundingClientRect();
          return {
            above: el.querySelector('.bx-rv')!.getBoundingClientRect().top - frame.top,
            now: now.top >= frame.top && now.bottom <= frame.bottom,
          };
        });
        expect(view.now, `${landed} landed: the now line in view`).toBe(true);
        expect(view.above, `${landed} landed: empty room above`).toBeLessThanOrEqual(1);
        await expect(river.locator('.bx-rv-nowbtn')).toHaveCount(0);
      }
    });

    // B-096-T05: WebKit draws the river once the reader rests, but the host's landing board goes at once: its gap goes
    // with the river's own drawing, 200 ms later. Pressed in the scroll's own event, it always goes in those two steps.
    test('landers that go in the moment of a scroll leave no empty room above either', async ({
      page,
    }) => {
      for (const landed of [0, 1]) {
        const river = await open(page, width, height);
        await during(page, 'landers');
        if (landed) await during(page, 'lands');
        await river.evaluate((el) =>
          (el as HTMLElement).style.setProperty('--bx-river-max-height', '200px'),
        );
        await scrollTo(river, 0);
        await page.waitForTimeout(400);
        await area(river).evaluate(
          (el, top) =>
            new Promise<void>((done) => {
              const press = () => {
                document
                  .querySelector<HTMLElement>(
                    'section[data-bx-theme="base"] [data-late="landers"]',
                  )!
                  .click();
                done();
              };
              el.addEventListener('scroll', press, { once: true });
              el.scrollTop = top;
            }),
          landed ? 90 : 20,
        );
        await page.waitForTimeout(700);
        const view = await area(river).evaluate((el) => {
          const frame = el.getBoundingClientRect();
          const now = el.querySelector('.bx-rv-now')!.getBoundingClientRect();
          return {
            above: el.querySelector('.bx-rv')!.getBoundingClientRect().top - frame.top,
            now: now.top >= frame.top && now.bottom <= frame.bottom,
          };
        });
        expect(view.now, `${landed} landed: the now line in view`).toBe(true);
        expect(view.above, `${landed} landed: empty room above`).toBeLessThanOrEqual(1);
      }
    });

    test('the focus in the past stays on its row, and the row in its place', async ({ page }) => {
      const river = await open(page, width, height);
      await during(page, 'past');
      const row = river.locator('[data-train-id="late-7"] button');
      await row.focus();
      await page.waitForTimeout(150);
      await expect(row).toBeInViewport();
      await stays(page, 'more', 13, '[data-train-id="late-7"]');
      await stays(page, 'many', 413, '[data-train-id="late-7"]');
      await expect(row).toBeFocused();
    });

    test('a drag under way goes on from the same place, also one that has passed the top', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      await during(page, 'past');
      const y = async () => (await river.locator(NOW).boundingBox())!.y;
      // From the now line, which is no control.
      const head = (await river.locator(NOW).boundingBox())!;
      const x = head.x + head.width - 6;
      const from = head.y + head.height / 2;
      await page.mouse.move(x, from);
      await page.mouse.down();
      await page.mouse.move(x, from + 20);
      await page.mouse.move(x, from + 40);
      await expect(area(river)).toHaveAttribute('data-panning', '');
      await stays(page, 'landers', 8);
      let before = await y();
      await page.mouse.move(x, from + 60);
      expect(Math.abs((await y()) - before - 20)).toBeLessThanOrEqual(1);
      // Far past the top: what lies beyond it is no scroll owed to the reader.
      await page.mouse.move(x, from + 2500);
      await page.waitForTimeout(100);
      expect(await area(river).evaluate((el) => el.scrollTop)).toBe(0);
      await stays(page, 'more', 13, '[data-train-id="late-6"]');
      before = (await river.locator('[data-train-id="late-6"]').boundingBox())!.y;
      await page.mouse.move(x, from + 2510);
      const after = (await river.locator('[data-train-id="late-6"]').boundingBox())!.y;
      expect(Math.abs(after - before - 10)).toBeLessThanOrEqual(1);
      await page.mouse.up();
    });

    test('a wheel scroll under way is not thrown back or forward as the past arrives', async ({
      page,
    }) => {
      const river = await open(page, width, height);
      await during(page, 'past');
      await area(river).hover();
      const frames = page.evaluate(async () => {
        const root = document.querySelector('section[data-bx-theme="base"]')!;
        const area = root.querySelector('[data-testid="river-late"] .bx-rv-scroll')!;
        const top = () =>
          area.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
          area.getBoundingClientRect().top;
        const seen = [top()];
        let pressed = false;
        for (let i = 0; i < 60; i++) {
          await new Promise((done) => requestAnimationFrame(done));
          await new Promise((done) => setTimeout(done));
          seen.push(top());
          if (!pressed && seen.at(-1)! > seen[0]! + 5) {
            pressed = true;
            root.querySelector<HTMLElement>('[data-late="more"]')!.click();
          }
        }
        return seen;
      });
      await page.mouse.wheel(0, -120);
      const seen = await frames;
      await expect(rows(river)).toHaveCount(13);
      expect(seen.at(-1)!).toBeGreaterThan(seen[0]! + 5);
      expect(Math.max(...seen)).toBeLessThanOrEqual(seen[0]! + 121);
      for (const [i, y] of seen.slice(1).entries())
        expect(y, `frame ${i}`).toBeGreaterThanOrEqual(seen[i]! - 1);
    });
  });
