import type { JSX, ReactNode } from "react";

import styled from "styled-components";

type PageHeaderProperties = {
	readonly children?: ReactNode;
	readonly title: ReactNode;
};

/**
 * Shared page-level header bar used across all content pages.
 * Renders the title as an h1 on the left and optional action controls on the right.
 */
const PageHeader = ({ children, title }: PageHeaderProperties): JSX.Element => (
	<Header>
		<h1>{title}</h1>
		{children == null ? null : <Actions>{children}</Actions>}
	</Header>
);
export default PageHeader;

const Header = styled.header`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1.5rem;
  min-width: 0;
  width: 100%;
  padding-top: 6px;
  padding-inline: 0.25rem;
  margin-bottom: 12px;

  h1 {
    min-width: 0;
    margin: 0;
    overflow-wrap: anywhere;
    font-family: var(--md-sys-typescale-font);
    font-size: var(--md-sys-typescale-headline-small-size);
    font-weight: var(--md-sys-typescale-headline-small-weight);
    line-height: var(--md-sys-typescale-headline-small-line-height);
    letter-spacing: var(--md-sys-typescale-headline-small-tracking);
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  min-width: 0;
  gap: 1rem;
`;
