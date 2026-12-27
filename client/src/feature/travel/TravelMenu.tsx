import Message from "@common/messages/Message";
import { SectionHeading } from "@common/typography/Typography";
import ItemRender, { ItemLink } from "@feature/generic/ItemRender";
import { MenuPanel, MenuPanelContent } from "@feature/generic/menuPanel";
import type { MenuItem } from "@site8/shared";
import type { JSX } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import TravelMenuSkeleton from "./TravelMenuSkeleton";
import type { TravelRouteParams } from "./travelRouteParams";
import useMenuExpansion from "./useMenuExpansion";
import useTravelMenu from "./useTravelMenu";

const TravelMenu = (): JSX.Element => {
	const navigate = useNavigate();
	const { city, country, item } = useParams<TravelRouteParams>();
	const { isError, isLoading, rootMenuItems: rootItems } = useTravelMenu();
	const { expandedItems, setExpandedItems } = useMenuExpansion({
		city,
		country,
		item,
		rootItems,
	});

	const handleToggle = (menuItem: MenuItem): void => {
		setExpandedItems((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(menuItem.id)) {
				newSet.delete(menuItem.id);
			} else {
				newSet.add(menuItem.id);
			}
			return newSet;
		});

		const url = menuItem.to ?? menuItem.url;
		if (url != null) void navigate(url);
	};

	const renderMenuItems = (
		items: readonly MenuItem[] = [],
		level = 0,
	): JSX.Element[] =>
		items.map((menuItem) => {
			const isExpanded = expandedItems.has(menuItem.id);
			const hasChildren = menuItem.items != null && menuItem.items.length > 0;

			return (
				<ItemRender
					hasChildren={hasChildren}
					isExpanded={isExpanded}
					item={menuItem}
					key={menuItem.id}
					level={level}
					onToggle={handleToggle}
				>
					{hasChildren && isExpanded
						? renderMenuItems(menuItem.items, level + 1)
						: null}
				</ItemRender>
			);
		});

	const renderContent = (): JSX.Element => {
		if (isLoading) {
			return <TravelMenuSkeleton />;
		}

		if (isError) {
			return <Message text="Unable to load the travel menu." tone="error" />;
		}

		return (
			<>
				<StyledTitle>Travel destinations</StyledTitle>
				<ItemLink $level={0} end={true} to="/travel">
					All sites
				</ItemLink>
				{renderMenuItems(rootItems)}
			</>
		);
	};

	return (
		<MenuPanel aria-label="Travel destinations">
			<MenuPanelContent>{renderContent()}</MenuPanelContent>
		</MenuPanel>
	);
};

TravelMenu.displayName = "TravelMenu";
export default TravelMenu;

const StyledTitle = styled(SectionHeading)`
  margin: 8px 16px;
`;
