import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

const colours = (button: Locator) =>
  button.evaluate((el) => {
    const s = getComputedStyle(el);
    return [s.backgroundColor, s.borderTopColor, s.color];
  });
/** Tokens resolved to the colours a computed style gives, where `at` stands. */
const tokens = (at: Locator, names: string[]) =>
  at.evaluate((el, all) => {
    const probe = document.createElement('span');
    el.append(probe);
    const out = all.map((name) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    });
    probe.remove();
    return out;
  }, names);

test('F-094-T01: a page sets the plain and danger colours of bx-button; unset they are the theme’s, in every theme', async ({
  page,
}) => {
  for (const theme of THEMES) {
    await openTheme(page, theme, 'button');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    // Unset: the colours of before, and the plain button does not change under the pointer.
    const plain = section.getByRole('button', { name: 'secondary', exact: true }).first();
    const danger = section.getByRole('button', { name: 'danger', exact: true }).first();
    const [raised] = await tokens(section, ['--bx-surface-raised']);
    expect((await colours(plain))[0], theme).toBe(raised);
    await plain.hover();
    expect((await colours(plain))[0], theme).toBe(raised);
    expect(await colours(danger), theme).toEqual(
      await tokens(section, ['--bx-danger', '--bx-danger', '--bx-on-status']),
    );
    // Set on an ancestor: both sizes take them; the primary button keeps the accent under the pointer.
    const sample = section.getByTestId('button-colours');
    const own = (name: string) => sample.getByRole('button', { name, exact: true });
    const [sunken, surface, accent] = await tokens(sample, [
      '--bx-surface-sunken',
      '--bx-surface',
      '--bx-accent',
    ]);
    for (const name of ['Own fill', 'Own fill, compact']) {
      await own('Own danger').hover();
      expect((await colours(own(name)))[0], theme).toBe(sunken);
      await own(name).hover();
      expect((await colours(own(name)))[0], theme).toBe(surface);
    }
    expect(await colours(own('Own danger')), theme).toEqual(
      await tokens(sample, ['--bx-surface-sunken', '--bx-danger', '--bx-text']),
    );
    await own('Primary').hover();
    expect((await colours(own('Primary')))[0], theme).toBe(accent);
    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] [data-testid="button-colours"]`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => v.id),
      theme,
    ).toEqual([]);
  }
});
