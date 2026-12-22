import type { JSX } from "react";
import { keyframes, styled } from "styled-components";

const TitleAnimation = (): JSX.Element => (
	<TitleElement aria-level={1} role="heading">
		React Notes
	</TitleElement>
);

TitleAnimation.displayName = "TitleAnimation";

export default TitleAnimation;

const riseIn = keyframes`
  from { transform: translateY(800px); }
  to { transform: translateY(0); }
`;

const TitleElement = styled.div`
	background: linear-gradient(
		0deg,
		var(--md-sys-color-primary) 0%,
		var(--md-sys-color-tertiary) 100%
	);
	background-clip: text;
	color: transparent;
	font-family: var(--md-sys-typescale-font);
	font-size: clamp(3rem, 12vw, 7rem);
	font-weight: 400;
	line-height: 1.1;
	animation: ${riseIn} 1.5s var(--md-sys-motion-easing-standard);

	@media (prefers-reduced-motion: reduce) {
		animation: none;
	}

	@media (forced-colors: active) {
		color: CanvasText;
	}
`;
