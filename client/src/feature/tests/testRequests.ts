import type { Test, TestInput } from "@site8/shared";

type TestUpdateBody = {
	readonly groupId: number;
	readonly item: TestInput;
};

/**
 * Builds the body for PUT /api/tests/:id. Empty or missing fields are sent
 * as null so the server clears them; JSON would drop an undefined value and
 * the server would keep the old one.
 */
export const toTestUpdateBody = (
	groupId: number,
	item: Test,
): TestUpdateBody => {
	return {
		groupId,
		item: {
			code: item.code?.length ? item.code : null,
			comments: item.comments?.length ? item.comments : null,
			name: item.name,
			tags: item.tags?.length ? item.tags : null,
		},
	};
};
