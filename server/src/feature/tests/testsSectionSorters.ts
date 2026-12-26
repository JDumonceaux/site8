import type { TestSection } from "@site8/shared";

import { UNKNOWN_SECTION } from "./testsUnknownResolution.js";

export const sortSectionsAndGroups = (sections: TestSection[]): void => {
	// The Unknown section goes last, as in the sidebar.
	sections.sort(
		(a, b) =>
			Number(a.id === UNKNOWN_SECTION.id) -
				Number(b.id === UNKNOWN_SECTION.id) ||
			(a.name ?? "").localeCompare(b.name ?? ""),
	);

	for (const section of sections) {
		if (!section.groups) {
			continue;
		}

		section.groups.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));

		for (const group of section.groups) {
			if (!group.items) {
				continue;
			}

			group.items.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
		}
	}
};
