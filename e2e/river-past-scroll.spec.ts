import { expect, test, type Page } from '@playwright/test';
import { openTheme } from './open-theme';

/**
 * B-096-T03: the past arrives while the reader scrolls. WebKit scrolls on a thread of its own and has no scroll
 * anchoring: a scroll position set at that moment threw the reader far up. Every painted frame is read, in Chromium
 * and in WebKit.
 */
const SIZES = [
  [1440, 900],
  [390, 844],
] as const;
/** One wheel step, and how many of them. */
const STEP = 10;
/** How long after the past arrived, in ms, the page gets busy: as the river's own wait ends. */
const BUSY_FROM = 140;

async function open(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await openTheme(page, 'base', 'river-landing-board');
  const river = page.locator('section[data-bx-theme="base"] [data-testid="river-late"]');
  await river.scrollIntoViewIfNeeded();
  await expect(river.locator('[data-zone="running"] bx-batch-band').first()).toBeVisible();
  await page.waitForTimeout(400);
  await river.locator('.bx-rv-scroll').hover();
}

/**
 * Scrolls `steps` wheel steps down and presses the example's button `late` after `before` of them; `busy`: how long, in
 * ms, the page then does nothing else, as on a slow machine, with the wheel step sent in the middle of it.
 */
async function scrollAs(page: Page, late: string, steps: number, before: number, busy = 0) {
  await page.evaluate(() => {
    const river = document.querySelector(
      'section[data-bx-theme="base"] [data-testid="river-late"]',
    )!;
    const area = river.querySelector('.bx-rv-scroll')!;
    const seen: number[] = [];
    let on = true;
    const read = () => {
      seen.push(
        river.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
          area.getBoundingClientRect().top,
      );
      if (on) requestAnimationFrame(() => setTimeout(read));
    };
    read();
    Object.assign(window, { stopReading: () => ((on = false), seen) });
  });
  const rows = page.locator(
    'section[data-bx-theme="base"] [data-testid="river-late"] button.bx-rv-past-row',
  );
  const had = await rows.count();
  for (let i = 0; i <= steps; i++) {
    const wheel = i < steps && !busy ? page.mouse.wheel(0, STEP) : null;
    if (i === before)
      await page.evaluate(
        ([late, busy, BUSY_FROM]) => {
          document
            .querySelector<HTMLElement>(`section[data-bx-theme="base"] [data-late="${late}"]`)!
            .click();
          if (busy)
            setTimeout(() => {
              const end = performance.now() + busy;
              while (performance.now() < end);
            }, BUSY_FROM);
        },
        [late, busy, BUSY_FROM] as const,
      );
    if (busy && i < steps) {
      await new Promise((done) => setTimeout(done, BUSY_FROM + busy / 2));
      await page.mouse.wheel(0, STEP);
    }
    await wheel;
  }
  // What was put off until the reader rests is done.
  await page.waitForTimeout(900);
  const seen = await page.evaluate(() =>
    (window as unknown as { stopReading: () => number[] }).stopReading(),
  );
  return {
    arrived: (await rows.count()) - had,
    up: Math.max(...seen) - seen[0]!,
    down: seen[0]! - Math.min(...seen),
    end: seen[0]! - seen.at(-1)!,
  };
}

