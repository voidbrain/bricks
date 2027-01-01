# App shell: start a new Angular project on Bricks

The shell every new Angular project in the ecosystem starts from: which Bricks version, which layout parts and which theme tokens. Copy the files below into a fresh `ng new` app (standalone, no SSR) and it has the Bricks look. Harness's Angular add-on installs the shell from this page, so keep the file blocks complete and in step with the package.

## 1. Version

| What | Value |
|---|---|
| Package | `@voidbrain/bricks`, from the public npm registry |
| Range | `^0.43.0`, the latest published version. Before 1.0.0 a minor version may break: read the [changelog](../../CHANGELOG.md) before raising it |
| Peers | `@angular/core` and `@angular/common` `^22.3.0` |
| Node | 24 or later |

```bash
npm install @voidbrain/bricks@^0.43.0
```

## 2. Theme tokens

Load the CSS once, in `angular.json` under `projects.<app>.architect.build.options.styles`, before the app's own styles:

```json
"styles": ["node_modules/@voidbrain/bricks/styles/bricks.css", "src/styles.css"]
```

`bricks.css` holds the tokens, the seven themes (`base`, `plain`, `eva`, `simple`, `blueprint`, `hobo`, `grover`) with their accents, and the foundations (type, focus, motion, layout classes). A project that wants only one theme imports `tokens.css`, `themes/<name>.css` (with `themes/accents.css` for `simple` and `eva`) and `foundations.css` instead.

The theme comes from three attributes on one root element. Everything inside it reads the theme's tokens; the root itself gets the theme's font, text colour and page ground.

| Attribute | Values | Start with |
|---|---|---|
| `data-bx-theme` | `base`, `plain`, `eva`, `simple`, `blueprint`, `hobo`, `grover` | `simple` |
| `data-bx-mode` | `dark`, `light` (set by `applyThemeChoice`, which also follows the system for `auto`) | `auto` through `applyThemeChoice` |
| `data-bx-accent` | `orange`, `blue`, `green`, `violet`, `ochre`, `mono` (`blueprint` takes `blue` only, `hobo` its own `teal` only, `grover` `green` only; `mono` is for `simple` and `eva`) | `blue` |

The app's own styles use the semantic tokens only, never a literal colour: `--bx-surface`, `--bx-surface-raised`, `--bx-surface-sunken`, `--bx-border`, `--bx-text`, `--bx-text-muted`, `--bx-accent`, `--bx-on-accent`, `--bx-focus`, the status tones `--bx-ok`, `--bx-warn`, `--bx-danger`, `--bx-info` with `--bx-on-status`, and spacing `--bx-space-1` to `--bx-space-8`. The full list and each token's use is in the [style guide](../STYLE-GUIDE.md), "Tokens" and "Foundations".

## 3. Layout parts

| Part | Where | Use in the shell |
|---|---|---|
| `bx-safe-area` | class, `foundations.css` | the page root: padding clear of a phone's notch; needs `viewport-fit=cover` |
| `bx-stack` | class | the page column: header, main, one gap apart |
| `bx-cluster`, `bx-grid`, `bx-columns` | classes | rows of controls, card grids, two columns from 768 px |
| `bx-app-header` | `@voidbrain/bricks/components` | the page's header: the brand link and the navigation links, the current one marked; they wrap on a phone |
| `bx-toolbar`, `bx-toolbar-group` | `@voidbrain/bricks/components` | the page's controls beside its title, one tab stop, arrow keys between them |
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
import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import {
  BxAppHeader,
  BxButton,
  BxCard,
  BxToolbar,
  BxToolbarGroup,
  type AppHeaderLink,
} from '@voidbrain/bricks/components';
import { applyThemeChoice } from '@voidbrain/bricks/themes';

@Component({
  selector: 'app-root',
  imports: [BxAppHeader, BxButton, BxCard, BxToolbar, BxToolbarGroup],
  template: `
    <div class="shell bx-safe-area bx-stack bx-gap-4">
      <bx-app-header
        [brand]="brand"
        [links]="links"
        [current]="current().id"
        (linkSelect)="current.set($event)"
      />
      <main class="bx-stack bx-gap-4">
        <div class="page-head bx-cluster">
          <h1 class="title">{{ title() }}</h1>
          <bx-toolbar label="Actions">
            <bx-toolbar-group label="Page">
              <bx-button variant="primary">New</bx-button>
            </bx-toolbar-group>
          </bx-toolbar>
        </div>
        <div class="bx-grid">
          <bx-card heading="Start">The app's first panel.</bx-card>
        </div>
      </main>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .shell {
      --bx-safe-min: var(--bx-space-4);
      min-block-size: 100dvh;
      box-sizing: border-box;
    }
    .page-head {
      justify-content: space-between;
    }
    .title {
      margin: 0;
      font-size: var(--bx-font-size-xl);
    }
  `,
})
export class App {
  protected readonly brand: AppHeaderLink = { id: 'home', label: 'My project', href: '/' };
  protected readonly links: readonly AppHeaderLink[] = [
    { id: 'items', label: 'Items', href: '/items' },
    { id: 'settings', label: 'Settings', href: '/settings' },
  ];
  protected readonly current = signal(this.brand);
  protected readonly title = computed(() =>
    this.current().id === 'home' ? 'Home' : this.current().label,
  );

  constructor() {
    applyThemeChoice(inject(ElementRef).nativeElement, { theme: 'simple', mode: 'auto', accent: 'blue' });
  }
}
```

The header does no routing: a plain click on the brand or a link emits `linkSelect` and stays on the page, and the example only marks the link as current. An app with Angular's router calls `router.navigateByUrl($event.href)` there and sets `current` to the id of the page the router shows. Pass `label` to name the navigation in the page's language ("Main navigation" by default).

The theme root is the app element, a block so that it draws the theme's page ground (without it a dark page stays white), so a stored choice (a settings page, a theme switch) calls `applyThemeChoice` on the same element again. A project that keeps the user's choice reads it with `themeChoice()`, which falls back to the defaults for an unknown value.

## 5. After the start

- New components come from Bricks first: a part the project needs and Bricks lacks is asked for in Bricks' backlog, not built in the app.
- Every word a Bricks component shows has an input with English by default; pass the project's words (Italian too) through those inputs.
- A project with its own palette maps it onto the semantic tokens in one rule on the theme root, as [NERV's migration note](nerv.md) does, never per component.
