# Catalogue and accessibility

Part of the [area notes](../areas.md). Read it before you change `projects/catalogue/` or `e2e/`.

- Code: `projects/catalogue/` (one page, every component and surface in every theme, invented samples), `e2e/` (Playwright on the built catalogue served by `e2e/serve.mjs`).
- `npm run test:browser` runs axe (WCAG 2.2 AA and best practice) on the page and on each theme, checks token coverage, keyboard focus and a 320 px width. CI runs it in the `check` job after the build.
- A browser test of one component opens its samples alone: `openTheme(page, theme, '<section>')` (`e2e/open-theme.ts`; the section's selector is `cat-<section>-section`). A whole theme is about 23,400 elements, which every load, click and axe pass pays for; one section is some tens to 2,000. Only a check of the page as a whole leaves the name out (B-084-T29).
- Parallel lanes (worktrees) set their own `BRICKS_E2E_PORT` (default 4300) before `npm run test:browser`, for example `BRICKS_E2E_PORT=4391`: the suite never reuses a running server, so a second lane on the same port stops at the busy port instead of testing another lane's build (B-066).
- Landmark names must stay unique on the page: samples carry the theme name in their titles.
