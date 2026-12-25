---
name: c-material-ui
description: "Design and style UI in the site8 client with its Material 3 system: --md-sys-* tokens, the shared components in client/src/common, interaction states, accessibility, and interface wording. Use when building or restyling a page, component, dialog, sheet, menu, form, button, card, or empty/error state, when choosing between components or button variants, when asked to make the UI look better or follow Material 3, when replacing an old CSS variable, or when reviewing UI for Material 3 consistency. For new CSS features (anchor positioning, scroll-driven animation, base-select), use c-modern-css. For charts, use dataviz."
argument-hint: "What to build, restyle or review"
---

# Material 3 UI

The client has its own Material 3 component library, built with styled-components and Radix and shared with the magic project. Work within it: make pages clear and consistent, not visually distinctive. Do not add another UI library, font, palette or icon set; icons come from lucide-react through `@common/icons`. `.github/instructions/typescript-react.instructions.md` forbids Font Awesome.

`client/src/common/README.md` lists every shared component by folder, including the site8-only ones.

## 1. Reuse before building

Look in `client/src/common/` first, then at the closest existing page in `client/src/feature/` (`travel/TravelPage.tsx` is a good full example). Read a component's props and its `.stories.tsx` before using it. Import by path through the `@common/*` alias, for example `@common/button/Button`.

| Need | Use |
| --- | --- |
| App shell (app bar, navigation rail and drawer) | `layout/Layout`, mounted by `feature/layouts/unified-layout/UnifiedLayout` |
| Page structure | `Layout.Main` (with `hasLeftMargin` and `hasRightMargin`) around the page, `Layout.PageHeader` for the title and its actions |
| Subject menu beside the content | `layout/WithSideMenu` (`menu`, `isMenuVisible`); the menu itself is a named `nav`, such as `MenuPanel` from `feature/generic/MenuPanel` with `ItemRender` rows |
| Page title with actions | `layout/PageHeader`, `layout/PageTitle` |
| Document title and meta tags | `meta/Meta`; every page renders one |
| Section heading, prose | `SectionHeading`, `Paragraph` from `typography/Typography` |
| Action with a text label | `button/Button` |
| Submit inside a `<form>` with an action | `button/SubmitButton` (uses `useFormStatus`) |
| Action with an icon only | `button/icon-button/IconButton` (`aria-label` is required), inside `tooltip/Tooltip` |
| Main action plus related alternatives | `button/SplitButton` |
| Navigation | A link: `link/link-button/LinkButton`, `link/styled-link/StyledLink`, `text-link/TextLink` |
| Button that looks like plain text | `link/styled-plain-button/StyledPlainButton` |
| Form fields | `input/Input` (`Input.Text`, `Input.Email`, `Input.Password`, `Input.Select`, `Input.Checkbox`, …), `date-picker/`, `switch/Switch`. Give each field a `name` when the form is read with `FormData` (the auth pages); `Input.File` controls its value, so use a hidden native file input behind a `Button` instead (see `feature/file-upload`) |
| List of actions | `menus/Menu`; `menus/PopoverPanel` only for custom content |
| Confirm an action | `dialog/ConfirmationDialog` |
| Short focused task | `dialog/Dialog`, with `fullScreenOnCompact` for long forms |
| Filters or settings beside the page | `side-sheet/SideSheet` |
| Tabular data | `table/table`, with `table/scrolledHeaderShadow` for sticky headers |
| Simple or sortable list | `list/List` |
| Grouped content | `card/Card`; `CardAction` if the whole card is one action |
| Removable or selectable values | `InputChip` in a `ChipSet`, from `chip/Chip` |
| Loading, error with retry, empty | `data-state`; for a page-specific skeleton, `styled(SkeletonBlock)` from `fallback/SkeletonBlock` |
| Errors inside one feature | `error-boundary` |
| Result of an action | `snackbar/useSnackbar` |
| Icons | The `@common/icons` barrel only. Brand logos (Amazon, Facebook, Google) are local SVGs there |

If a shared component nearly fits, extend it when the change would help other callers; otherwise wrap it with `styled(Component)` in the feature. Create a new shared component only when several features need it.

The files copied from magic use Biome's style (tabs, double quotes). Keep that style when editing them.

### Button emphasis

Use at most one `filled` button per page area, dialog or sheet, for the main action. Use `tonal` or `outlined` for secondary actions and `text` for the least important. Use `elevated` only where the button needs to stand out from a busy background.

`primary`, `secondary`, `ghost` and `discreet` are aliases of `filled`, `tonal`, `outlined` and `text`. Match the names already used in the file; use the Material names in new files.

The default size, `sm` (40px), suits nearly everything.

## 2. Tokens

| For | Use | Defined in |
| --- | --- | --- |
| Color | `--md-sys-color-*` | `client/src/styles/theme.css` |
| Corners | `--md-sys-shape-corner-*` | `client/src/styles/main.css` |
| Shadows | `--md-sys-elevation-level-1` to `-3` | `main.css` |
| Motion | `--md-sys-motion-duration-*`, `--md-sys-motion-easing-*` | `main.css` |
| Type | `--md-sys-typescale-*` | `main.css` |

