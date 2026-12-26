import type {
	Test,
	TestFile,
	TestFileGroup,
	TestFileItem,
	TestFileSection,
} from "@site8/shared";

/**
 * Holds the groups whose section does not exist. Both the test list and the
 * sidebar use this id, because the sidebar scrolls to a section by its id.
 */
export const UNKNOWN_SECTION = {
	description: "Groups without a valid section",
	id: -1,
	name: "Unknown",
} as const;

export const mapTests = (fileItems: readonly TestFileItem[]): Test[] => {
	return fileItems.map((item) => ({
		code: item.code,
		comments: item.comments,
		id: item.id,
		name: item.name,
		tags: item.tags ? [...item.tags] : undefined,
	}));
};

export const ensureUnknownGroupAndSection = (
	testFile: TestFile,
): {
	groupsWithUnknown: TestFileGroup[];
	sectionsWithUnknown: TestFileSection[];
	unknownGroupId: number;
} => {
	const sectionIds = new Set(testFile.sections.map((section) => section.id));
	const sectionsWithUnknown = [...testFile.sections, UNKNOWN_SECTION];
	const groupsWithUnknown = testFile.groups.map((group) =>
		sectionIds.has(group.sectionId)
			? group
			: { ...group, sectionId: UNKNOWN_SECTION.id },
	);

	const unknownGroup = groupsWithUnknown.find(
		(group) => (group.name ?? "").toLowerCase() === "unknown",
	);

	const unknownGroupId = unknownGroup
		? unknownGroup.id
		: Math.max(0, ...groupsWithUnknown.map((group) => group.id)) + 1;

	if (!unknownGroup) {
		groupsWithUnknown.push({
			id: unknownGroupId,
			name: "Unknown",
			sectionId: UNKNOWN_SECTION.id,
		});
	}

	return {
		groupsWithUnknown,
		sectionsWithUnknown,
		unknownGroupId,
	};
};

export const mapItemGroupIds = (
	fileItems: readonly TestFileItem[],
	groupsWithUnknown: readonly TestFileGroup[],
	unknownGroupId: number,
): Map<number, number> => {
	const groupIds = new Set<number>(groupsWithUnknown.map((group) => group.id));
	const itemGroupIds = new Map<number, number>();

	for (const fileItem of fileItems) {
		const groupId = groupIds.has(fileItem.groupId)
			? fileItem.groupId
			: unknownGroupId;
		itemGroupIds.set(fileItem.id, groupId);
	}

	return itemGroupIds;
};
