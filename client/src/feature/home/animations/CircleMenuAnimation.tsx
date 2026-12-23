import LinkButton from "@common/link/link-button/LinkButton";
import type { JSX } from "react";
import { css, keyframes, styled } from "styled-components";

const Y_MIDDLE = "50dvh";
const X_MIDDLE = "50dvw";
const CENTER_TOP = "25dvh";
// The circle layout needs room for links up to 350px left of centre.
const CIRCLE_MIN_WIDTH = "800px";

type MenuLink = {
	readonly label: string;
	readonly left: string;
	readonly to: string;
	readonly top: string;
};

const LINKS: readonly MenuLink[] = [
	{ label: "React", left: "- 100px", to: "/react", top: "- 0px" },
	{ label: "CSS", left: "- 300px", to: "/css", top: "+ 70px" },
	{ label: "Design styles", left: "+ 100px", to: "/design", top: "+ 70px" },
	{ label: "Cheat sheets", left: "- 350px", to: "/cheatsheet", top: "+ 140px" },
	{ label: "JavaScript", left: "+ 150px", to: "/javascript", top: "+ 140px" },
	{ label: "Maintenance", left: "- 350px", to: "/maintenance", top: "+ 210px" },
	{ label: "Security", left: "+ 150px", to: "/security", top: "+ 210px" },
	{ label: "AWS", left: "+ 100px", to: "/aws", top: "+ 280px" },
	{ label: "Photos", left: "- 100px", to: "/photos", top: "+ 350px" },
];

const CircleMenuAnimation = (): JSX.Element => (
	<Cloud>
		{LINKS.map((link) => (
			<AnimatedLink
				$left={link.left}
				$top={link.top}
				key={link.to}
				to={link.to}
			>
				{link.label}
			</AnimatedLink>
		))}
	</Cloud>
);

CircleMenuAnimation.displayName = "CircleMenuAnimation";
export default CircleMenuAnimation;

const flyOut = keyframes`
  from {
    top: ${Y_MIDDLE};
    left: calc(${X_MIDDLE} - 75px);
  }
`;

// Narrow windows: the links wrap in a row under the title (WCAG 1.4.10 reflow).
const Cloud = styled.div`
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 8px;
	padding-block: 16px;

	@media (min-width: ${CIRCLE_MIN_WIDTH}) {
		display: contents;
	}
`;

const AnimatedLink = styled(LinkButton)<{
	readonly $left: string;
	readonly $top: string;
}>`
	@media (min-width: ${CIRCLE_MIN_WIDTH}) {
		position: absolute;
		z-index: 0;
		${({ $left, $top }) => css`
			top: calc(${CENTER_TOP} ${$top});
			left: calc(${X_MIDDLE} ${$left});
		`}
		animation: ${flyOut} 1.5s var(--md-sys-motion-easing-standard) backwards;
	}

	@media (min-width: ${CIRCLE_MIN_WIDTH}) and (prefers-reduced-motion: reduce) {
		animation: none;
	}
`;
