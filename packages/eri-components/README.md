# @eri/components

Canonical shared UI components for all Exponential Roadmap Initiative web applications.

**Source of truth:** This package lives inside the [ERI Brand Design System repository](https://github.com/Exponential-Roadmap-Initiative/eri-brand-design-system/tree/main/packages/eri-components). All changes to these components are made in the BDS project and automatically propagate to all ERI sites on their next deploy.

---

## Installation

Pin to one full commit of `main` (recommended):

```bash
pnpm add "github:Exponential-Roadmap-Initiative/eri-brand-design-system#<full commit>&path:packages/eri-components"
```

Or track latest (auto-updates on each deploy):

```bash
pnpm add "github:Exponential-Roadmap-Initiative/eri-brand-design-system#main&path:packages/eri-components"
```

---

## Required: Import the Pre-Built CSS

In your project's global stylesheet (e.g. `client/src/index.css`), add this line **before** your own styles:

```css
@import "@eri/components/styles.css";   /* the same file as dist/eri-components.css, which keeps working */
```

It holds the design tokens, the two self-hosted fonts and the components' styles, and no global reset (3.0.0). Import it first, before Tailwind and your own styles: its tokens then sit in the lowest cascade layer, and any value you define yourself wins. A page that uses no component imports `@eri/components/tokens.css` alone.

This is required for every ERI project, with or without Tailwind (3.0.0). Without it, the `EriAppHeader` and `EriAppFooter` components will render in the DOM but be invisible, because Tailwind 4 does not scan `node_modules` by default.

---

## Usage

```tsx
import { EriPageLayout, EriHeroSection, EriStatusBadge, EriContactUsButton } from '@eri/components';
```

Wrap your router in `EriPageLayout` in `App.tsx`:

```tsx
<EriPageLayout
  appName="Your App Name"
  status="BETA"
  version="V.2026.04.17"
  showCTA
  source="your-app-id"
  sourceLabel="Your App Name"
  returnUrl={window.location.href}
  footerTagline="Your app tagline."
>
  {/* your routes here */}
</EriPageLayout>
```

Pass `showCTA` on public pages. Pass `showCTA={false}` on the ERI Platform and CPR (Nicklas, 10 Nov 2026) and in internal admin tools. **Never** pass `showCTA={!isAuthenticated}`. The footer has its own switch (2.21.0): `showFooterContact={false}` leaves out the footer's "Contact us" column and keeps the other three in order (ERI Platform and CPR, Nicklas, 10 Nov 2026: "contact us - do not include this yet"). It defaults to true, so public pages keep the column; `EriAppFooter` takes the same switch as `showContact`.

### The menu panel, the app sidebar and the breadcrumb (2.20.0)

Pass `menu` and the layout draws the one menu panel — a bare ☰ at the far right of the header opens it from the right — and, if you list `appSections`, a 224px sidebar on the left of the page on desktop:

```tsx
<EriPageLayout
  appName="Climate Performance Review"
  status="BETA"
  version="V.2026.11.10"
  showCTA={false}
  showFooterContact={false}
  showThemeToggle
  headerTheme="auto"
  mainId="main"
  menu={{
    platformLinks: [{ label: 'Home', href: '/' }, { label: 'Data Lake', href: '/data-sources', current: false }],
    appTitle: 'This application · CPR',
    appSections: [{ title: 'CPR application', links: [{ label: 'Overview', href: '/cpr', current: true }] }],
    account: <YourSignInControl />,   // "Your access" / "Sign in": the package has no sign-in of its own
    linkComponent: YourRouterLink,     // optional: client-side navigation
  }}
>
  <EriBreadcrumbBar items={[{ label: 'ERI Platform', href: '/' }, { label: 'Applications', href: '/applications' }, { label: 'CPR' }]} />
  {/* the page: no <main> of its own, the layout draws it */}
</EriPageLayout>
```

- At 800px and below the sidebar is hidden and the same `appSections` are the first block of the panel (they never stack above the page).
- Below 640px the header leaves out the status badge, version and Contact Us; the panel carries them.
- `clearHeader` (default true with `menu`, `breadcrumbs` or `workflowHeader`) starts the page under the fixed header with `padding-top: var(--eri-header-height)`; the token is 64px from 640px up and 73px below.
- `EriBreadcrumbBar` is the one breadcrumb position: 16px under the header, at `--eri-content-inset`.
- Header colours are tokens with the ERI standard as default: `--eri-header-bg`, `--eri-header-ink`, `--eri-header-muted` and a `-light` set for `headerTheme="auto"`. Define them in your own CSS to override; nothing changes if you do not.

---

## Components

| Component | Purpose |
|---|---|
| `EriStatusBadge` | App status pill (ALPHA / BETA / PREVIEW; no badge = live) |
| `EriContactUsButton` | Accent Lime CTA linking to the shared contact service |
| `EriAppHeader` | Canonical 64px fixed dark header (two rows, 73px, on phones) |
| `EriAppFooter` | Canonical dark footer with confirmed nav links |
| `EriHeroSection` | Full-viewport hero section |
| `EriPageLayout` | Layout wrapper — renders header + footer once; with `menu`, also the menu panel and the app sidebar |
| `EriNavDrawer` | The one menu panel, opened from the right by the header's ☰ (drawn by `EriPageLayout` when you pass `menu`) |
| `EriAppSidebar` | An app's own sections, 224px on the left; hidden at 800px and below, where the panel carries them |
| `EriBreadcrumbBar` | One breadcrumb position for every page |
| `EriAppShell` | The frame of a working page: header, menu, collapsible sidebar, breadcrumb, optional workflow header, 1440px workspace |
| `EriStoryShell` | The frame of a page to read: header with Contact Us, optional hero surface, one reading column, footer |
| `EriFigureList` | Key figures: a card of rows, or (`layout="tiles"`) tiles with "of N", a share, one line and one card-level as-of line |
| `EriPartBar` | A part-of-whole bar with its legend attached; `EriPartSwatch` is the same colour as a small square for table headers |
| `EriStepBar` | The steps of a workflow in phases, with their state; on a phone previous, next and a list of all steps |
| `EriInfoPopover` | "How it works", or a small info button: a titled box with structured text and links |
| `EriGradeMark` | The grade of one action, always with its word: five grades, Yes and No, "Not relevant", or no grade |
| `EriGradeSquares` | Every action at a glance: a square per action in its grade's colours, by section, with a legend |

### Design tokens (3.0.0)

`src/tokens.css` is the one place a colour, font, space or radius is written. Light is the default; the class `dark` on `<html>` gives dark mode.

| Group | Names |
|---|---|
| Surfaces, text | `--eri-canvas`, `--eri-surface`, `--eri-surface-soft`, `--eri-surface-muted`, `--eri-ink`, `--eri-muted` |
| Edges | `--eri-border` (a light line for card edges, rows and dividers), `--eri-control-border` (the outline of a control), `--eri-focus` |
| The interactive green | `--eri-action`, `--eri-action-hover`, `--eri-action-fg` (text on it), `--eri-action-soft` |
| Status | `--eri-ok`, `--eri-warning`, `--eri-danger`, `--eri-info`, each with `-soft` and `-border` |
| Grades | `--eri-grade-0-bg` / `-fg` to `--eri-grade-4-bg` / `-fg` (Not started to Leading) |
| Pillars | `--eri-pillar-1-swatch`, `-tint`, `-ink` to 5; `--eri-pillar-fg` is the text on a swatch. A swatch is a fill: draw text and lines with `-ink` |
| Charts | `--eri-chart-1` to `-5`, used in that order |
| Always dark, story | `--eri-inverse-*`, `--eri-story-hero` / `-fg`, `--eri-story-cta` / `-fg` |
| Fonts, space, shape | `--eri-font-heading` (Archivo), `--eri-font-body` (Open Sans), `--eri-font-mono`, `--eri-space-1` to `-6`, `--eri-radius-md`, `--eri-shadow-sm` |

The short names used up to 2.21.0 (`--card`, `--primary`, `--border`, `--space-1`…) are deprecated aliases of these. They keep working, and the components still read them, so an app that sets one keeps its own value. `server/componentTokens.test.ts` measures every text pair (at least 4.5:1) and every control border, status border, focus and chart colour (at least 3:1) in both modes. `--eri-border` is decorative and outside the 3:1 rule: never make it the only outline of a control or a state. `ERI_CONTRAST_TABLE=1 pnpm vitest run server/componentTokens.test.ts` prints the figures.

### Light and dark: who owns the mode (3.0.0)

- **Your app:** pass `theme` and `onThemeChange` to `EriPageLayout`, a shell or `EriAppHeader`, and set the `dark` class on `<html>` yourself. The header follows without a remount and never touches `<html>` or `localStorage`.
- **The header:** pass neither. It keeps the choice in `localStorage` (`eri-theme`), sets the class, and starts in light when nothing is stored (up to 2.21.0 it started in dark).

### The two shells (3.0.0)

```tsx
<EriAppShell appName="ERI Platform" version="V.2026.12.29" theme={theme} onThemeChange={setTheme}
  menu={{ platformLinks, appSections, sidebarFoot: <YourThemeSwitch /> }}
  breadcrumbs={[{ label: 'Applications', href: '/applications' }, { label: 'Assessments' }]}
  workflowHeader={<YourSteps />}>
  {/* the page */}
</EriAppShell>

<EriStoryShell appName="ERI Platform" version="V.2026.12.29" source="story" sourceLabel="Our story" returnUrl={location.href}
  hero={<><h1>How we assess</h1><p>One method, open to everyone.</p></>}>
  {/* the text */}
</EriStoryShell>
```

Both are `EriPageLayout` with its settings chosen. `workflowHeader`, `breadcrumbs` and `collapsibleSidebar` also work on `EriPageLayout` itself. `menu.sidebarFoot` is drawn at the foot of the sidebar, and in the menu panel on narrow screens and while the sidebar is narrowed; it needs `appSections`. When both are given, `EriAppShell` leaves the switch out of the header.

### The step bar and the info popover (3.1.0)

```tsx
<EriAppShell … workflowHeader={
  <EriStepBar label="Review steps" linkComponent={RouterLink}
    home={{ label: 'Home', heading: 'Overview', href: '/reviews', current: false }}
    phases={[
      { label: 'Phase 1 · Setup', steps: [
        { label: 'Scope', href: '/reviews/7/scope', state: 'done' },
        { label: 'Sources', href: '/reviews/7/sources', state: 'current' },
      ] },
      { label: 'Phase 2 · Result', steps: [
        { label: 'Report', state: 'unavailable', reason: 'Opens when every source is checked.' },
      ] },
    ]} />}>

<EriInfoPopover title="How the review works"
  points={[{ title: 'Choose', text: 'Pick one organisation.' }, { title: 'Check', text: 'See which sources are on file.' }]}
  linksTitle="Read more" links={[{ label: 'The full method', href: '/method' }]}>
  Four short steps, from sources to report.
</EriInfoPopover>
<EriInfoPopover iconOnly label="About the score" title="The score">One number from 0 to 4.</EriInfoPopover>
```

| `EriStepBar` | |
|---|---|
| `label` | Accessible name of the bar, and the title of the phone list |
| `phases` | `{ label, steps }[]`. A step has `label`, `state` and `href`; a step in state `unavailable` has a `reason` instead of a link |
| `home` | Optional place before step 1, without a number: `{ label, href, heading, current }` |
| `linkComponent` | Your router's link |

| `EriInfoPopover` | |
|---|---|
| `title`, `children`, `points` | The heading, free text and numbered points |
| `links`, `linksTitle`, `linkComponent` | Links at the foot; a click on one closes the box |
| `label`, `iconOnly` | The button's text (default "How it works"), or only a round "i" that `label` names |
| `wide` | 580px instead of 460px |

- States: `done`, `current`, `open`, `unavailable`. The app decides them; the bar only numbers the steps. A state is never shown by colour alone.
- No part of the bar changes size with the state, so the page does not move between steps. Keep the names and phases the same on every step.
- Short names: one or two words of up to nine letters stay whole at 1024px beside the sidebar.
- The bar follows its own width. It becomes previous, "All steps" and next below 430px for up to 6 places (home included), 700px for up to 10 and 950px for up to 14, and always for more.
- The popover uses the browser's own popover (Chrome 114, Safari 17, Firefox 125 or later). Do not put it inside a `<p>`, a link or a button.
- Nothing that exists changed: from 3.0.1, change the pin.

![Step bar and info popover, light and dark, desktop and phone](docs/2026-12-29-step-bar-info-popover/step-bar-info-popover-light-dark.png)

### The grade mark and the grade squares (3.2.0)

```tsx
<EriGradeMark grade={2} />                            // Taking action
<EriGradeMark grade="yes" size="small" />             // Yes
<EriGradeMark grade="not-relevant" />                 // Not relevant
<EriGradeMark grade={null} label="Missing data" />    // no grade, and why
```

| `EriGradeMark` | |
|---|---|
| `grade` | `0` to `4` (Not started, Started planning, Taking action, Advancing, Leading), `yes`, `no`, `not-relevant`, or `null` for no grade |
| `label` | Another word: for a scale with words of its own, or why there is no grade. It never changes the colour |
| `size` | `default`, 24px high on one line, or `small`, 18px, for a dense table |

- One shape for every assessment. The word is always written out, at both sizes; there is no abbreviated form. A screen reader reads the word.
- Give the reason with `label` ("Missing data") when it is known; plain "No grade" only when it is not.
- Never add Yes to Advancing, or No to Not started, in a count: they are different scales that share a colour.
- A solid edge is a grade, a dashed edge is not. Without colour the five grades go from light to dark (in dark mode from dark to light).
- Yes has the colour of Advancing and No that of Not started: the word tells them apart.
- In a narrow column the word breaks between words and is never cut. On paper the mark keeps its fill.
- Translate your own codes to `grade` in one place in your app. A value outside the scale is drawn as "No grade".
- It is not a control: put it inside your own link or button.
- Nothing that exists changed: from 3.1.0, change the pin.


```tsx
<EriGradeSquares linkComponent={RouterLink} sections={[
  { name: 'Section one', note: '1 of 2 under way', actions: [
    { code: 'A1:1', title: 'Example action', grade: 2, href: '/actions/a1-1' },
    { code: 'A1:2', title: 'Another action', grade: null, label: 'Missing data', href: '/actions/a1-2' },
  ] },
]} />
```

| `EriGradeSquares` | |
|---|---|
| `sections` | `{ name, note, actions }[]`. An action has `code` (up to five characters), `title`, `grade`, `label`, and `href` for a link or `onClick` for a button |
| `legend` | The marks in use, with the number of actions. Default true; pass `false` when several stand together and draw your own |
| `linkComponent` | Your router's link |

- A square is 40 by 40 px. A screen reader reads the code, the grade's word and the title.
- On hover and keyboard focus the word and the title stand on a line kept free under the section's squares: nothing is covered, nothing moves. A long title is cut there with "…". A touch screen has no hover: the word is where the square leads, and in the legend.
- Codes are keys: each only once in a section.

![Every state, light, dark and black and white](docs/2026-12-31-grade-mark/grade-mark-states.png)
![Narrow and 200% zoom, light and dark](docs/2026-12-31-grade-mark/grade-mark-narrow-zoom.png)
![Grade squares, light, dark and black and white](docs/2026-12-31-grade-mark/grade-squares.png)
![Grade squares, narrow and 200% zoom](docs/2026-12-31-grade-mark/grade-squares-narrow-zoom.png)

### Moving from 2.21.0 to 3.0.0

1. Change the pin. Every export, prop and token name of 2.21.0 still works.
2. Every host must import the package stylesheet, `@eri/components/styles.css`, whether or not it uses Tailwind: the header, footer and Contact Us button no longer carry colours of their own.
3. If your app relied on this package for a global reset, import one yourself (Tailwind's own `@import "tailwindcss"` has it). Delete any step that rewrote or scoped the package's reset.
4. If first-time readers should see dark, pass `theme="dark"` or set the mode yourself.
5. Pass `theme` and `onThemeChange` instead of remounting the header with a `key`.
6. Your bundler must handle `.woff2` files referenced from CSS (Vite and webpack 5 do).

### Moving from 3.0.0 to 3.0.1

The grade colours of steps 1, 2 and 4 changed, so that the five grades can be told apart, also with colour-blindness and without colour. No name, export or prop changed. Grades 0 and 3 are as before.

| Token | Light | Dark |
|---|---|---|
| `--eri-grade-1-bg` | `#e0f2fe` to `#8cc4f0` | `#132c3d` to `#275a88` |
| `--eri-grade-1-fg` | unchanged | `#93c5fd` to `#ffffff` |
| `--eri-grade-2-bg` | `#fef0c7` to `#d08c1f` | `#3a2a0e` to `#b07514` |
| `--eri-grade-2-fg` | `#733b00` to `#3a2300` | `#fcd34d` to `#1a1000` |
| `--eri-grade-4-bg` | `#1b5e30` to `#0f3a1c` | `#86e09e` to `#c9f5d4` |

1. Change the pin.
2. Use each `-fg` only on its own `-bg`. In dark mode `--eri-grade-2-fg` is now near-black and `--eri-grade-1-fg` white: neither works as coloured text on a page surface.
3. Grades 1 and 2 are no longer pale tints. Text in another colour on them needs a new look: `--eri-ink` on `--eri-grade-2-bg` is below 4.5:1 in dark mode.
4. A colour is never the only sign of a grade: show its number or name too.

### Figure tiles and the part-of-whole bar (2.21.0)

```tsx
<EriFigureList layout="tiles" title="Where the engine stands today" hideTitle
  asOf={<><EriStatusBadge status="BETA" theme="light" /> <span>9 Nov 2026, 14:08 UTC</span></>}
  rows={[
    { key: 'same', label: 'Same grade as the experts', value: '311', of: 'of 560', share: '55.5 % of all grades', line: "The engine gives the expert's exact grade." },
    { key: 'open', label: 'Not yet explained', value: '93', of: 'of 249', line: 'Must be 0 before the trial can start.', tone: 'attention' },
  ]} />

<EriPartBar label="560 grades: 311 same grade, 47 fixable, …" segments={[
  { key: 'same', n: 311, tone: 'success', name: 'Same grade', value: '311 of 560', share: '55.5 %', description: "The engine gives the expert's exact grade." },
  { key: 'fixable', n: 47, tone: 'primary', hatched: true, name: 'Fixable', value: '47 of 560', share: '8.4 %', description: 'We know why they differ and can fix it.' },
]} />
<th><EriPartSwatch tone="primary" hatched /> Fixable</th>   {/* a table column that shares a part's meaning shares its colour */}
```

- `EriFigureList layout="tiles"` is for figures that read as a set: 4 tiles across at 1440px, 2 across below 1100px. There is no badge and no per-row date: say "as of" once, with `asOf`. The tiles layout draws no card border: put it in the page's own card. `list` stays the default and is unchanged.
- `EriPartBar` computes nothing but widths: the caller passes every number and word. The legend sits directly under the bar at body size; `size="compact"` is a thin bar for a table row (with `legend={false}`). Tones are tokens: `success`, `warning`, `danger`, `primary`, `muted`; `hatched` draws stripes. `className` gives a part its own token-only fill, on the bar part and the legend swatch alike.

---

## Update workflow

When a component is updated in the BDS:

1. The BDS task edits the file in `packages/eri-components/src/`, runs `pnpm build:css` to rebuild `dist/eri-components.css`, and saves a checkpoint (which pushes to this GitHub repo)
2. Each ERI site picks up the change on its next deploy automatically (pnpm resolves the GitHub URL at install time)
3. To force an immediate update without waiting for a deploy, run `pnpm update @eri/components` in the target project

---

## Scope

These components apply to **public-facing ERI product apps** only (Taxonomy, Professional Services Matrix, HAL, and future apps). The BDS site itself is explicitly exempt — it uses its own `PublicLayout` with a white header appropriate for a reference document.
