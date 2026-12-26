import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import FilePath from "../../lib/filesystem/FilePath.js";
import {
	getTestsSectionsService,
	getTestsService,
} from "../../utils/ServiceFactory.js";

// Every file these tests write is in this folder, never in the real data.
const dataDir = mkdtempSync(path.join(tmpdir(), "site8-lists-"));

beforeAll(() => {
	vi.spyOn(FilePath, "getDataDirAbsolute").mockReturnValue(
		dataDir.replaceAll("\\", "/"),
	);
	writeFileSync(
		path.join(dataDir, "tests.json"),
		JSON.stringify({
			groups: [
				{ id: 1, name: "Forms", sectionId: 1 },
				{ id: 2, name: "No such section", sectionId: 8 },
			],
			items: [
				{ groupId: 1, id: 1, name: "In a section" },
				{ groupId: 2, id: 2, name: "Section missing" },
				{ groupId: 9, id: 3, name: "Group missing" },
			],
			metadata: { title: "Tests" },
			sections: [{ id: 1, name: "Web" }],
		}),
	);
});

afterAll(() => {
	vi.restoreAllMocks();
	rmSync(dataDir, { force: true, recursive: true });
});

it("lists every test, with those lacking a section under Unknown at the end", async () => {
	const { sections = [] } = await getTestsService().getTestsSorted();

	expect(
		sections.map((section) => [
			section.name,
			section.groups?.flatMap((group) => group.items?.map(({ id }) => id)),
		]),
	).toStrictEqual([
		["Web", [1]],
		["Unknown", [2, 3]],
	]);
});

it("gives a section the same id in the test list and the sidebar", async () => {
	const { sections = [] } = await getTestsService().getTestsSorted();
	const sidebar = await getTestsSectionsService().getItems();

	expect(sections.map(({ id, name }) => [id, name])).toStrictEqual(
		sidebar.items?.map(({ id, name }) => [id, name]),
	);
});
