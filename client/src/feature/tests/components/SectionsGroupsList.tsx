import { SectionHeading } from "@common/typography/Typography";
import { MenuPanel, MenuPanelContent } from "@feature/generic/menuPanel";
import { getScrollBehavior } from "@lib/utils/scrollBehavior";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import type { TestsSection, TestsSectionGroup } from "@site8/shared";
import { type JSX, useCallback, useState } from "react";
import styled from "styled-components";
import * as v from "valibot";

// What TestItem puts on the drag. Anything can be dropped here, so check it.
const DragDataSchema = v.pipe(
	v.string(),
	v.parseJson(),
	v.object({ currentGroupId: v.number(), itemId: v.number() }),
);

type SectionsGroupsListProps = {
	readonly onMoveItem?: (
		itemId: number,
		newGroupId: number,
		currentGroupId: number,
	) => void;
	readonly sections: readonly TestsSection[];
};

const scrollToGroup = (groupId: number, sectionId: number): void => {
	// An empty group is not listed on the page, but its section is.
	const target =
		document.querySelector(`#tests-group-${groupId}`) ??
		document.querySelector(`#tests-section-${sectionId}`);

	target?.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
};

const SectionsGroupsList = ({
	onMoveItem,
	sections,
}: SectionsGroupsListProps): JSX.Element => {
	const [dragOverGroupId, setDragOverGroupId] = useState<null | number>(null);

	const handleDragOver = useCallback(
		(event: React.DragEvent<HTMLLIElement>): void => {
			event.preventDefault();
			const { dataTransfer } = event;
			dataTransfer.dropEffect = "move";
		},
		[],
	);

	const handleDragLeave = useCallback(
		(event: React.DragEvent<HTMLLIElement>): void => {
			// Also fires when the pointer moves onto the group's own text.
			const { currentTarget, relatedTarget } = event;
			if (
				relatedTarget instanceof Node &&
				currentTarget.contains(relatedTarget)
			) {
				return;
			}
			setDragOverGroupId(null);
		},
		[],
	);

	if (sections.length === 0) {
		return (
			<MenuPanel aria-label="Sections and groups">
				<MenuPanelContent>
					<EmptyMessage>No sections yet.</EmptyMessage>
				</MenuPanelContent>
			</MenuPanel>
		);
	}

	return (
		<MenuPanel aria-labelledby="tests-sections-title">
			<MenuPanelContent>
				<Title id="tests-sections-title">Sections and groups</Title>
				<List>
					{sections.map((section) => (
						<SectionItem key={section.id}>
							<SectionName>{section.name}</SectionName>
							{section.groups.length > 0 ? (
								<GroupList>
									{section.groups.map((group: TestsSectionGroup) => {
										const handleDragEnter = (
											event: React.DragEvent<HTMLLIElement>,
										): void => {
											event.preventDefault();
											setDragOverGroupId(group.id);
										};

										const handleDrop = (
											event: React.DragEvent<HTMLLIElement>,
										): void => {
											event.preventDefault();
											setDragOverGroupId(null);

											const data = v.safeParse(
												DragDataSchema,
												event.dataTransfer.getData("application/json"),
											);
											if (!data.success) return;
											const { currentGroupId, itemId } = data.output;
											if (currentGroupId !== group.id) {
												onMoveItem?.(itemId, group.id, currentGroupId);
											}
										};

										return (
											<GroupItem
												$isDropTarget={dragOverGroupId === group.id}
												key={group.id}
												onDragEnter={handleDragEnter}
												onDragLeave={handleDragLeave}
												onDragOver={handleDragOver}
												onDrop={handleDrop}
											>
												<GroupButton
													onClick={() => {
														scrollToGroup(group.id, section.id);
													}}
													type="button"
												>
													<GroupName>{group.name}</GroupName>
													<ItemCount>
														{group.itemCount}
														<VisuallyHidden.Root>
															{group.itemCount === 1 ? " item" : " items"}
														</VisuallyHidden.Root>
													</ItemCount>
												</GroupButton>
											</GroupItem>
										);
									})}
								</GroupList>
							) : (
								<EmptyMessage>No groups yet.</EmptyMessage>
							)}
						</SectionItem>
					))}
				</List>
			</MenuPanelContent>
		</MenuPanel>
	);
};

export default SectionsGroupsList;

const Title = styled(SectionHeading)`
  margin: 8px 16px;
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const SectionItem = styled.li`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const SectionName = styled.div`
  padding: 0 16px 4px;
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-title-small-size);
  font-weight: var(--md-sys-typescale-title-small-weight);
  line-height: var(--md-sys-typescale-title-small-line-height);
`;

const GroupList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const GroupItem = styled.li<{ $isDropTarget?: boolean }>`
  border: 1px dashed
    ${({ $isDropTarget }) =>
			$isDropTarget ? "var(--md-sys-color-primary)" : "transparent"};
  border-radius: var(--md-sys-shape-corner-full);
  background: ${({ $isDropTarget }) =>
		$isDropTarget ? "var(--md-sys-color-secondary-container)" : "transparent"};
  color: ${({ $isDropTarget }) =>
		$isDropTarget
			? "var(--md-sys-color-on-secondary-container)"
			: "var(--md-sys-color-on-surface-variant)"};

  @media (forced-colors: active) {
    border-color: ${({ $isDropTarget }) =>
			$isDropTarget ? "Highlight" : "transparent"};
  }
`;

const GroupButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  min-height: 40px;
  padding: 0 16px 0 28px;
  border: none;
  border-radius: inherit;
  background: none;
  color: inherit;
  font-family: inherit;
  font-size: var(--md-sys-typescale-label-large-size);
  font-weight: var(--md-sys-typescale-label-large-weight);
  text-align: start;
  cursor: pointer;

  &:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }

  &:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: -3px;
  }
`;

const GroupName = styled.span`
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const ItemCount = styled.span`
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-label-small-size);
`;

const EmptyMessage = styled.div`
  padding: 4px 16px;
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-small-size);
`;
