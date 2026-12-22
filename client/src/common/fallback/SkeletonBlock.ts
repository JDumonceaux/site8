import styled, { keyframes } from "styled-components";

const shimmer = keyframes`
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

/**
A shimmering placeholder block for loading skeletons. Give it a size with
styled(SkeletonBlock); the shimmer matches Fallback and stops when the user
prefers reduced motion.
*/
const SkeletonBlock = styled.div`
	border-radius: var(--md-sys-shape-corner-extra-small);
	background: linear-gradient(
		90deg,
		var(--md-sys-color-surface-container-high) 25%,
		var(--md-sys-color-outline-variant) 50%,
		var(--md-sys-color-surface-container-high) 75%
	);
	background-size: 800px 100%;
	animation: ${shimmer} 1.4s infinite linear;

	@media (prefers-reduced-motion: reduce) {
		animation: none;
	}

	@media (forced-colors: active) {
		border: 1px solid GrayText;
	}
`;

export default SkeletonBlock;
