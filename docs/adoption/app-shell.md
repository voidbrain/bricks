# App shell: start a new Angular project on Bricks

The shell every new Angular project in the ecosystem starts from: which Bricks version, which layout parts and which theme tokens. Copy the files below into a fresh `ng new` app (standalone, no SSR) and it has the Bricks look. Harness's Angular add-on installs the shell from this page, so keep the file blocks complete and in step with the package.

## 1. Version

| What | Value |
|---|---|
| Package | `@voidbrain/bricks`, from the public npm registry |
| Range | `^0.33.0`, the latest published version. Before 1.0.0 a minor version may break: read the [changelog](../../CHANGELOG.md) before raising it |
| Peers | `@angular/core` and `@angular/common` `^22.3.0` |
| Node | 24 or later |

```bash
npm install @voidbrain/bricks@^0.33.0
```

## 2. Theme tokens

Load the CSS once, in `angular.json` under `projects.<app>.architect.build.options.styles`, before the app's own styles:

```json
"styles": ["node_modules/@voidbrain/bricks/styles/bricks.css", "src/styles.css"]
```

`bricks.css` holds the tokens, the four themes (`base`, `plain`, `eva`, `simple`) with their accents, and the foundations (type, focus, motion, layout classes). A project that wants only one theme imports `tokens.css`, `themes/<name>.css` (with `themes/accents.css` for `simple` and `eva`) and `foundations.css` instead.

The theme comes from three attributes on one root element. Everything inside it reads the theme's tokens; the root itself gets the theme's font, text colour and page ground.

| Attribute | Values | Start with |
|---|---|---|
| `data-bx-theme` | `base`, `plain`, `eva`, `simple` | `simple` |
| `data-bx-mode` | `dark`, `light` (set by `applyThemeChoice`, which also follows the system for `auto`) | `auto` through `applyThemeChoice` |
| `data-bx-accent` | `orange`, `blue`, `green`, `violet`, `ochre`, `mono` | `blue` |

The app's own styles use the semantic tokens only, never a literal colour: `--bx-surface`, `--bx-surface-raised`, `--bx-surface-sunken`, `--bx-border`, `--bx-text`, `--bx-text-muted`, `--bx-accent`, `--bx-on-accent`, `--bx-focus`, the status tones `--bx-ok`, `--bx-warn`, `--bx-danger`, `--bx-info` with `--bx-on-status`, and spacing `--bx-space-1` to `--bx-space-8`. The full list and each token's use is in the [style guide](../STYLE-GUIDE.md), "Tokens" and "Foundations".

## 3. Layout parts

| Part | Where | Use in the shell |
|---|---|---|
| `bx-safe-area` | class, `foundations.css` | the page root: padding clear of a phone's notch; needs `viewport-fit=cover` |
| `bx-stack` | class | the page column: header, main, one gap apart |
| `bx-cluster`, `bx-grid`, `bx-columns` | classes | rows of controls, card grids, two columns from 768 px |
| `bx-toolbar`, `bx-toolbar-group` | `@voidbrain/bricks/components` | the header's controls, one tab stop, arrow keys between them |
| `bx-nav-links` | `@voidbrain/bricks/components` | the header's section links (F-079, in the first release after 0.33.0: raise the range then): the current one marked with `aria-current="page"`; a router takes a click over through `linkSelect` |
| `bx-card` | `@voidbrain/bricks/components` | a panel on the page |
| `bx-sr-only` | class | a heading or label for screen readers only |

Breakpoints are phone first: `sm` 480, `md` 768, `lg` 1024 px (`BREAKPOINTS` and `minWidth()` from `@voidbrain/bricks/foundations`). The shell fits 320 px with no horizontal scroll.

## 4. Start example

Three files of a fresh app. Replace `My project` with the project's name.

`src/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My project</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
```

`src/styles.css`:

```css
html,
body {
  margin: 0;
  min-block-size: 100%;
}
```

`src/app/app.ts`:

```ts
import { Component, ElementRef, inject } from '@angular/core';
import {
  BxButton,
  BxCard,
  BxNavLinks,
  BxToolbar,
  BxToolbarGroup,
  type NavLink,
} from '@voidbrain/bricks/components';
import { applyThemeChoice } from '@voidbrain/bricks/themes';

@Component({
  selector: 'app-root',
  imports: [BxButton, BxCard, BxNavLinks, BxToolbar, BxToolbarGroup],
  template: `
    <div class="shell bx-safe-area bx-stack bx-gap-4">
      <header class="bx-cluster">
        <h1 class="title">My project</h1>
        <bx-nav-links label="Sections" [links]="links" current="/" />
        <bx-toolbar label="Actions">
          <bx-toolbar-group label="Page">
            <bx-button variant="primary">New</bx-button>
          </bx-toolbar-group>
        </bx-toolbar>
      </header>
      <main class="bx-grid">
        <bx-card heading="Start">The app's first panel.</bx-card>
      </main>
    </div>
  `,
  styles: `
    .shell {
      --bx-safe-min: var(--bx-space-4);
      min-block-size: 100dvh;
      box-sizing: border-box;
    }
    header {
      justify-content: space-between;
    }
    .title {
      margin: 0;
      font-size: var(--bx-font-size-xl);
    }
  `,
})
export class App {
  protected readonly links: readonly NavLink[] = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
  ];
  constructor() {
    applyThemeChoice(inject(ElementRef).nativeElement, { theme: 'simple', mode: 'auto', accent: 'blue' });
  }
}
```

With a router, bind `current` to the router's URL and take each click over: `(linkSelect)="$event.event.preventDefault(); router.navigateByUrl($event.link.href)"`.

The theme root is the app element, so a stored choice (a settings page, a theme switch) calls `applyThemeChoice` on the same element again. A project that keeps the user's choice reads it with `themeChoice()`, which falls back to the defaults for an unknown value.

## 5. After the start

- New components come from Bricks first: a part the project needs and Bricks lacks is asked for in Bricks' backlog, not built in the app.
- Every word a Bricks component shows has an input with English by default; pass the project's words (Italian too) through those inputs.
- A project with its own palette maps it onto the semantic tokens in one rule on the theme root, as [NERV's migration note](nerv.md) does, never per component.
