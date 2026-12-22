import type { JSX, ReactNode } from "react";

import styled, { css } from "styled-components";

type StickyMenuWrapperProps = {
	readonly children: ReactNode;
	readonly className?: string;
	readonly variant?: "card" | "plain";
};

/**
Keeps a page's menu or filter bar in view below the app bar while the page
scrolls. The card variant is a Material 3 outlined card.
*/
const StickyMenuWrapper = ({
	children,
	className,
	variant = "card",
}: StickyMenuWrapperProps): JSX.Element => (
	<Container $variant={variant} className={className}>
		{children}
	</Container>
);

export default StickyMenuWrapper;

const Container = styled.div<{ readonly $variant: "card" | "plain" }>`
  position: sticky;
  top: calc(var(--layout-header-height, 64px) + 0.5rem);
  z-index: 10;
  margin-top: 0;

  ${({ $variant }) =>
		$variant === "card" &&
		css`
      margin-bottom: 1rem;
      padding: 0.75rem;
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: var(--md-sys-shape-corner-medium);
      background-color: var(--md-sys-color-surface-container-low);
    `}
`;