- Check that a token exists before using it. Only part of the Material type, motion and elevation scales is defined, and a misspelled variable fails silently.
- Never edit `theme.css` by hand. It is generated from `client/src/lib/theme/colorScheme.ts` (seed `#5c786e`, the same as magic), and `colorScheme.test.ts` fails when the two drift apart.
- No literal colors, and no separate light and dark rules: the roles already switch. The exception is a color that is itself content, such as the Pantone swatch in `custom/pantone-color`. Give such swatches an `outline-variant` border.
- Pair each container with its own text role: `primary` with `on-primary`, `secondary-container` with `on-secondary-container`, `surface*` with `on-surface` or `on-surface-variant`.
- Separate regions with surface container levels first. Save shadows for things that float or that content scrolls under.
- Use `error` roles only for errors and destructive actions, not for emphasis.
- In new code, avoid the legacy aliases (`--border-radius-*`, `--shadow-*`, `--font-size-*`) when a Material token fits.

### Old site8 variables

The old `main.css` variables are gone and `feature/` uses only tokens. If an old variable turns up, use these replacements:

| Old variable | Material 3 token |
| --- | --- |
| `--text-primary-color`, `--text-primary`, `--palette-text` | `--md-sys-color-on-surface` |
| `--text-secondary-color`, `--text-secondary` | `--md-sys-color-on-surface-variant` |
| `--border-light` | `--md-sys-color-outline-variant` |
| `--border-color`, `--text-tertiary-color` | `--md-sys-color-outline` |
| `--surface-background-color` | `--md-sys-color-surface-container` |
| `--status-info`, `--palette-main-color` | `--md-sys-color-primary` |
| `--status-info-light` | `--md-sys-color-primary-container` |
| `--text-inverted-color` | `--md-sys-color-on-primary` |
| `--font-weight-medium`, `--font-weight-bold` | `500`, `700` |
| `--layout-sticky-top` | `--layout-header-height` |

## 3. Layout and markup

- Space in multiples of 4px, mostly 8, 16 and 24. Put more space between groups than within them.
- Keep reading pages calm and lists dense. Don't add hero sections or turn tables into cards.
- Content must work at 600px wide and below without the page scrolling sideways. Wide tables scroll inside their own region.
- Use `SectionHeading` and `Paragraph` rather than `h2`–`h6` and `p`; they keep the heading role for screen readers.
- Follow the CSS property order in `.github/instructions/client-patterns.instructions.md`.

## 4. States and accessibility

Shared components already handle these. Any custom interactive element must match them; copy the approach in `button/Button.tsx`.

- **Element**: a real `button`, `a` or `input`, never a clickable `div`.
- **Hover, focus, press**: a `currentColor` layer at 8%, 10% and 10% opacity.
- **Focus ring**: 3px `secondary`, 2px offset, on `:focus-visible`.
- **Disabled**: content in `on-surface` at 38%, filled containers at 10%. Don't fade the whole control.
- **Target**: at least 48×48px, extended invisibly if the control looks smaller. Neighboring targets must not overlap, and containers must not clip them.
- **Motion**: token durations and easing, only to show what changed, with a `prefers-reduced-motion: reduce` override. No decorative or page-load animation.
- **Forced colors**: anything shown only by background or shadow needs a `forced-colors: active` rule with system colors.
- **Meaning**: never by color alone. Add text, an icon or an ARIA state.

## 5. Wording

- Use sentence case, plain verbs and the words readers use, not file, table or API names.
- Say what a button does: "Save changes", not "Submit". Keep the same verb through the flow: "Delete" leads to "Deleted".
- Errors say what went wrong and how to fix it, without apologizing.
- Empty states say why nothing is shown and offer the next step.
- Confirmations name the item affected and what will be lost.

Keep existing labels unless the task is to change them; tests and Storybook stories often match on the text.

## 6. Reviewing UI

When asked to review, report findings before editing. Search the files in scope for:

| Search for | Likely problem |
| --- | --- |
| `#[0-9a-f]{3,8}`, `rgb(`, named colors | Literal color |
| `var(--` names not starting with `md-sys-` or another token in `main.css` | Old or misspelled variable |
| `box-shadow`, `border-radius`, `transition` with literal values | Missing token |
| `onClick` on a `div`, `span` or `li` | Not keyboard accessible |
| `outline: none` | Missing focus ring |
| `styled.button`, `styled.input`, `styled.select` | Duplicates a shared component |
| Several `filled` or `primary` buttons together | Unclear main action |

List each finding with its file and line, the effect on the user, and the fix. Some matches are deliberate, so read the code around each one first.

## 7. Verify

1. From `client/`, run `npm run typecheck`, `npx biome check <touched files>`, and `npx vitest run <related tests>`. Tests run in real Chromium; do not use JSDOM.
2. For a new or changed shared component, add or update its `.stories.tsx` to cover variants, disabled, error and long text.
3. Look at the result in light and dark, at a wide width and at 600px or less, and go through it with the keyboard. Storybook (`npm run storybook` in `client/`) has a color-scheme toolbar. Start the app with `npm run start:server` and `npm run start:client` from the repo root.
4. For custom states, also check reduced motion, forced colors and increased contrast. `client/src/styles/highContrast.test.tsx` shows how to emulate them in a test.

Say which of these you could not check.
