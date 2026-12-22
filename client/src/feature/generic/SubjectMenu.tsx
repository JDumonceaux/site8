import DataState from "@common/data-state/DataState";
import useMenu from "@feature/menu/useMenu";
import { getURLPath } from "@lib/utils/helpers";
import type { MenuItem } from "@site8/shared";
import type { JSX, Ref } from "react";
import { useEffect, useState, useTransition } from "react";
import { useLocation } from "react-router-dom";
import ItemRender from "./ItemRender";
import { MenuPanel, MenuPanelContent } from "./MenuPanel";

type SubjectMenuProps = {
	readonly ref?: Ref<HTMLElement>;
};

const SubjectMenu = ({ ref }: SubjectMenuProps): JSX.Element => {
	const { findMenuItem, getRootMenuItems, isError, isLoading } = useMenu();
	const { pathname } = useLocation();
	const [expandedItems, setExpandedItems] = useState(new Set());
	const [, startExpansionTransition] = useTransition();

	const [pn1] = getURLPath(pathname) ?? [];

	const currentItem = pn1 ? findMenuItem(pn1) : undefined;
	const rootItems = getRootMenuItems();

	// Auto-expand the current item if it exists
	useEffect(() => {
		if (currentItem?.items && currentItem.items.length > 0) {
			// Mark expansion as non-urgent to keep UI responsive
			startExpansionTransition(() => {
				setExpandedItems((prev) => {
					const newSet = new Set(prev);
					newSet.add(currentItem.id);
					return newSet;
				});
			});
		}
	}, [currentItem]);

	const toggleExpanded = (itemId: number): void => {
		setExpandedItems((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(itemId)) {
				newSet.delete(itemId);
			} else {
				newSet.add(itemId);
			}
			return newSet;
		});
	};

	// Render menu items recursively
	const renderMenuItems = (
		items?: Iterable<MenuItem>,
		level = 1,
	): JSX.Element[] => {
		if (!items) return [];

		return [...items].map((item) => {
			const isExpanded = expandedItems.has(item.id);
			const hasChildren = item.items && item.items.length > 0;

			return (
				<ItemRender
					hasChildren={hasChildren}
					isExpanded={isExpanded}
					item={item}
					key={item.id}
					level={level}
					onToggle={() => {
						toggleExpanded(item.id);
					}}
				>
					{hasChildren && isExpanded
						? renderMenuItems(item.items, level + 1)
						: null}
				</ItemRender>
			);
		});
	};

	return (
		<MenuPanel aria-label="Topics" ref={ref}>
			<MenuPanelContent>
				<DataState
					errorMessage="Unable to load the menu."
					isError={isError}
					isLoading={isLoading}
					loadingLines={6}
				>
					{currentItem ? (
						<ItemRender
							hasChildren={
								currentItem.items === undefined
									? undefined
									: currentItem.items.length > 0
							}
							isExpanded={expandedItems.has(currentItem.id)}
							item={currentItem}
							level={0}
							onToggle={() => {
								toggleExpanded(currentItem.id);
							}}
						>
							{currentItem.items && expandedItems.has(currentItem.id)
								? renderMenuItems(currentItem.items, 1)
								: null}
						</ItemRender>
					) : (
						renderMenuItems(rootItems, 0)
					)}
				</DataState>
			</MenuPanelContent>
		</MenuPanel>
	);
};

SubjectMenu.displayName = "SubjectMenu";
export default SubjectMenu;