for (const [width, height] of SIZES)
  test.describe(`the past arrives under a wheel at ${width} px (B-096-T03)`, () => {
    for (const [what, first, late, count] of [
      ['the first load of 400 trains', null, 'many', 400],
      ['a refresh with one train more', 'past', 'lands', 1],
    ] as const)
      for (const steps of [1, 12])
        test(`${what}, ${steps === 1 ? 'one step' : 'scrolling on'}: the river goes as far as the wheel, at every frame`, async ({
          page,
          browserName,
        }) => {
          // The moment differs from run to run.
          for (const before of steps === 1 ? [0, 0, 0, 1] : [2, 5, 8]) {
            await open(page, width, height);
            if (first) {
              await page
                .locator(`section[data-bx-theme="base"] [data-late="${first}"]`)
                .evaluate((b) => (b as HTMLElement).click());
              await page.waitForTimeout(900);
            }
            const { arrived, up, down, end } = await scrollAs(page, late, steps, before);
            expect(arrived).toBe(count);
            const far = steps * STEP;
            expect(up, `after ${before}: up`).toBeLessThanOrEqual(1);
            expect(down, `after ${before}: down`).toBeLessThanOrEqual(far + 1);
            // WebKit may lose a step sent in the very moment of the drawing; it never jumps.
            const lost = browserName === 'webkit' && before === 0 && Math.abs(end) <= 1;
            if (!lost)
              expect(Math.abs(end - far), `after ${before}: at the end`).toBeLessThanOrEqual(1);
          }
        });

    test('a page too busy to see the wheel as the past arrives: the river goes as far as the wheel, at every frame', async ({
      page,
    }) => {
      for (const busy of [150, 250, 400]) {
        await open(page, width, height);
        const { arrived, up, down, end } = await scrollAs(page, 'many', 1, 0, busy);
        expect(arrived).toBe(400);
        expect.soft(up, `busy ${busy}: up`).toBeLessThanOrEqual(1);
        expect.soft(down, `busy ${busy}: down`).toBeLessThanOrEqual(STEP + 1);
        expect.soft(Math.abs(end - STEP), `busy ${busy}: at the end`).toBeLessThanOrEqual(1);
      }
    });

    // WebKit has scrolled, and the page has yet to hear of it, as the river's wait ends.
    // A test per moment: ten pages opened in one ran past CI's 120 s.
    for (const end of [140, 180, 200, 210, 230])
      test(`a wheel step the page hears of late, ${end} ms after a refresh: the river goes as far as the wheel`, async ({
        page,
      }) => {
        const went: number[] = [];
        for (const busy of [35, 70]) {
          await open(page, width, height);
          const from = end - busy;
          await page.evaluate(
            async ([from, busy]) => {
              const press = (late: string) =>
                document
                  .querySelector<HTMLElement>(
                    `section[data-bx-theme="base"] [data-late="${late}"]`,
                  )!
                  .click();
              press('past');
              await new Promise((done) => setTimeout(done, 900));
              const area = document.querySelector(
                'section[data-bx-theme="base"] [data-testid="river-late"] .bx-rv-scroll',
              )!;
              const now = () =>
                area.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
                area.getBoundingClientRect().top;
              const start = now();
              Object.assign(window, { went: () => start - now() });
              press('lands');
              setTimeout(() => {
                const until = performance.now() + busy!;
                while (performance.now() < until);
              }, from);
            },
            [from, busy],
          );
          await page.waitForTimeout(from - 25);
          await page.mouse.wheel(0, STEP);
          await page.waitForTimeout(900);
          went.push(
            Math.round(
              await page.evaluate(() => (window as unknown as { went: () => number }).went()),
            ),
          );
        }
        for (const by of went) expect(Math.abs(by - STEP), `${went}`).toBeLessThanOrEqual(1);
      });

    // Made-up pointer events, sent in the page, so that they and what arrives keep their order.
    test('a drag that begins just after the past arrived, and one under way as it arrives: the river goes as far as the pointer', async ({
      page,
    }) => {
      await open(page, width, height);
      for (const [late, drag] of [
        ['past', 'after'],
        ['many', 'after'],
        ['lands', 'before'],
      ] as const) {
        const { moves, last } = await page.evaluate(
          async ([late, drag]) => {
            const root = 'section[data-bx-theme="base"]';
            const area = document.querySelector<HTMLElement>(
              `${root} [data-testid="river-late"] .bx-rv-scroll`,
            )!;
            const now = area.querySelector('.bx-rv-now')!;
            area.setPointerCapture = () => {};
            const y = () => now.getBoundingClientRect().top - area.getBoundingClientRect().top;
            const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
            const from = now.getBoundingClientRect().top + 4;
            const send = (type: string, by: number) =>
              now.dispatchEvent(
                new PointerEvent(type, {
                  bubbles: true,
                  pointerId: 7,
                  pointerType: 'mouse',
                  button: type === 'pointermove' ? -1 : 0,
                  clientX: area.getBoundingClientRect().right - 40,
                  clientY: from + by,
                }),
              );
            const arrive = () =>
              document.querySelector<HTMLElement>(`${root} [data-late="${late}"]`)!.click();
            const start = y();
            const moves: number[] = [];
            const move = async (by: number, ms: number) => {
              send('pointermove', by);
              await wait(ms);
              moves.push(Math.round(y() - start - by));
            };
            if (drag === 'after') {
              arrive();
              await wait(40);
              send('pointerdown', 0);
            } else {
              send('pointerdown', 0);
              await move(-10, 40);
              arrive();
            }
            await move(-20, 40);
            await move(-30, 500);
            await move(-40, 40);
            await move(-20, 40);
            send('pointerup', -20);
            await wait(500);
            const last = Math.round(y() - start + 20);
            return { moves, last };
          },
          [late, drag] as const,
        );
        expect
          .soft(Math.max(...[...moves, last].map(Math.abs)), `${late}: ${[...moves, last]}`)
          .toBeLessThanOrEqual(1);
      }
    });

    test('a wheel step up just after a refresh has settled: the river goes as far as the wheel', async ({
      page,
    }) => {
      const ends: number[] = [];
      for (const after of [0, 30, 60]) {
        await open(page, width, height);
        await page.locator('section[data-bx-theme="base"] [data-late="past"]').click();
        await page.waitForTimeout(900);
        const area = page.locator(
          'section[data-bx-theme="base"] [data-testid="river-late"] .bx-rv-scroll',
        );
        await area.hover();
        const y = () =>
          area.evaluate(
            (a) =>
              a.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
              a.getBoundingClientRect().top,
          );
        const start = await y();
        // Until the river's own scroll step.
        await area.evaluate((a) => {
          const from = a.scrollTop;
          document
            .querySelector<HTMLElement>('section[data-bx-theme="base"] [data-late="lands"]')!
            .click();
          return new Promise<void>((done) => {
            const look = () => (a.scrollTop > from ? done() : requestAnimationFrame(look));
            look();
          });
        });
        await page.waitForTimeout(after);
        await page.mouse.wheel(0, -100);
        await page.waitForTimeout(600);
        ends.push(Math.round((await y()) - start));
      }
      for (const end of ends) expect(Math.abs(end - 100), `${ends}`).toBeLessThanOrEqual(1);
    });

    test('after a drawing, a wheel that scrolls on from the old place is taken along once, and a reader who means to go there stays there', async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== 'webkit', 'Only WebKit scrolls on from the old place (Safari 18).');
      const went: Record<string, number> = {};
      for (const how of ['wheel', 'jump', 'wheel, then key', 'twice']) {
        await open(page, width, height);
        await page.locator('section[data-bx-theme="base"] [data-late="past"]').click();
        await page.waitForTimeout(900);
        went[how] = await page.evaluate(async (how) => {
          const root = 'section[data-bx-theme="base"]';
          const area = document.querySelector(`${root} [data-testid="river-late"] .bx-rv-scroll`)!;
          const frames = async (n: number) => {
            for (; n; n--) await new Promise((done) => requestAnimationFrame(done));
          };
          const from = area.scrollTop;
          document.querySelector<HTMLElement>(`${root} [data-late="lands"]`)!.click();
          while (area.scrollTop <= from) await frames(1);
          const to = area.scrollTop;
          const old = async () => {
            area.scrollTop = from + 10;
            await frames(3);
          };
          const wheel = () => area.dispatchEvent(new WheelEvent('wheel', { deltaY: 10 }));
          if (how !== 'jump') wheel();
          if (how.endsWith('key'))
            area.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
          await old();
          if (how === 'twice') {
            wheel();
            await old();
          }
          await new Promise((done) => setTimeout(done, 600));
          // 1: taken along with the drawing; 0: at the old place.
          return Math.round(((area.scrollTop - from - 10) / (to - from)) * 100) / 100;
        }, how);
      }
      expect(went).toEqual({ wheel: 1, jump: 0, 'wheel, then key': 0, twice: 0 });
    });

    test('a finger whose row is drawn away: what arrived is drawn once it has lifted', async ({
      page,
    }) => {
      await open(page, width, height);
      await page.locator('section[data-bx-theme="base"] [data-late="past"]').click();
      await page.waitForTimeout(900);
      const drawn = await page.evaluate(async () => {
        const root = 'section[data-bx-theme="base"]';
        const river = document.querySelector<HTMLElement>(
          `${root} [data-testid="river-late"] .bx-rv`,
        )!;
        const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
        const touch = (el: Element, type: string, fingers: number) =>
          el.dispatchEvent(
            Object.assign(new Event(type, { bubbles: true }), { touches: Array(fingers) }),
          );
        const row = river.querySelector('.bx-rv-now')!.appendChild(document.createElement('span'));
        touch(row, 'touchstart', 1);
        document.querySelector<HTMLElement>(`${root} [data-late="many"]`)!.click();
        await wait(600);
        row.remove();
        touch(row, 'touchend', 0);
        await wait(900);
        return river.querySelectorAll('button.bx-rv-past-row').length;
      });
      expect(drawn).toBeGreaterThanOrEqual(400);
    });

    test('a thumb that rests beside the river and lifts after the finger on it: what arrived is drawn', async ({
      page,
    }) => {
      await open(page, width, height);
      await page.locator('section[data-bx-theme="base"] [data-late="past"]').click();
      await page.waitForTimeout(900);
      const drawn = await page.evaluate(async () => {
        const root = 'section[data-bx-theme="base"]';
        const river = document.querySelector<HTMLElement>(
          `${root} [data-testid="river-late"] .bx-rv`,
        )!;
        const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
        const thumb = { identifier: 1, target: document.body };
        const finger = { identifier: 2, target: river.querySelector('.bx-rv-now')! };
        const touch = (type: string, by: typeof thumb | typeof finger, touches: object[]) =>
          by.target.dispatchEvent(
            Object.assign(new Event(type, { bubbles: true }), { touches, changedTouches: [by] }),
          );
        touch('touchstart', thumb, [thumb]);
        touch('touchstart', finger, [thumb, finger]);
        document.querySelector<HTMLElement>(`${root} [data-late="many"]`)!.click();
        await wait(100);
        touch('touchend', finger, [thumb]);
        await wait(100);
        touch('touchend', thumb, []);
        await wait(900);
        return river.querySelectorAll('button.bx-rv-past-row').length;
      });
      expect(drawn).toBeGreaterThanOrEqual(400);
    });

    test('a drag whose release is lost ends, and what arrived is drawn', async ({ page }) => {
      for (const how of ['a move with no button', 'the capture is lost', 'the window is left']) {
        await open(page, width, height);
        const { began, drags, drawn } = await page.evaluate(async (how) => {
          const root = 'section[data-bx-theme="base"]';
          const area = document.querySelector<HTMLElement>(
            `${root} [data-testid="river-late"] .bx-rv-scroll`,
          )!;
          area.setPointerCapture = () => {};
          const now = area.querySelector('.bx-rv-now')!;
          const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
          const { right } = area.getBoundingClientRect();
          const y = now.getBoundingClientRect().top + 4;
          const send = (type: string, by: number, buttons: number) =>
            now.dispatchEvent(
              new PointerEvent(type, {
                bubbles: true,
                pointerId: 7,
                pointerType: 'mouse',
                button: type === 'pointerdown' ? 0 : -1,
                buttons,
                clientX: right - 40,
                clientY: y + by,
              }),
            );
          send('pointerdown', 0, 1);
          send('pointermove', -10, 1);
          await wait(100);
          const began = area.hasAttribute('data-panning');
          document.querySelector<HTMLElement>(`${root} [data-late="many"]`)!.click();
          if (how === 'a move with no button') send('pointermove', -10, 0);
          else if (how === 'the capture is lost') send('lostpointercapture', -10, 0);
          else window.dispatchEvent(new Event('blur'));
          await wait(900);
          return {
            began,
            drags: area.hasAttribute('data-panning'),
            drawn: area.querySelectorAll('button.bx-rv-past-row').length,
          };
        }, how);
        expect(began, how).toBe(true);
        expect.soft(drags, `${how}: still dragged`).toBe(false);
        expect.soft(drawn, how).toBeGreaterThanOrEqual(400);
      }
    });

    test("a line's words go as the river begins to scroll", async ({ page }) => {
      await open(page, width, height);
      const tip = page.locator(
        'section[data-bx-theme="base"] [data-testid="river-late"] .bx-rv-tip:popover-open',
      );
      await page.evaluate(() => {
        const area = document.querySelector(
          'section[data-bx-theme="base"] [data-testid="river-late"] .bx-rv-scroll',
        )!;
        const seen = area.getBoundingClientRect();
        for (const hit of area.querySelectorAll<SVGPathElement>('[data-line] .bx-wg-hit')) {
          const at = hit
            .getPointAtLength(hit.getTotalLength() / 2)
            .matrixTransform(hit.getScreenCTM()!);
          if (at.y < seen.top + 20 || at.y > seen.bottom - 20) continue;
          const over = { bubbles: true, pointerType: 'mouse', clientX: at.x, clientY: at.y };
          hit.dispatchEvent(new PointerEvent('pointermove', over));
          break;
        }
        const w = window as unknown as { open: Promise<number> };
        w.open = new Promise((done) =>
          area.addEventListener(
            'scroll',
            () =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() =>
                  done(area.querySelectorAll('.bx-rv-tip:popover-open').length),
                ),
              ),
            { once: true },
          ),
        );
      });
      await expect(tip).toHaveCount(1);
      await page.mouse.wheel(0, STEP);
      expect(await page.evaluate(() => (window as unknown as { open: Promise<number> }).open)).toBe(
        0,
      );
    });
  });
