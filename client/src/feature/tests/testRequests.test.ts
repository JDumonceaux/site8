import type { Test } from "@site8/shared";
import { describe, expect, it } from "vitest";
import { toTestUpdateBody } from "./testRequests";

describe("toTestUpdateBody", () => {
	it("sends the code items, so code edits are saved", () => {
		const item: Test = {
			code: [{ content: "npm test", id: 1, type: "npm" }],
			comments: "Runs the suite",
			id: 9,
			name: "Run tests",
			tags: ["ci"],
		};

		expect(toTestUpdateBody(3, item)).toEqual({
			groupId: 3,
			item: {
				code: [{ content: "npm test", id: 1, type: "npm" }],
				comments: "Runs the suite",
				name: "Run tests",
				tags: ["ci"],
			},
		});
	});

	it("sends null for cleared or empty fields, so the server can clear them", () => {
		const item: Test = {
			code: [],
			comments: undefined,
			id: 9,
			name: "Run tests",
			tags: [],
		};

		expect(toTestUpdateBody(3, item).item).toEqual({
			code: null,
			comments: null,
			name: "Run tests",
			tags: null,
		});
	});
});
