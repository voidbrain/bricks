import { expect, test, type Locator } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

// B-078: every ring that used to fall back through the undefined --bx-focus-ring draws the theme's
// --bx-focus, never the accent.
const RINGS = [
  'bx-batch-band .bx-bb',
  'bx-batch-band .bx-bb-stack-toggle',
  'bx-toolbar-overflow .bx-tb-more',
  'bx-step-card .bx-sc-btn',
  'bx-step-card .bx-sc-more',
  'bx-work-graph .bx-wg-recap',
];

/** A token as the computed colour a probe in `section` takes from it. */
const colourOf = (section: Locator, token: string): Promise<string> =>
  section.evaluate((el, name) => {
    const probe = el.appendChild(document.createElement('span'));
    probe.style.color = `var(${name})`;
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  }, token);

async function expectRing(section: Locator, selector: string, focus: string): Promise<void> {
  const ring = section.locator(selector).first();
  await ring.focus();
  await expect(ring, `${selector} is keyboard-focused`).toHaveCSS('outline-style', 'solid');
  await expect(ring, selector).toHaveCSS('outline-color', focus);
}

async function expectRingsIn(section: Locator, focus: string): Promise<void> {
  for (const selector of RINGS) {
    await expectRing(section, selector, focus);
  }
  // Typing opens the popover so its toggles mount; focusing a toggle keeps focus inside the host.
  const input = section.locator('[data-testid="search-popover"] .bx-sp-input');
  await input.focus();
  await input.press('r');
  await expectRing(section, '[data-testid="search-popover"] .bx-sp-toggle', focus);
}

test.describe('focus rings draw the theme --bx-focus (B-078)', () => {
  for (const theme of THEMES)
    test(`in the ${theme} theme`, async ({ page }) => {
      await openTheme(
        page,
        theme,
        'batch-band,river-queue-status,toolbar,step-card-five-sizes,search-popover,work-graph',
      );
      const section = page.locator(`section.theme[data-bx-theme="${theme}"]`);
      await expect(section).toHaveCount(1);
      // Folding a matrix head mounts its recap; Enter keeps keyboard modality for :focus-visible.
      const fold = section.locator('[data-testid="work-graph-board"] .bx-wg-fold').first();
      await fold.focus();
      await fold.press('Enter');
      await expectRingsIn(section, await colourOf(section, '--bx-focus'));

      // Every shipped theme gives --bx-focus the accent's colour, so a ring drawn in the accent passes above. A
      // theme whose focus differs from its accent (here the theme's danger colour) tells the two apart.
      await section.evaluate((el) => el.style.setProperty('--bx-focus', 'var(--bx-danger)'));
      const focus = await colourOf(section, '--bx-focus');
      expect(focus).not.toBe(await colourOf(section, '--bx-accent'));
      await expectRingsIn(section, focus);
    });
});
