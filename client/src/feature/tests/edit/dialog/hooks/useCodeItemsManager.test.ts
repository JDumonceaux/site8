import type { TestCode } from "@site8/shared";
import { act, renderHook } from "@testing-library/react";

import { useCodeItemsManager } from "./useCodeItemsManager";

const codeItems: TestCode[] = [
	{ content: "a", id: 1, type: "js" },
	{ content: "b", id: 2, type: "js" },
	{ content: "c", id: 3, type: "js" },
];

const getIds = (items: readonly TestCode[]): number[] =>
	items.map((item) => item.id);

describe("useCodeItemsManager moves", () => {
	test("moves an item up one place", () => {
		expect.assertions(1);

		const { result } = renderHook(() => useCodeItemsManager(codeItems));
		act(() => {
			result.current.handleMoveCodeUp(2);
		});

		expect(getIds(result.current.codeItems)).toStrictEqual([1, 3, 2]);
	});

	test("moves an item down one place", () => {
		expect.assertions(1);

		const { result } = renderHook(() => useCodeItemsManager(codeItems));
		act(() => {
			result.current.handleMoveCodeDown(0);
		});

		expect(getIds(result.current.codeItems)).toStrictEqual([2, 1, 3]);
	});

	test("leaves the list alone at either end or out of range", () => {
		expect.assertions(1);

		const { result } = renderHook(() => useCodeItemsManager(codeItems));
		const before = result.current.codeItems;
		act(() => {
			result.current.handleMoveCodeUp(0);
			result.current.handleMoveCodeUp(5);
			result.current.handleMoveCodeDown(2);
			result.current.handleMoveCodeDown(-1);
		});

		expect(result.current.codeItems).toBe(before);
	});
});

describe("useCodeItemsManager with stored code that has no id", () => {
	const stored = [{ content: "a", type: "js" }] as TestCode[];

	test.each(["opened", "reset"])(
		"adds a block that can be edited on its own when %s",
		(how) => {
			expect.assertions(2);

			const { result } = renderHook(() =>
				useCodeItemsManager(how === "opened" ? stored : []),
			);
			act(() => {
				if (how === "reset") result.current.resetCodeItems(stored);
				result.current.handleAddCode();
			});
			act(() => {
				result.current.handleUpdateCode(2, "content", "b");
			});

			expect(getIds(result.current.codeItems)).toStrictEqual([1, 2]);
			expect(
				result.current.codeItems.map(({ content }) => content),
			).toStrictEqual(["a", "b"]);
		},
	);
});
