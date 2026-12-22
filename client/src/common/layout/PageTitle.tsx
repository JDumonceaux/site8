import type { HTMLAttributes, JSX, ReactNode } from "react";

import styled from "styled-components";

type PageTitleProperties = HTMLAttributes<HTMLDivElement> & {
	/**
  Optional trailing content (e.g. actions, breadcrumbs)
  */
	children?: ReactNode;
	/**
  Main title text; if absent, component renders nothing
  */
	title?: ReactNode;
};

/**
 * Renders a page header title with optional trailing content.
 * Returns null if no title is provided.
 */
const PageTitle = ({
	children,
	title,
	...rest
}: PageTitleProperties): JSX.Element | null => {
	if (!title) return null;

	return (
		<StyledWrapper {...rest}>
			<StyledTitle data-testid="page-title">{title}</StyledTitle>
			{children ? <StyledChildren>{children}</StyledChildren> : null}
		</StyledWrapper>
	);
};
export default PageTitle;

const StyledWrapper = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  padding: 0 0.75rem;
  margin-bottom: 1.125rem;
  border-bottom: 1px solid var(--md-sys-color-on-surface-variant);
  background-color: var(--md-sys-color-surface);
`;

const StyledTitle = styled.h1`
  flex: 1;
  font-size: var(--font-size-3xl);
  color: var(--md-sys-color-on-surface);
`;

const StyledChildren = styled.div`
  display: inline-flex;
  align-items: baseline;

  & > * + * {
    margin-inline-start: 0.75rem;
  }
`;
