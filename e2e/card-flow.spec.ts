import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-101-T01: the part under the card's border that a page can change, and what a card has when it does not. */
const look = (card: Element) => {
  const style = (name: string) => getComputedStyle(card.querySelector(name)!);
  const [box, head, title, body] = [
    '.bx-card',
    '.bx-card-head',
    '.bx-card-title',
    '.bx-card-body',
  ].map(style);
  return {
    line: `${head.borderBottomWidth} ${head.borderBottomStyle}`,
    lineAsBorder: head.borderBottomColor === box.borderBottomColor,
    weight: title.fontWeight,
    body: body.display,
    clip: box.overflow,
  };
};

for (const theme of THEMES)
  test(`a card in plain flow lays its body out as a block and clips nothing; another card is as before (F-101-T01) in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, theme, 'card');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    const flow = section.getByTestId('card-flow');

    expect(await section.getByTestId('card-compact-head').evaluate(look)).toEqual({
      line: '1px solid',
      lineAsBorder: true,
      weight: '700',
      body: 'flex',
      clip: 'hidden',
    });
    expect(await flow.evaluate(look)).toEqual({
      line: '0px none',
      lineAsBorder: expect.any(Boolean),
      weight: '600',
      body: 'block',
      clip: 'visible',
    });

    // Margins fold into one and inline parts share a line, as in any block.
    const at = await flow.evaluate((card) => {
      const box = (id: string) =>
        card.querySelector(`[data-part="${id}"]`)!.getBoundingClientRect();
      return { gap: box('second').top - box('first').bottom, row: box('two').top - box('one').top };
    });
    expect(at.gap).toBeCloseTo(12, 0);
    expect(at.row).toBeCloseTo(0, 0);

    // The space under the head folds with the first part's own margin: the larger of the two counts.
    const under = await flow.evaluate((card) => {
      const first = card.querySelector<HTMLElement>('[data-part="sticky"]')!;
      const space = () => {
        const body = parseFloat(getComputedStyle(card.querySelector('.bx-card-body')!).paddingTop);
        const head = card.querySelector('.bx-card-head')!.getBoundingClientRect();
        return Math.round(first.getBoundingClientRect().top - head.bottom - body);
      };
      const card0 = card as HTMLElement;
      card0.style.setProperty('--bx-card-padding', '0 12px 12px');
      const spaces = ['0px', '20px'].map((margin) => ((first.style.marginTop = margin), space()));
      first.style.marginTop = '';
      card0.style.removeProperty('--bx-card-padding');
      return spaces;
    });
    expect(under).toEqual([8, 20]);

    // The meta's part stands in the head itself: it takes the space the title leaves, on the title's baseline.
    const head = await flow.evaluate((card) => {
      const bar = card.querySelector('.bx-card-head')!;
      const title = getComputedStyle(card.querySelector('.bx-card-title')!);
      const at = card.querySelector('[data-part="meta"]')!.getBoundingClientRect();
      return {
        wide: at.width > bar.getBoundingClientRect().width / 3,
        align: getComputedStyle(bar).alignItems,
        line: Math.round((parseFloat(title.lineHeight) / parseFloat(title.fontSize)) * 10) / 10,
      };
    });
    expect(head).toEqual({ wide: true, align: 'baseline', line: 1.6 });

    // With fill the card is as high as its room and the growing part scrolls inside it, down to its last line.
    const filled = await section.getByTestId('card-flow-fill').evaluate((card) => {
      const box = (el: Element) => el.getBoundingClientRect();
      const part = card.querySelector('[data-part="scroll"]')!;
      part.scrollTop = part.scrollHeight;
      return {
        room: Math.abs(box(card).height - card.parentElement!.clientHeight) <= 1,
        inside: box(part).bottom <= box(card).bottom + 1,
        scrolls: part.scrollHeight > part.clientHeight && part.clientHeight > 40,
        last: box(part.lastElementChild!).bottom <= box(part).bottom + 1,
      };
    });
    expect(filled).toEqual({ room: true, inside: true, scrolls: true, last: true });

    // In a parent that sets no height it is as high as its content.
    const free = await section.getByTestId('card-flow-fill').evaluate((card) => {
      const part = card.querySelector('[data-part="scroll"]')!;
      card.parentElement!.style.blockSize = 'auto';
      const height = card.getBoundingClientRect().height;
      const whole = part.scrollHeight - part.clientHeight;
      card.parentElement!.style.blockSize = '';
      return { height, whole };
    });
    expect(free.whole).toBeLessThanOrEqual(1);
    expect(free.height).toBeGreaterThan(200);

    // A card inside it is as it is elsewhere.
    const inside = await flow.evaluate((card) => {
      const read = (el: Element) =>
        ['.bx-card', '.bx-card-head', '.bx-card-meta', '.bx-card-body'].map((part) => {
          const style = getComputedStyle(el.querySelector(part)!);
          return [part, style.display, style.overflow, style.marginTop, style.rowGap].join(' ');
        });
      const other = [...document.querySelectorAll('bx-card')].find(
        (el) => el.querySelector('.bx-card-head') && el.className.trim() === '',
      )!;
      const before = read(other);
      const copy = other.cloneNode(true) as Element;
      card.querySelector('.bx-card-body')!.append(copy);
      const after = read(copy);
      copy.remove();
      return { before, after };
    });
    expect(inside.after).toEqual(inside.before);

    // A sticky part follows the page's scroll box, not the card.
    const stuck = await flow.evaluate((card) => {
      const room = card.closest<HTMLElement>('[data-testid="card-flow-room"]')!;
      room.scrollTop = 90;
      return (
        card.querySelector('[data-part="sticky"]')!.getBoundingClientRect().top -
        room.getBoundingClientRect().top
      );
    });
    expect(Math.abs(stuck)).toBeLessThanOrEqual(1);

    for (const width of [1440, 320]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await flow.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="card-flow-room"]`)
        .include(`section[data-bx-theme="${theme}"] [data-testid="card-flow-fill-room"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });
