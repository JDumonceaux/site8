import type { Test } from "@site8/shared";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import TestsList from "./TestsList";

const item: Test = { id: 5, name: "Contrast" };

describe("TestsList", () => {
	afterEach(cleanup);

	it("edits a test in its own group", async () => {
		const onEditItem = vi.fn<(test: Test, groupId: number) => void>();
		render(
			<TestsList
				itemGroupIdMap={new Map([[5, 9]])}
				items={[item]}
				onEditItem={onEditItem}
			/>,
		);

		await userEvent.click(
			screen.getByRole("button", { name: "Edit Contrast" }),
		);

		expect(onEditItem).toHaveBeenCalledExactlyOnceWith(item, 9);
	});

	it("blocks editing while the test's group is unknown", () => {
		render(
			<TestsList
				itemGroupIdMap={new Map()}
				items={[item]}
				onEditItem={vi.fn()}
			/>,
		);

		expect(
			screen.getByRole("button", { name: "Edit Contrast" }),
		).toBeDisabled();
		expect(screen.queryByText(/can’t be edited/u)).not.toBeInTheDocument();
	});

	it("explains why editing is blocked when the groups failed to load", () => {
		render(
			<TestsList
				hasGroupsError={true}
				itemGroupIdMap={new Map()}
				items={[item]}
				onEditItem={vi.fn()}
			/>,
		);

		expect(screen.getByText(/can’t be edited/u)).toBeVisible();
	});
});
