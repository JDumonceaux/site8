import { css, keyframes } from "styled-components";

// Separate from transform, which some popovers use for their position.
const enter = keyframes`
	from { opacity: 0; scale: 0.96; translate: 0 -4px; }
`;

/**
Grows a menu or other popover into place when it opens.
*/
const popoverEntrance = css`
	animation: ${enter} var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard-decelerate);
	@media (prefers-reduced-motion: reduce) { animation: none; }
`;

export default popoverEntrance;
