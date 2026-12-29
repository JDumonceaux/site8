import type { TestSection } from "@site8/shared";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useTestFilters } from "./useTestFilters";

const SECTIONS: readonly TestSection[] = [
	{
		groups: [
			{
				id: 10,
				items: [
					{ id: 100, name: "map" },
					{ id: 101, name: "sort", tags: ["order"] },
				],
				name: "Arrays",
				tags: ["list"],
			},
			{
				id: 11,
				items: [{ id: 102, name: "trim", tags: ["text", " "] }],
				name: "Strings",
			},
		],
		id: 1,
		name: "JavaScript",
	},
	{
		groups: [
			{
				id: 20,
				items: [{ id: 200, name: "flex", tags: ["order"] }],
				name: "Layout",
			},
		],
		id: 2,
		name: "CSS",
	},
];

const getTestIds = (sections: readonly TestSection[]): number[] =>
	sections.flatMap((section) =>
		(section.groups ?? []).flatMap((group) =>
			(group.items ?? []).map((item) => item.id),
		),
	);

describe("useTestFilters", () => {
	it("lists each section and tag once, sorted, without blank tags", () => {
		const { result } = renderHook(() => useTestFilters(SECTIONS));

		expect(result.current.sectionNames).toStrictEqual(["CSS", "JavaScript"]);
		expect(result.current.allTags).toStrictEqual(["list", "order", "text"]);
	});

	it("shows everything until a filter is chosen", () => {
		const { result } = renderHook(() => useTestFilters(SECTIONS));

		expect(result.current.filteredSections).toStrictEqual(SECTIONS);
	});

	it("shows only the chosen section", () => {
		const { result } = renderHook(() => useTestFilters(SECTIONS));
		act(() => {
			result.current.setSectionFilter("CSS");
		});

		expect(getTestIds(result.current.filteredSections)).toStrictEqual([200]);
	});

	it("shows only the tests with the tag when their group does not have it", () => {
		const { result } = renderHook(() => useTestFilters(SECTIONS));
		act(() => {
			result.current.setTagFilter("order");
		});

		expect(getTestIds(result.current.filteredSections)).toStrictEqual([
			101, 200,
		]);
	});

	it("shows every test of a group that has the tag itself", () => {
		const { result } = renderHook(() => useTestFilters(SECTIONS));
		act(() => {
			result.current.setTagFilter("list");
		});

		expect(getTestIds(result.current.filteredSections)).toStrictEqual([
			100, 101,
		]);
	});

	it("applies the section and the tag together", () => {
		const { result } = renderHook(() => useTestFilters(SECTIONS));
		act(() => {
			result.current.setSectionFilter("JavaScript");
			result.current.setTagFilter("order");
		});

		expect(getTestIds(result.current.filteredSections)).toStrictEqual([101]);
	});
});
