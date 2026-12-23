---
name: c-modern-css
description: "Reference and adoption workflow for new CSS features in the site8 client: customizable select (appearance: base-select, ::picker(select), selectedcontent), CSS carousels (::scroll-button, ::scroll-marker), scroll-spy (scroll-target-group, :target-current), scroll-driven animations, scroll-state container queries (stuck, snapped), anchor positioning with popovers, field-sizing, sibling-index()/sibling-count(), typed attr(), and @starting-style. Use when asked to modernize CSS, replace JavaScript with CSS, style a select dropdown, build a carousel or scroll-spy, stagger animations, animate an element's entry, position a menu or popover, auto-grow a textarea, or detect stuck or snapped elements. Not for ordinary styling tweaks."
argument-hint: "Feature name or path to audit (optional)"
---

# Modern CSS

Based on [CSS in 2026 (LogRocket)](https://blog.logrocket.com/css-in-2026/), with syntax and browser support corrected against MDN.

## Browser support

First version with support, from MDN browser-compat-data on 2026-12-20. Current releases then: Chrome 159, Firefox 162, Safari 27.3. Edge matches Chrome.

| Feature | Chrome | Firefox | Safari | Use |
| --- | --- | --- | --- | --- |
| `@starting-style` | 117 | 129 | 17.5 | Freely |
| `text-wrap: balance`, `dvh` units | 114 | 121 | 17.5 | Freely |
| Scroll-driven animations (`animation-timeline`, `timeline-scope`) | 116 | 159 | 26 | Inside `@supports` |
| `field-sizing: content` | 123 | 152 | 26.2 | Inside `@supports` |
| Anchor positioning (`position-area`, `anchor()`, `anchor-size()`) | 144 | 148 | 26 | Inside `@supports`; ask before making it the floor for a menu |
| `sibling-index()`, `sibling-count()` | 138 | 154 | 26.2 | With a fallback |
| Typed `attr()` | 133 | 155 | 27.3 | With a fallback |
| `appearance: base-select`, `::picker(select)` | 135 | No (behind a flag) | 27 | Enhancement only |
| `<selectedcontent>` | 135 | No | 27 | Enhancement only |
| `::scroll-button()`, `::scroll-marker`, `::scroll-marker-group` | 135 | No | No | Enhancement only |
| `:target-current` | 135 | No | No | Enhancement only |
| `scroll-target-group` | 140 | No | No | Enhancement only |
| `container-type: scroll-state` (`stuck`, `snapped`, `scrollable`) | 133 | No | No | Enhancement only |
| `scroll-state(scrolled: …)` | 144 | No | No | Enhancement only |

- **With a fallback**: put a plain declaration before the new one. Older browsers drop the line they can't parse.
- **Inside `@supports`**: the fallback is the block's absence, so the base styles must work alone.
- **Enhancement only**: the UI must stay fully usable without it. Do not remove working JavaScript in favor of it unless the user accepts losing that behavior in unsupported browsers.

If this table is more than a few months old, recheck the feature on MDN before relying on it.

## Features

Examples are the contents of a styled-components template, using the custom properties in `client/src/styles/main.css`. Check that new syntax survives styled-components 6.4 (the installed version) by inspecting the generated `<style>` in the browser; it passes unknown at-rules and pseudo-elements through, but confirm once per feature.

### Customizable select

Styles a native `<select>` and its dropdown while keeping native keyboard and focus behavior. Replaces custom dropdowns.

`client/src/common/input/input-select/InputSelect.tsx` renders a native `<select>` (wrapped by `Input.Select`). Add this there rather than writing another select.

```css
@supports (appearance: base-select) {
  &,
  &::picker(select) {
    appearance: base-select; /* needed on both */
  }
  &::picker(select) { border-radius: var(--border-radius-sm); }
  &::picker-icon { display: none; }
  option::checkmark { color: var(--primary-color); }
}
```

`<selectedcontent>` mirrors the chosen option's content in the closed field. It is an HTML element, not a pseudo-element:

```html
<select>
  <button><selectedcontent></selectedcontent></button>
  <option value="a">…icon and label…</option>
</select>
```

- Rich option content falls back to plain text, so the text alone must make sense.
- Using `<selectedcontent>` in React is untested in this repo. Check for type errors, nesting warnings, and that it updates when a controlled value changes.

### Staggering and count-based layout

`sibling-index()` starts at 1. Replaces `:nth-child()` ladders and `--index` inline styles.

```css
transition-delay: 0s;
transition-delay: calc(40ms * (sibling-index() - 1));

width: 25%;
width: calc(100% / sibling-count());
```

Every element sibling counts, including ones hidden with `display: none`. Cap delays on long lists with `min()`.

### Typed attr()

Reads a `data-*` attribute as a typed value in any property.

```css
background-color: transparent;
background-color: attr(data-tag-color type(<color>), transparent);
```

- The type must be wrapped in `type()`. The article's `attr(data-bg-color color, transparent)` is wrong: in Chromium it silently gives the fallback.
- Units are the exception: `attr(data-size px, 16px)` is valid.
- The result can't be used as a URL.
- In React, prefer existing transient props (`$color`) or CSS variables. Use this when the attribute is already in the markup.

### @starting-style

Sets the values an element transitions *from* when it first renders or leaves `display: none`. Replaces mount flags and `requestAnimationFrame` tricks. It is not a container query, despite the article's description.

```css
opacity: 1;
transition: opacity 200ms ease-out;

@starting-style { opacity: 0; }

@media (prefers-reduced-motion: reduce) { transition: none; }
```

- It covers entry only. Exit animations on unmounted React elements still need other handling.
- Animating `display` also needs `transition-behavior: allow-discrete`, which Firefox doesn't support for `display`. There the change is instant.
- Put it after the base declarations. It adds no specificity, so an earlier block is overridden.

### CSS carousel

The browser generates the buttons and dots. Replaces `scrollLeft` math and scroll listeners.

```css
display: flex;
overflow-x: auto;
scroll-snap-type: x mandatory;
scroll-marker-group: after; /* creates the dot container */

& > li { scroll-snap-align: center; }

&::scroll-button(left) { content: "←" / "Previous"; }
&::scroll-button(right) { content: "→" / "Next"; }
&::scroll-button(*):disabled { opacity: 0.38; }

&::scroll-marker-group { display: flex; justify-content: center; gap: 8px; }
& > li::scroll-marker { content: ""; width: 12px; height: 12px; border-radius: 50%; background: var(--border-medium); }
& > li::scroll-marker:target-current { background: var(--primary-color); }
```

- Buttons and markers don't appear without `content`. The text after `/` is the accessible name.
- Without support it is still a scrollable, snapping list.

### Scroll-spy

Highlights the link whose target is in view. Replaces `IntersectionObserver` scroll-spies. `scroll-target-group` is a CSS property, not an attribute as the article says.

```css
/* on the element that contains the <a href="#section"> links */
scroll-target-group: auto;

a:target-current { font-weight: 700; }
```

This is visual only. If the current link must be announced, keep setting `aria-current` in JavaScript.

### Scroll-driven animations

Ties a style to scroll position. Use this, not scroll-state queries, to replace listeners that only toggle a style, because it works in every current browser. The app bar and side sheet already use it (`client/src/common/appbar/appbar.tsx`, `client/src/common/side-sheet/SideSheet.tsx`, inside `@supports`); copy their pattern rather than adding a scroll listener.

```css
/* keyframes\`from, to { box-shadow: var(--shadow-md); }\` */
@supports (animation-timeline: scroll()) {
  animation: ${scrolledShadow} linear forwards;
  animation-timeline: scroll(nearest); /* after the shorthand, which resets it */
  animation-range: 1px 100%;
}
```

- Identical `from, to` keyframes make an on/off switch: nothing applies before the range starts.
- Always keep the `@supports` guard. Without it, older browsers run the animation as a normal one and stick in the end state.
- An element with nothing to scroll has an inactive timeline, so the style never applies.
- To style something outside the scroller, name the timeline with `scroll-timeline: --name block` and put `timeline-scope: --name` on a common ancestor.

### Anchored menus and popovers

Places a popover next to its trigger, with no measuring or scroll listeners. The top layer also stops dialogs and scrollers from clipping it. The client already uses it for its own menus and popovers (`client/src/common/menus/MenuLayout.tsx`, `PopoverPanel.tsx`, `date-picker/DatePickerLayout.tsx` and the combobox in `input/base/input-base/InputBaseLayout.tsx`). Only tooltips use Radix (`@radix-ui/react-tooltip`), which positions them itself. Build new panels on `PopoverPanel` before writing new anchor CSS.

```tsx
panel.showPopover({ source: trigger }); // source becomes the anchor
```

```css
position: fixed;
inset: auto; /* clear the browser's popover defaults */
position-area: self-block-end span-self-inline-end;
position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --fit-height, --fit-height flip-block;
margin: 4px 0;
```

- Shared `@position-try` rules (`--fit-height`, `--pin-to-bottom`) live in `client/src/styles/main.css`, so every component can use them. Add new named fallbacks there too.
- The `self-` keywords follow the element's own direction; the plain ones follow the page's.
- In a child's ref callback, a parent ref is still null on first mount. Use `parentElement` as the source.
- If you use `anchor()` without `position-area`, also set `position-anchor: auto`. Otherwise current browsers ignore the source.
- A popover keeps its original anchor. Give it a new `key` if its trigger changes.

### Auto-growing text areas

`field-sizing: content` makes a field fit its text. It ignores `rows`, so set `min-height` from it with `lh` units, and set a `max-height`. `Input.TextArea` (`client/src/common/input/text-area/TextArea.tsx`) already uses it inside `@supports (field-sizing: content)`; follow it for other auto-growing fields.

### Scroll-state queries

Reacts to a container being stuck, snapped, or scrollable. Chrome and Edge only, so prefer a scroll-driven animation where one can do the job.

```css
/* on the sticky element */
position: sticky;
top: 0;
container-type: scroll-state;

& > div {
  @container scroll-state(stuck: top) { box-shadow: var(--shadow-md); }
}
```

For carousels, put `container-type: scroll-state` on the snap item and query `scroll-state(snapped: x)`.

The query styles **descendants** of the container, never the container itself. Add an inner wrapper if needed.

## Workflow

**Building something specific:** use the matching section, then verify.

**Auditing or modernizing:** plan first, and edit nothing until the user approves.

1. Search `client/src/`, or the path given, excluding tests:

   | Search for | Candidate |
   | --- | --- |
   | `addEventListener("scroll"`, `onScroll`, `scrollY` that only toggles a style | Scroll-driven animation |
   | `getBoundingClientRect` with scroll and resize listeners to place a panel | Anchored popover |
   | JavaScript that resizes a textarea to its text | `field-sizing` |
   | `scrollLeft`, `scrollBy` | CSS carousel |
   | `IntersectionObserver` that sets an active link | Scroll-spy |
   | `:nth-child()` ladders, `--index`, `$index` | `sibling-index()` |
   | Mount flags or entry-only `keyframes` | `@starting-style` |
   | Custom listbox with plain single selection | Customizable select |

2. Read each match. Rule out anything Radix positions (tooltips, dropdown menus, dialogs), paired enter/exit animations, and state that also drives behavior or ARIA.
3. Present a numbered list: file and line, current code, proposed code, benefit, and what unsupported browsers will show. Include what you ruled out and why. If nothing is worth changing, say so.
4. Implement only the approved items.

## Rules

- Follow the CSS property order in `.github/instructions/client-patterns.instructions.md`, and use the Material 3 tokens (`--md-sys-color-*`, `--md-sys-shape-*`, `--md-sys-elevation-*`, `--md-sys-motion-*`) from `client/src/styles/theme.css` and `main.css` rather than raw colors. See `c-material-ui`.
- Any new motion needs a `prefers-reduced-motion: reduce` override.
- Detect values with `@supports (property: value)` and pseudo-elements with `@supports selector(…)`.
- Add no polyfills or packages for these features.

## Verify

From `client/`, run `npm run typecheck`, `npx biome check <touched files>`, and `npx vitest run <related test>`.

Client tests run in real Chromium (Vitest browser mode), so they can check layout, but only in Chromium; they say nothing about other browsers or fallbacks. Check the page in Chrome, and for "With a fallback" and "Enhancement only" features also in Firefox, or ask the user to. Check keyboard use for selects and carousels. Report anything you couldn't check.
