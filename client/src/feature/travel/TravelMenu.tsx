import Message from "@common/messages/Message";
import { SectionHeading } from "@common/typography/Typography";
import ItemRender, { ItemLink } from "@feature/generic/ItemRender";
import { MenuPanel, MenuPanelContent } from "@feature/generic/menuPanel";
import type { MenuItem } from "@site8/shared";
import { type JSX, useCallback, useMemo, useTransition } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import TravelMenuSkeleton from "./TravelMenuSkeleton";
import type { TravelRouteParams } from "./travelRouteParams";
import useMenuExpansion from "./useMenuExpansion";
import useTravelMenu from "./useTravelMenu";

type TravelMenuProps = {
	readonly onPlaceSelect?: (placeId: number) => void;
	readonly ref?: React.Ref<HTMLElement>;
};

const TravelMenu = ({ onPlaceSelect, ref }: TravelMenuProps): JSX.Element => {
	const navigate = useNavigate();
	const { city, country, item } = useParams<TravelRouteParams>();
	const { isError, isLoading, rootMenuItems: rootItems } = useTravelMenu();
	const { expandedItems, setExpandedItems } = useMenuExpansion({
		city,
		country,
		item,
		rootItems,
	});
	const [, startNavigationTransition] = useTransition();

	const handleItemClick = useCallback(
		(menuItem: MenuItem): void => {
			// Navigate to the item's URL if it exists
			if (menuItem.to != null || menuItem.url != null) {
				const url = menuItem.to ?? menuItem.url ?? "";
				// Mark navigation as non-urgent to keep UI responsive
				startNavigationTransition(() => {
					void navigate(url);
				});
			}

			// If item has no children, it's a place (leaf node)
			// Call onPlaceSelect with the original place ID (stored in lineId)
			if (
				onPlaceSelect != null &&
				menuItem.lineId != null &&
				menuItem.lineId !== 0
			) {
				onPlaceSelect(menuItem.lineId);
			}
		},
		[navigate, onPlaceSelect],
	);

	const handleToggle = useCallback(
		(menuItem: MenuItem): void => {
			setExpandedItems((prev) => {
				const newSet = new Set(prev);
				if (newSet.has(menuItem.id)) {
					newSet.delete(menuItem.id);
				} else {
					newSet.add(menuItem.id);
				}
				return newSet;
			});
			handleItemClick(menuItem);
		},
		[handleItemClick, setExpandedItems],
	);

	// Render menu items recursively - memoized to prevent unnecessary re-renders
	const renderMenuItems = useMemo(() => {
		const render = (items?: Iterable<MenuItem>, level = 1): JSX.Element[] => {
			if (items == null) return [];

			return [...items].map((menuItem) => {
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
							? render(menuItem.items, level + 1)
							: null}
					</ItemRender>
				);
			});
		};

		return render(rootItems, 0);
	}, [expandedItems, handleToggle, rootItems]);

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
				{renderMenuItems}
			</>
		);
	};

	return (
		<MenuPanel aria-label="Travel destinations" ref={ref}>
			<MenuPanelContent>{renderContent()}</MenuPanelContent>
		</MenuPanel>
	);
};

TravelMenu.displayName = "TravelMenu";
export default TravelMenu;

const StyledTitle = styled(SectionHeading)`
  margin: 8px 16px;
`;
