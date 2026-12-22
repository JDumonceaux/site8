import { FileIcon, GlobeIcon, HomeIcon, SearchIcon } from "@common/icons";
import NavigationRail, {
	type NavigationRailItem,
} from "@common/navigation/NavigationRail";
import type { JSX } from "react";
import styled from "styled-components";

// The most used pages. The app bar's navigation menu lists every page.
const MAIN_PAGES: readonly NavigationRailItem[] = [
	{ icon: <HomeIcon isAriaHidden={true} />, label: "Home", to: "/" },
	{
		icon: <GlobeIcon isAriaHidden={true} />,
		includesSubpages: true,
		label: "Travel",
		to: "/travel",
	},
	{ icon: <FileIcon isAriaHidden={true} />, label: "Images", to: "/images" },
	{ icon: <SearchIcon isAriaHidden={true} />, label: "Tests", to: "/tests" },
];

type MainNavigationRailProps = {
	readonly isDrawerOpen: boolean;
};

/**
Keeps the main pages in view beside the content from 840px. From 1200px, an
open navigation drawer takes its place.
*/
const MainNavigationRail = ({
	isDrawerOpen,
}: MainNavigationRailProps): JSX.Element => (
	<StickyRail
		$isDrawerOpen={isDrawerOpen}
		items={MAIN_PAGES}
		label="Main pages"
	/>
);

export default MainNavigationRail;

const StickyRail = styled(NavigationRail)<{ readonly $isDrawerOpen: boolean }>`
  display: none;
  position: sticky;
  top: var(--layout-header-height, 64px);
  align-self: start;
  height: calc(100dvh - var(--layout-header-height, 64px));
  min-height: 0;
  /* Pages can have a fixed footer across the whole window. */
  padding-bottom: 64px;

  @media screen and (min-width: 840px) {
    display: block;
  }

  @media screen and (min-width: 1200px) {
    display: ${({ $isDrawerOpen }) => ($isDrawerOpen ? "none" : "block")};
  }

  /* Icons are drawn with different weights elsewhere. */
  svg {
    stroke-width: 1.5;
  }
`;
