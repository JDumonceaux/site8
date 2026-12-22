import { css, keyframes } from "styled-components";

// Holds one shadow, and only applies once the table has scrolled by 1px.
const scrolledShadow = keyframes`
	from, to { box-shadow: var(--md-sys-elevation-level-2); }
`;

/**
Lifts a sticky table header while its table is scrolled.
Browsers without scroll-driven animations show no shadow.
*/
const scrolledHeaderShadow = css`
	@supports (animation-timeline: scroll()) {
		animation: ${scrolledShadow} linear forwards;
		animation-timeline: scroll(nearest);
		animation-range: 1px 100%;
	}
`;

export default scrolledHeaderShadow;
