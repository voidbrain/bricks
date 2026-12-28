import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/**
 * B-142: a card inside a filled card (NERV's River plan cards) keeps its own layout. `fill` reached every card below
 * it, so each inner body became a scroll area that no key could reach, and could shrink under its content.
 */
for (const theme of THEMES)
  test(`a card inside a filled card is as it is outside (B-142) in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, theme, 'card');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    const seen = await section.getByTestId('card-flow-fill').evaluate((filled) => {
      const other = [...document.querySelectorAll('bx-card')].find(
        (el) => el.querySelector('.bx-card-head') && el.className.trim() === '',
      )!;
      const read = (parent: Element) => {
        const copy = other.cloneNode(true) as HTMLElement;
        copy.style.inlineSize = '300px';
        parent.append(copy);
        const parts = ['.bx-card', '.bx-card-body', '.bx-card-grow'].map((part) => {
          const el = copy.querySelector(part)!;
          const style = getComputedStyle(el);
          const { display, overflow, flexGrow, flexBasis, minBlockSize } = style;
          return { part, display, overflow, flexGrow, flexBasis, minBlockSize };
        });
        const height = Math.round(copy.getBoundingClientRect().height);
        copy.remove();
        return { parts, height };
      };
      const card = filled as HTMLElement;
      const body = card.querySelector('.bx-card-body')!;
      const part = card.querySelector('[data-part="scroll"]')!;
      const result = {
        outside: read(card.closest('section')!),
        inBody: read(body),
        inGrow: read(part),
      };
      // The same without `flow`, whose own rules take part in the filled card's layout.
      card.classList.remove('bx-card-flow');
      const plain = { inBody: read(body), inGrow: read(part) };
      const own = getComputedStyle(body).overflow;
      card.classList.add('bx-card-flow');
      return { ...result, plain, own };
    });
    expect(seen.inBody.parts, 'in a filled card in plain flow').toEqual(seen.outside.parts);
    expect(seen.inGrow, 'in its growing part').toEqual(seen.outside);
    expect(seen.plain.inBody.parts, 'in a filled card').toEqual(seen.outside.parts);
    expect(seen.plain.inGrow, 'in its growing part').toEqual(seen.outside);
    // The filled card's own body still scrolls.
    expect(seen.own).toBe('auto');
  });
