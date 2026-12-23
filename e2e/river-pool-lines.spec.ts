import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/**
 * F-033-T60 (the owner of 𖣂 NERV, 2026-12-23: "wouldnt be better all lines btwn dates and items"): the lines to the
 * steps in no batch yet run in a lane between the time axis and the steps.
 */
const open = async (page: Page, width: number, view: string, theme = 'base') => {
  await page.setViewportSize({ width, height: 1100 });
  await openTheme(page, theme);
  const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-pool-lines"]`);
  await river.scrollIntoViewIfNeeded();
  if (view === 'list') await river.getByRole('button', { name: 'List', exact: true }).click();
  await page.mouse.move(1, 1);
  return river;
};

/** The lines that start or end at a step, with what they or their arrowheads cover, and every card's place. */
const look = (river: Locator) =>
  river.evaluate((root) => {
    const origin = root.querySelector('.bx-rv')!.getBoundingClientRect();
    const local = (r: DOMRect) => ({
      left: r.left - origin.left,
      right: r.right - origin.left,
      top: r.top - origin.top,
      bottom: r.bottom - origin.top,
    });
    type Box = ReturnType<typeof local>;
    const all = (query: string) => [...root.querySelectorAll(query)];
    const range = document.createRange();
    const text = (e: Element) => {
      range.selectNodeContents(e);
      return local(range.getBoundingClientRect());
    };
    // A dot of the list is drawn by its label's ::before.
    const dot = (e: Element) => {
      const { left, top } = e.getBoundingClientRect();
      const at = getComputedStyle(e, '::before');
      const [x, y, w, h] = [at.left, at.top, at.width, at.height].map(parseFloat);
      return local(new DOMRect(left + x!, top + y!, w, h));
    };
    const dots = [
      ...all('.bx-rv-flow-ring').map((e) => local(e.getBoundingClientRect())),
      ...all('.bx-rv-pool-label').map(dot),
    ];
    const avoid: [string, Box][] = [
      ...dots.map((b): [string, Box] => ['a dot', b]),
      ...all('.bx-rv-flow-label, .bx-rv-flow-day, .bx-rv-dayline, .bx-rv-pool-label').map(
        (e): [string, Box] => [`the date ${e.textContent!.trim()}`, text(e)],
      ),
      ...all('.bx-rv-pool-head > *').map((e): [string, Box] => ['the head', text(e)]),
      ...all('.bx-rv-chip, .bx-rv-flow-fold').map((e): [string, Box] => [
        e.textContent!.trim(),
        text(e),
      ]),
    ];
    const items = all('.bx-rv-chip, .bx-rv-flow-fold, button.bx-rv-pool-label').map((e) =>
      local(e.getBoundingClientRect()),
    );
    const edge = Math.min(...items.map((b) => b.left));
    const pool = local(root.querySelector('.bx-rv-flow, .bx-rv-pool')!.getBoundingClientRect());
    const lines = all('.bx-rv-lines .bx-wg-line').flatMap((g) => {
      const [from, to] = g.getAttribute('data-line')!.split('->') as [string, string];
      if (!/^S-/.test(from) && !/^S-/.test(to)) return [];
      const way = g.querySelector('.bx-wg-edge')!;
      const p = [...way.getAttribute('d')!.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(
        (m) => [Number(m[1]), Number(m[2])] as const,
      );
      const width = parseFloat(getComputedStyle(way).strokeWidth);
      const [x, y] = p.at(-1)!;
      const before = p.at(-2)![0];
      // The marker: 6 line widths long and 0.8 of that high, its tip 0.2 of it past the line's end.
      const tip = x + Math.sign(x - before) * 1.2 * width;
      const tail = tip - Math.sign(x - before) * 6 * width;
      const head: Box = {
        left: Math.min(tip, tail),
        right: Math.max(tip, tail),
        top: y - 2.4 * width,
        bottom: y + 2.4 * width,
      };
      const drawn: Box[] = [
        head,
        ...p.slice(1).map(([bx, by], i) => ({
          left: Math.min(bx, p[i]![0]) - width / 2,
          right: Math.max(bx, p[i]![0]) + width / 2,
          top: Math.min(by, p[i]![1]) - width / 2,
          bottom: Math.max(by, p[i]![1]) + width / 2,
        })),
      ];
      const covers = avoid.flatMap(([name, b]) =>
        drawn.some(
          (d) => d.left < b.right && b.left < d.right && d.top < b.bottom && b.top < d.bottom,
        )
          ? [name]
          : [],
      );
      return [{ id: `${from}->${to}`, p, tip, y, fromLeft: x > before, covers }];
    });
    const places = all(
      'bx-batch-band, .bx-rv-now, .bx-rv-chip, .bx-rv-flow-fold, .bx-rv-flow-label',
    )
      .map((e) => local(e.getBoundingClientRect()))
      .map((b) => `${b.left} ${b.top} ${b.right} ${b.bottom}`);
    return {
      lines,
      edge,
      pool,
      items,
      places,
      lane: edge - Math.max(...dots.map((d) => d.right)),
    };
  });

/** What holds for every line that ends at a step. */
const check = async (river: Locator, ids: readonly string[]) => {
  await expect
    .poll(async () => (await look(river)).lines.map((l) => l.id).sort())
    .toEqual([...ids].sort());
  const { lines, edge, pool, items } = await look(river);
  for (const l of lines) {
    expect(l.covers, `${l.id} covers`).toEqual([]);
    for (const [x, y] of l.p)
      if (y > pool.top) expect(x, `${l.id} right of the lane`).toBeLessThanOrEqual(edge + 0.5);
    if (!/->S-/.test(l.id)) continue;
    expect(l.fromLeft, `${l.id} enters from the left`).toBe(true);
    expect(Math.abs(l.tip - edge), `${l.id}'s arrowhead touches the row`).toBeLessThanOrEqual(1);
    expect(
      items.some((b) => Math.abs(b.left - edge) < 1 && l.y > b.top && l.y < b.bottom),
      `${l.id} ends at a row`,
    ).toBe(true);
  }
  return lines;
};

for (const width of [1440, 390])
  for (const view of ['flow', 'list']) {
    test(`a step's lines run in a lane between the dates and the steps, in the ${view} at ${width} px (F-033-T60) @one-theme`, async ({
      page,
    }) => {
      const river = await open(page, width, view);
      const before = await look(river);
      // Only for the card looked at, and the lane is there without a line.
      expect(before.lines).toEqual([]);
      expect(before.lane).toBeGreaterThanOrEqual(28);
      await river.locator('[data-pool-step="S-205"]').hover();
      const lines = await check(river, [
        'S-202->S-205',
        'S-205->S-209',
        'S-205->S-221',
        'S-205->S-281',
        'pl-a2->S-205',
      ]);
      // What waits on the step shares one trunk.
      const trunks = lines.filter((l) => l.id.startsWith('S-205->')).map((l) => l.p.at(-2)![0]);
      expect(new Set(trunks).size).toBe(1);
      expect((await look(river)).places).toEqual(before.places);
      await page.mouse.move(1, 1);
      await expect.poll(async () => (await look(river)).lines).toEqual([]);
    });
  }

for (const view of ['flow', 'list'])
  test(`a batch's lines come down the lane to each row, in the ${view} (F-033-T60) @one-theme`, async ({
    page,
  }) => {
    const river = await open(page, 1440, view);
    const { places } = await look(river);
    await river.locator('[data-batch-id="pl-b2"]').hover();
    const lines = await check(river, ['pl-b2->S-203', 'pl-b2->S-211', 'pl-b2->S-242']);
    expect(new Set(lines.map((l) => l.p.at(-2)![0])).size).toBe(1);
    expect((await look(river)).places).toEqual(places);
  });

for (const theme of LAYOUT_THEMES)
  test(`a long date wraps beside the lane, and no line covers it, in ${theme} (F-033-T60) @one-theme`, async ({
    page,
  }) => {
    const river = await open(page, 390, 'flow', theme);
    await river
      .locator('.bx-rv-flow-day > span')
      .evaluateAll((all) => all.forEach((e) => (e.textContent = 'mercoledì 24 dicembre')));
    await river.locator('[data-pool-step="S-205"]').hover();
    await check(river, [
      'S-202->S-205',
      'S-205->S-209',
      'S-205->S-221',
      'S-205->S-281',
      'pl-a2->S-205',
    ]);
  });

test('"+ N more" is marked while a line means a step inside it (F-033-T60); axe in light and dark @one-theme', async ({
  page,
}) => {
  const river = await open(page, 1440, 'flow');
  const more = river.locator('[data-pool-more="pl-thu"]');
  await expect(more).not.toHaveAttribute('data-meant');
  const border = () => more.evaluate((e) => getComputedStyle(e).borderTopColor);
  const plain = await border();
  await river.locator('[data-pool-step="S-205"]').hover();
  await expect(more).toHaveAttribute('data-meant', '');
  expect(await border()).not.toBe(plain);
  for (const mode of ['light', 'dark']) {
    await page
      .locator('section[data-bx-theme="base"]')
      .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="river-pool-lines"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => v.id),
      mode,
    ).toEqual([]);
  }
  // S-202's only line goes to a step that shows.
  await river.locator('[data-pool-step="S-202"]').hover();
  await expect(more).not.toHaveAttribute('data-meant');
});
