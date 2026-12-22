import type { JSX } from "react";

import styled from "styled-components";

/**
 * Main content area layout component following SOLID principles.
 */
type MainProperties = {
	as?: "div" | "main";
	/**
  The primary content to display in this section
  */
	children?: React.ReactNode;
	/**
  Whether page includes a fixed footer bar
  */
	hasFooter?: boolean;
	/**
  Whether to apply left margin
  */
	hasLeftMargin?: boolean;
	/**
  Whether to apply right margin
  */
	hasRightMargin?: boolean;
	id?: string;
	tabIndex?: number;
};

const Main = ({
	as = "main",
	children,
	hasFooter = false,
	hasLeftMargin = false,
	hasRightMargin = false,
	id,
	tabIndex,
}: MainProperties): JSX.Element => {
	return (
		<MainContainer
			$hasFooter={hasFooter}
			$hasLeftMargin={hasLeftMargin}
			$hasRightMargin={hasRightMargin}
			as={as}
			data-has-footer={hasFooter ? "" : undefined}
			data-testid="main"
			id={id}
			tabIndex={tabIndex}
		>
			{children}
		</MainContainer>
	);
};
export default Main;

// Styled component for the main layout
const MainContainer = styled.main<{
	$hasFooter: boolean;
	$hasLeftMargin: boolean;
	$hasRightMargin: boolean;
}>`
  max-width: 1920px;
  margin: 0 auto;
  min-height: calc(100dvh - var(--layout-header-height, 3.5rem));
  padding-bottom: ${({ $hasFooter }) =>
		$hasFooter ? "calc(var(--layout-footer-height, 3.5rem) + 0.5rem)" : "0"};
  background-color: var(--md-sys-color-surface);
  overflow-y: auto;
  overflow-x: auto;
  margin-left: ${({ $hasLeftMargin }) =>
		$hasLeftMargin ? "var(--left-margin, 1rem)" : "auto"};
  margin-right: ${({ $hasRightMargin }) =>
		$hasRightMargin ? "var(--right-margin, 1rem)" : "auto"};

  @media print {
    min-height: 0;
    padding-bottom: 0;
    overflow: visible;
  }
`;
