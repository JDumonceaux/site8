import { css } from "styled-components";

/**
The 48px target, invisible native input and state-layer shape shared by the
checkbox and radio.
*/
export const selectionTargetStyles = css`
	position: relative;
	display: inline-grid;
	flex: 0 0 48px;
	place-items: center;
	width: 48px;
	height: 48px;
	border-radius: 50%;

	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	&::before {
		position: absolute;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		content: "";
		opacity: 0;
		transform: scale(0.8);
		transition: opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
			transform var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}
`;
