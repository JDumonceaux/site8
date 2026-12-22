import type { JSX } from "react";

import styled from "styled-components";

/**
 * Content wrapper that spans full width.
 */
type ContentProperties = {
	/**
  Optional content to render
  */
	children?: React.ReactNode;
	readonly topPadding?: string;
};

const Content = ({
	children,
	topPadding = "8px",
}: ContentProperties): JSX.Element | null => (
	<Container $topPadding={topPadding} data-testid="content">
		{children}
	</Container>
);
export default Content;

// Styled component for content area
const Container = styled.div<{ readonly $topPadding: string }>`
  width: 100%;
  padding: ${({ $topPadding }) => $topPadding} 8px 8px;
`;
