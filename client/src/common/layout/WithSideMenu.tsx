import type { JSX, ReactNode } from "react";

import styled from "styled-components";

import StickyMenuWrapper from "./StickyMenuWrapper";

type WithSideMenuProps = {
	readonly children: ReactNode;
	/**
	Hides the menu column without remounting the content. Defaults to true.
	*/
	readonly isMenuVisible?: boolean;
	/**
	The menu, usually a named nav element.
	*/
	readonly menu: ReactNode;
};

/**
Puts a page's subject menu in a column beside its content from 840px, where it
stays in view while the page scrolls. On narrower windows the menu sits above
the content.
*/
const WithSideMenu = ({
	children,
	isMenuVisible = true,
	menu,
}: WithSideMenuProps): JSX.Element => (
	<Container>
		<MenuColumn data-testid="side-menu" hidden={!isMenuVisible}>
			<StickyMenuWrapper variant="plain">{menu}</StickyMenuWrapper>
		</MenuColumn>
		<ContentColumn>{children}</ContentColumn>
	</Container>
);

export default WithSideMenu;

const Container = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
	width: 100%;

	@media screen and (min-width: 840px) {
		flex-direction: row;
		align-items: flex-start;
	}
`;

const MenuColumn = styled.div`
	min-width: 0;

	&[hidden] {
		display: none;
	}

	@media screen and (min-width: 840px) {
		flex: 0 0 256px;
		align-self: stretch;
	}

	@media screen and (max-width: 839.98px) {
		> * {
			position: static;
		}
	}
`;

const ContentColumn = styled.div`
	flex: 1 1 auto;
	min-width: 0;
`;
