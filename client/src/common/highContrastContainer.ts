import { css, type RuleSet } from "styled-components";

/**
Keeps icons, text and focus outlines readable on a container color. In the
high-contrast theme, containers switch to the opposite lightness, so the surface
colors used by the controls inside no longer stand out.
*/
export const highContrastContainer = (
	role: "primary" | "secondary",
): RuleSet => css`
	@media (prefers-contrast: more) {
		--md-sys-color-on-surface: var(--md-sys-color-on-${role}-container);
		--md-sys-color-on-surface-variant: var(--md-sys-color-on-${role}-container);
		--md-sys-color-secondary: var(--md-sys-color-on-${role}-container);
	}
`;
