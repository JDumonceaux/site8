import type {
	Test,
	TestFileGroup,
	TestFileItem,
	TestFileSection,
	TestGroup,
	TestSection,
} from "@site8/shared";

export const buildPopulatedGroups = (
	fileItems: readonly TestFileItem[],
	groupsWithUnknown: readonly TestFileGroup[],
	items: readonly Test[],
	itemGroupIds: Map<number, number>,
): TestGroup[] => {
	const itemsMap = new Map(items.map((item) => [item.id, item]));
	const fileItemsByGroup = Map.groupBy(fileItems, (fileItem) =>
		itemGroupIds.get(fileItem.id),
	);

	const populatedGroups: TestGroup[] = [];

	for (const group of groupsWithUnknown) {
		const groupItems = (fileItemsByGroup.get(group.id) ?? []).flatMap(
			(fileItem) => itemsMap.get(fileItem.id) ?? [],
		);

		if (groupItems.length === 0) {
			continue;
		}

		populatedGroups.push({
			comments: group.comments,
			id: group.id,
			items: groupItems,
			name: group.name,
			tags: group.tags ? [...group.tags] : undefined,
		});
	}

	return populatedGroups;
};

export const buildSections = (
	sectionsWithUnknown: readonly TestFileSection[],
	groupsWithUnknown: readonly TestFileGroup[],
	populatedGroups: readonly TestGroup[],
): TestSection[] => {
	const groupSectionMap = new Map(
		groupsWithUnknown.map((group) => [group.id, group.sectionId]),
	);
	const groupsBySection = Map.groupBy(populatedGroups, (group) =>
		groupSectionMap.get(group.id),
	);

	const sections: TestSection[] = [];

	for (const section of sectionsWithUnknown) {
		const groupsForSection = groupsBySection.get(section.id);

		if (!groupsForSection) {
			continue;
		}

		sections.push({
			description: section.description,
			groups: groupsForSection,
			id: section.id,
			name: section.name,
		});
	}

	return sections;
};
