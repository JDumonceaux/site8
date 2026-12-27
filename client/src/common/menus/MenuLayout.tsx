import styled from "styled-components";
import popoverEntrance from "./popoverEntrance";

export const Root = styled.span`
	display: inline-flex;
`;

export const Panel = styled.div<{
	readonly $area: string;
	readonly $color: "standard" | "vibrant";
	readonly $hasSubmenu: boolean;
	readonly $isSubmenu: boolean;
}>`
	position: fixed;
	inset: auto;
	position-area: ${({ $area }) => $area};
	position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --fit-height, --fit-height flip-block;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	width: max-content;
	min-width: min(112px, calc(100vw - 16px));
	max-width: min(280px, calc(100vw - 16px));
	max-height: calc(100dvh - 16px);
	/* A submenu anchors to its item, so clear the parent's 8px padding and a 4px gap. */
	margin: ${({ $isSubmenu }) => ($isSubmenu ? "0 12px" : "4px 0")};
	overflow-y: auto;
	overscroll-behavior: contain;
	padding: 8px;
	border: 0;
	border-radius: ${({ $hasSubmenu }) => ($hasSubmenu ? "12px" : "28px")};
	background: ${({ $color }) => ($color === "vibrant" ? "var(--md-sys-color-tertiary-container)" : "var(--md-sys-color-surface-container-low)")};
	color: ${({ $color }) => ($color === "vibrant" ? "var(--md-sys-color-on-tertiary-container)" : "var(--md-sys-color-on-surface)")};
	box-shadow: var(--md-sys-elevation-level-2);
	transition: border-radius var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard);
	${popoverEntrance}
	@media (prefers-reduced-motion: reduce) { transition: none; }
	@media (forced-colors: active) { border: 1px solid CanvasText; }
`;

const SELECTED_ITEM_COLORS = {
	standard: {
		background: "var(--md-sys-color-tertiary-container)",
		text: "var(--md-sys-color-on-tertiary-container)",
	},
	vibrant: {
		background: "var(--md-sys-color-tertiary)",
		text: "var(--md-sys-color-on-tertiary)",
	},
} as const;

export const Item = styled.button<{
	readonly $color: "standard" | "vibrant";
	readonly $open: boolean;
	readonly $selected: boolean;
}>`
	display: flex;
	align-items: center;
	gap: 12px;
	box-sizing: border-box;
	width: 100%;
	min-height: 48px;
	padding: 8px 12px;
	border: 0;
	border-radius: ${({ $open, $selected }) => ($open || $selected ? "20px" : "12px")};
	background: ${({ $color, $selected }) => ($selected ? SELECTED_ITEM_COLORS[$color].background : "transparent")};
	color: ${({ $color, $selected }) => ($selected ? SELECTED_ITEM_COLORS[$color].text : "inherit")};
	font: inherit;
	text-align: start;
	text-decoration: none;
	cursor: pointer;
	&:hover:not(:disabled), &:focus-visible:not(:disabled) { background-image: linear-gradient(color-mix(in srgb, currentColor 8%, transparent), color-mix(in srgb, currentColor 8%, transparent)); }
	&:focus-visible { outline: 3px solid currentColor; outline-offset: -3px; }
	&:disabled { opacity: 0.38; cursor: not-allowed; }
`;

export const ItemText = styled.span`
	display: flex;
	flex: 1;
	flex-direction: column;
	min-width: 0;
	font-size: 0.875rem;
	line-height: 1.25rem;
`;

export const SupportingText = styled.span`font-size: 0.75rem; line-height: 1rem;`;

export const IconSlot = styled.span`display: inline-flex; flex-shrink: 0; & > svg { width: 24px; height: 24px; }`;

export const Trailing = styled.span`flex-shrink: 0; font-size: 0.75rem;`;

export const Chevron = styled(IconSlot)`&:dir(rtl) { transform: scaleX(-1); }`;

export const Separator = styled.hr<{ readonly $gap: boolean }>`
	align-self: stretch;
	border: 0;
	height: ${({ $gap }) => ($gap ? "8px" : "1px")};
	margin: ${({ $gap }) => ($gap ? "0" : "8px 4px")};
	background: ${({ $gap }) => ($gap ? "transparent" : "var(--md-sys-color-outline-variant)")};
	flex-shrink: 0;
`;

export const MenuGroup = styled.fieldset`
	display: flex;
	flex-direction: column;
	min-width: 0;
	margin: 0;
	padding: 0 0 0 0.75rem;
	border: 0;
`;

export const GroupLabel = styled.div`
	margin-inline-start: -0.75rem;
	padding: 0.5rem 0.75rem;
`;
