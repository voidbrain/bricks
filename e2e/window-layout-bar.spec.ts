import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { THEMES, THEME_COMBINATIONS } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-095: the catalogue's windows with a terminal, state and actions. */
const demoOf = (page: Page, theme: string) =>
  page.locator(`section[data-bx-theme="${theme}"] [data-testid="window-layout-bar"]`);
const winOf = (demo: Locator, id: string) => demo.locator(`.bx-wl-window[data-window-id="${id}"]`);

/** Every window's box, and its title's and body's. */
const boxes = (demo: Locator) =>
  demo.locator('.bx-wl-window, .bx-wl-title, .bx-wl-name, .bx-wl-body').evaluateAll((all) =>
    all.map((el) => {
      const r = el.getBoundingClientRect();
      return [r.x, r.y, r.width, r.height].join(' ');
    }),
  );

const axe = async (page: Page, theme: string) => {
  const results = await new AxeBuilder({ page })
    .include(`section[data-bx-theme="${theme}"] [data-testid="window-layout-bar"]`)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
};

/** The contrast of two computed colours; `background-color` composites through parents. */
const contrast = (el: Locator, color: string, ground: string) =>
  el.evaluate(
    (node, [a, b]) => {
      type Colour = [number, number, number, number];
      const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const read = (css: string): Colour => {
        c.clearRect(0, 0, 1, 1);
        c.fillStyle = css;
        c.fillRect(0, 0, 1, 1);
        const [r, g, bl, al] = c.getImageData(0, 0, 1, 1).data;
        return [r!, g!, bl!, al! / 255];
      };
      const over = (top: Colour, under: Colour): Colour => [
        top[0] * top[3] + under[0] * (1 - top[3]),
        top[1] * top[3] + under[1] * (1 - top[3]),
        top[2] * top[3] + under[2] * (1 - top[3]),
        1,
      ];
      const groundOf = (e: Element | null): Colour => {
        if (!e) return [255, 255, 255, 1];
        const own = read(getComputedStyle(e).backgroundColor);
        return own[3] === 1 ? own : over(own, groundOf(e.parentElement));
      };
      const light = (col: Colour) => {
        const [r, g, bl] = col.slice(0, 3).map((v) => {
          const s = v / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
      };
      const style = getComputedStyle(node);
      const back = b === 'background-color' ? groundOf(node) : read(style.getPropertyValue(b!));
      const fore = over(read(style.getPropertyValue(a!)), back);
      const [x, y] = [light(fore), light(back)];
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    },
    [color, ground],
  );

for (const mode of ['light', 'dark'] as const)
  test(`F-095-T04: the window with the terminal's focus is marked, and nothing moves, in every theme (${mode}) @one-theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const theme of THEMES) {
      await openTheme(page, theme, 'window-layout');
      const demo = demoOf(page, theme);
      await page
        .locator(`section[data-bx-theme="${theme}"]`)
        .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      await demo.scrollIntoViewIfNeeded();
      await expect(demo.locator('.xterm-screen')).toBeVisible();
      await expect(demo.locator('.bx-wl-frame')).toHaveCount(0);
      const atRest = await boxes(demo);
      const plain = await winOf(demo, 'notes')
        .locator('.bx-wl-title')
        .evaluate((el) => getComputedStyle(el).color);
      await demo.locator('.xterm-screen').click();
      await expect(demo.locator('.xterm-helper-textarea')).toBeFocused();
      await expect(winOf(demo, 'agent')).toHaveAttribute('aria-current', 'true');
      expect(await boxes(demo), theme).toEqual(atRest);
      // The frame lies on the window's own box, is 2 px thick and lets the pointer through.
      const frame = demo.locator('.bx-wl-frame');
      expect(await frame.boundingBox(), theme).toEqual(await winOf(demo, 'agent').boundingBox());
      await expect(frame).toHaveCSS('border-top-width', '2px');
      await expect(frame).toHaveCSS('pointer-events', 'none');
      // The terminal's own ring would be cut off by the window's edges.
      await expect(demo.locator('bx-terminal')).toHaveCSS('outline-style', 'none');
      const title = (id: string) => winOf(demo, id).locator('.bx-wl-title');
      await expect(title('agent')).toHaveCSS('color', plain);
      expect(await title('notes').evaluate((el) => getComputedStyle(el).color)).not.toBe(plain);
      expect(await contrast(frame, 'border-top-color', '--bx-surface-raised')).toBeGreaterThan(3);
      expect(
        await contrast(title('agent'), 'color', 'background-color'),
        theme,
      ).toBeGreaterThanOrEqual(4.5);
      expect(await axe(page, theme), theme).toEqual([]);
      // Another window: again nothing moves.
      await winOf(demo, 'notes').locator('.bx-wl-body').click();
      await expect(winOf(demo, 'notes')).toHaveAttribute('aria-current', 'true');
      expect(await boxes(demo), theme).toEqual(atRest);
      expect(await axe(page, theme), `${theme}, notes active`).toEqual([]);
    }
  });

test('F-095-T08: an outlined neutral badge keeps at least 4.8:1 on active and inactive title bars in every theme, mode and accent @one-theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'variant', 'window-layout');
  const preview = page.locator('[data-testid="variant-preview"]');
  const demo = preview.locator('[data-testid="window-layout-bar"]');
  const badge = winOf(demo, 'notes').locator('bx-badge .bx-badge');
  const activeTitle = winOf(demo, 'notes').locator('.bx-wl-title');
  const inactiveTitle = winOf(demo, 'agent').locator('.bx-wl-title');
  await demo.scrollIntoViewIfNeeded();
  await expect(badge).toBeVisible();

  const check = async (active: boolean) => {
    const target = winOf(demo, active ? 'notes' : 'agent');
    await target.locator('.bx-wl-name').click();
    await expect(target).toHaveAttribute('aria-current', 'true');
    const failures: string[] = [];
    for (const { theme, mode, accent } of THEME_COMBINATIONS) {
      const at = `${theme}·${mode}·${accent}`;
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await page.selectOption('#variant-accent', accent);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-mode', mode);
      await expect(preview).toHaveAttribute('data-bx-accent', accent);
      await preview.evaluate((el) =>
        Promise.all(
          el
            .getAnimations({ subtree: true })
            .filter((a) => a instanceof CSSTransition)
            .map((a) => a.finished.catch(() => undefined)),
        ),
      );
      const ratio = await contrast(badge, 'color', 'background-color');
      const state = active ? 'active' : 'inactive';
      if (ratio < 4.8) failures.push(`${at} ${state}: ${ratio.toFixed(2)}`);
      if (active) {
        const [on, off] = await Promise.all([
          activeTitle.evaluate((el) => getComputedStyle(el).backgroundColor),
          inactiveTitle.evaluate((el) => getComputedStyle(el).backgroundColor),
        ]);
        if (on === off) failures.push(`${at}: active and inactive title bars match`);
      } else {
        const bg = await badge.evaluate((el) => getComputedStyle(el).backgroundColor);
        if (bg !== 'rgba(0, 0, 0, 0)') failures.push(`${at} inactive badge bg: ${bg}`);
      }
    }
    expect(failures).toEqual([]);
  };

  await check(true);
  await check(false);
});

test("F-095-T04: the keyboard's ring stands inside the frame, and forced colours keep the frame", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  await winOf(demo, 'notes').locator('.bx-wl-body').click();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await winOf(demo, 'notes').focus();
  await page.keyboard.press('Alt');
  const frame = demo.locator('.bx-wl-frame');
  await expect(frame).toHaveCSS('outline-style', 'solid');
  // 2 px of frame, 2 px of gap, then the ring.
  const [offset, width] = await frame.evaluate((el) => {
    const s = getComputedStyle(el);
    return [parseFloat(s.outlineOffset), parseFloat(s.outlineWidth)];
  });
  expect(-offset! - width!).toBe(4);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(frame).toHaveCSS('border-top-width', '2px');
  await expect(frame).toHaveCSS('border-top-style', 'solid');
});

test('F-095-T02: in a narrow window the message is cut first, then the title; badge and buttons always show', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  const win = winOf(demo, 'agent');
  const cut = () =>
    win.evaluate((el) => {
      const isCut = (s: string) => {
        const part = el.querySelector<HTMLElement>(s)!;
        return part.scrollWidth > part.clientWidth;
      };
      const right = el.getBoundingClientRect().right;
      const inside = (s: string) => {
        const r = el.querySelector(s)!.getBoundingClientRect();
        return r.width > 0 && r.right <= right;
      };
      return {
        message: isCut('[bxWindowMessage]'),
        title: isCut('.bx-wl-name'),
        badge: inside('.bx-wl-state bx-badge'),
        close: inside('.bx-wl-actions bx-icon-button'),
      };
    });
  const width = (px: number) => win.evaluate((el, w) => (el.style.width = `${w}px`), px);
  await width(700);
  expect(await cut()).toEqual({ message: false, title: false, badge: true, close: true });
  await width(330);
  expect(await cut()).toEqual({ message: true, title: false, badge: true, close: true });
  await width(200);
  expect(await cut()).toEqual({ message: true, title: true, badge: true, close: true });
});

test('F-095-T02: closing by keyboard gives the focus to the next window', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  await winOf(demo, 'agent').getByRole('button', { name: 'Close' }).focus();
  await page.keyboard.press('Enter');
  await expect(winOf(demo, 'agent')).toHaveCount(0);
  await expect(winOf(demo, 'editor')).toBeFocused();
  await expect(winOf(demo, 'editor')).toHaveAttribute('aria-current', 'true');
});

test('F-095-T02: at 320 px the state and the close button stand above the shown window, axe clean', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  const strip = demo.locator('[role="tabpanel"]:not([hidden]) .bx-wl-strip');
  await expect(strip).toBeVisible();
  const [s, t] = [(await strip.boundingBox())!, (await demo.locator('bx-terminal').boundingBox())!];
  expect(s.y + s.height).toBeLessThanOrEqual(t.y);
  await strip.scrollIntoViewIfNeeded();
  await expect(strip.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 });
  await expect(demo.locator('.bx-wl-frame')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await axe(page, 'simple')).toEqual([]);
});

test('F-095-T01: a snapped edge has a 2 px accent line across the area while dragging, axe clean, in every theme @one-theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const theme of THEMES) {
    await openTheme(page, theme, 'window-layout');
    const demo = demoOf(page, theme);
    await demo.scrollIntoViewIfNeeded();
    const area = (await demo.locator('.bx-wl-area').boundingBox())!;
    const bar = (await winOf(demo, 'notes').locator('.bx-wl-name').boundingBox())!;
    await page.mouse.move(bar.x + 5, bar.y + 5);
    await page.mouse.down();
    await page.mouse.move(bar.x + 9, bar.y - 60, { steps: 4 });
    const lines = demo.locator('.bx-wl-line');
    // Its left edge is on the agent's right one, its right edge on the area's; top and bottom are on nothing.
    await expect(lines).toHaveCount(2);
    for (const line of await lines.all()) {
      const box = (await line.boundingBox())!;
      expect(box.width, theme).toBeCloseTo(2, 1);
      expect(box.height, theme).toBeCloseTo(area.height, 1);
      expect(box.x, theme).toBeGreaterThanOrEqual(area.x - 0.1);
      expect(box.x + box.width, theme).toBeLessThanOrEqual(area.x + area.width + 0.1);
      await expect(line).toHaveCSS('pointer-events', 'none');
    }
    expect(await contrast(lines.first(), 'background-color', '--bx-surface')).toBeGreaterThan(3);
    expect(await axe(page, theme), theme).toEqual([]);
    await page.mouse.up();
    await expect(lines).toHaveCount(0);
  }
});

test.describe('F-095-T04: the marked window is the one that takes the typing', () => {
  test.use({ hasTouch: true });
  for (const by of ['click', 'tap'] as const)
    test(`after a ${by} on a title bar`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await openTheme(page, 'simple', 'window-layout');
      const demo = demoOf(page, 'simple');
      const press = (at: Locator) => (by === 'click' ? at.click() : at.tap());
      const typed = demo.locator('.xterm-rows');
      await demo.locator('.xterm-screen').click();
      await page.keyboard.type('first');
      await expect(typed).toContainText('first');
      // Another window's title: the terminal gets nothing more.
      await press(winOf(demo, 'editor').locator('.bx-wl-name'));
      await expect(winOf(demo, 'editor')).toHaveAttribute('aria-current', 'true');
      await expect(winOf(demo, 'editor')).toBeFocused();
      await page.keyboard.type('second');
      // The terminal's own title: it takes the typing at once.
      await press(winOf(demo, 'agent').locator('.bx-wl-name'));
      await expect(winOf(demo, 'agent')).toHaveAttribute('aria-current', 'true');
      await page.keyboard.type('third');
      await expect(typed).toContainText('firstthird');
      // An edge too, and a window that has the focus keeps it where it is.
      await winOf(demo, 'agent').locator('.bx-wl-name').click();
      await expect(demo.locator('.xterm-helper-textarea')).toBeFocused();
      await winOf(demo, 'notes').scrollIntoViewIfNeeded();
      const edge = (await winOf(demo, 'notes').boundingBox())!;
      await page.mouse.click(edge.x + edge.width / 2, edge.y + edge.height - 2);
      await expect(winOf(demo, 'notes')).toBeFocused();
    });
});

test('F-095-T02: a window that closes by itself leaves a reader who has gone elsewhere alone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  await winOf(demo, 'notes').locator('.bx-wl-body').click();
  await page.evaluate(() => scrollTo(0, 0));
  await page.mouse.click(2, 2);
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
  await winOf(demo, 'notes')
    .locator('.bx-wl-actions button')
    .evaluate((el: HTMLElement) => el.click());
  await expect(winOf(demo, 'notes')).toHaveCount(0);
  expect(await page.evaluate(() => [scrollY, document.activeElement?.tagName])).toEqual([
    0,
    'BODY',
  ]);
});

test('F-095-T02: a window closed through a confirm dialog gives the focus to the next one', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  const close = winOf(demo, 'agent').locator('.bx-wl-actions button');
  await close.focus();
  // The page asks first, and closes the window while its dialog is still open.
  await close.evaluate((el: HTMLElement) => {
    const dialog = document.createElement('dialog');
    const yes = document.createElement('button');
    yes.textContent = 'Yes, close it';
    yes.onclick = () => {
      el.click();
      setTimeout(() => dialog.close(), 200);
    };
    dialog.append(yes);
    document.body.append(dialog);
    dialog.showModal();
  });
  await page.getByRole('button', { name: 'Yes, close it' }).click();
  await expect(winOf(demo, 'agent')).toHaveCount(0);
  await expect(winOf(demo, 'editor')).toBeFocused();
});

test('F-095-T04: a click inside an iframe marks its window, also from one iframe to the next', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  for (const id of ['editor', 'notes'])
    await winOf(demo, id)
      .locator('.bx-wl-body')
      .evaluate((body) => {
        const frame = document.createElement('iframe');
        frame.srcdoc = '<p>A page of its own</p><input>';
        frame.title = 'Preview';
        body.replaceChildren(frame);
      });
  await demo.locator('.xterm-screen').click();
  await expect(winOf(demo, 'agent')).toHaveAttribute('aria-current', 'true');
  for (const id of ['editor', 'notes', 'editor']) {
    await winOf(demo, id).frameLocator('iframe').locator('input').click();
    await expect(winOf(demo, id)).toHaveAttribute('aria-current', 'true');
    await expect(demo.locator('[aria-current="true"]')).toHaveCount(1);
  }
  // The window's own title leaves the focus in its iframe.
  await winOf(demo, 'editor').locator('.bx-wl-name').click();
  await expect(winOf(demo, 'editor').locator('iframe')).toBeFocused();
  await demo.locator('.xterm-screen').click();
  await expect(winOf(demo, 'agent')).toHaveAttribute('aria-current', 'true');
});

test('F-095-T02: a panel that is no modal dialog, such as a chat, is a place the reader has gone to', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openTheme(page, 'simple', 'window-layout');
  const demo = demoOf(page, 'simple');
  await page.evaluate(() => {
    const panel = document.createElement('div');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', 'Chat');
    panel.style.cssText = 'position: fixed; inset: auto 0 0 auto; z-index: 99';
    panel.innerHTML = '<input aria-label="Relay chat">';
    document.body.append(panel);
  });
  await winOf(demo, 'notes').locator('.bx-wl-body').click();
  await page.getByLabel('Relay chat').click();
  await winOf(demo, 'notes')
    .locator('.bx-wl-actions button')
    .evaluate((el: HTMLElement) => el.click());
  await expect(winOf(demo, 'notes')).toHaveCount(0);
  await expect(page.getByLabel('Relay chat')).toBeFocused();
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  // Two frames: a hand-over still waiting would act now.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
});
