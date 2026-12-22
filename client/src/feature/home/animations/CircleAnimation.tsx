import type { JSX } from "react";
import { keyframes, styled } from "styled-components";

const CircleAnimation = (): JSX.Element => (
	<CircleWrapper aria-hidden="true">
		<CircleElement />
	</CircleWrapper>
);

CircleAnimation.displayName = "CircleAnimation";

export default CircleAnimation;

const CIRCLE_DIAM = "200px";
const CIRCLE_RADI = "100px";
const Y_MIDDLE = "50dvh";
const X_MIDDLE = "50dvw";

const orbit = keyframes`
  from { transform: rotate(0deg) translate(-100px) rotate(0deg); }
  to { transform: rotate(360deg) translate(-100px) rotate(-360deg); }
`;

const CircleWrapper = styled.div`
	position: absolute;
	top: calc(${Y_MIDDLE} - ${CIRCLE_RADI});
	left: calc(${X_MIDDLE} - ${CIRCLE_RADI});
	width: ${CIRCLE_DIAM};
	height: ${CIRCLE_DIAM};
	margin: auto;
	border: 1px solid var(--md-sys-color-outline-variant);
	border-radius: var(--md-sys-shape-corner-full);
	transform: translateY(10px);
`;

const CircleElement = styled.div`
	position: absolute;
	inset: 0;
	width: 20px;
	height: 20px;
	margin: auto;
	border-radius: var(--md-sys-shape-corner-full);
	background: var(--md-sys-color-primary);
	opacity: 0.75;
	animation: ${orbit} 6s linear infinite;

	@media (prefers-reduced-motion: reduce) {
		animation: none;
		transform: translate(-100px);
	}
`;
