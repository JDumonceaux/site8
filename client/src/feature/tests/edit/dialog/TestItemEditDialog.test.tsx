import type { Test } from "@site8/shared";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryWrapper } from "../../../../test/QueryWrapper";
import TestItemEditDialog from "./TestItemEditDialog";

type DialogProps = ComponentProps<typeof TestItemEditDialog>;

const ITEM: Test = {
	code: [
		{ content: "first", id: 1, type: "JavaScript" },
		{ content: "second", id: 2, type: "CSS" },
	],
	comments: "Try both",
	id: 5,
	name: "Sorting",
	tags: ["array", "sort"],
};

beforeEach(() => {
	vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
		Response.json({
			groups: [
				{ id: 2, name: "Arrays", sectionName: "JavaScript" },
				{ id: 3, name: "Grid", sectionName: "CSS" },
			],
		}),
	);
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const renderDialog = (overrides: Partial<DialogProps> = {}) => {
	const onClose = vi.fn<DialogProps["onClose"]>();
	const onSave = vi.fn<DialogProps["onSave"]>();
	const props: DialogProps = {
		groupId: 2,
		isOpen: true,
		item: ITEM,
		onClose,
		onDelete: vi.fn<(itemId: number) => void>(),
		onSave,
		...overrides,
	};
	const { rerender } = render(<TestItemEditDialog {...props} />, {
		wrapper: QueryWrapper,
	});
	return {
		onClose,
		onSave,
		update: (changes: Partial<DialogProps>) => {
			rerender(<TestItemEditDialog {...props} {...changes} />);
		},
	};
};

const getField = (name: RegExp): HTMLElement =>
	screen.getByRole("textbox", { name });
const getButton = (name: string): HTMLElement =>
	screen.getByRole("button", { name });

describe("TestItemEditDialog", () => {
	it("saves the edited fields and keeps the rest of the test", async () => {
		const { onSave } = renderDialog();
		await userEvent.clear(getField(/^Name/u));
		await userEvent.type(getField(/^Name/u), "Sorting arrays");
		await userEvent.clear(getField(/^Tags/u));
		await userEvent.type(getField(/^Tags/u), "array, stable");
		await userEvent.click(getButton("Save"));

		expect(onSave).toHaveBeenCalledExactlyOnceWith(
			{ ...ITEM, name: "Sorting arrays", tags: ["array", "stable"] },
			2,
		);
	});

	it("saves the test under the group chosen in the list", async () => {
		const { onSave } = renderDialog();
		await screen.findByRole("option", { name: /Grid/u });
		await userEvent.selectOptions(
			screen.getByRole("combobox", { name: /^Group/u }),
			"3",
		);
		await userEvent.click(getButton("Save"));

		expect(onSave).toHaveBeenCalledExactlyOnceWith(ITEM, 3);
	});

	it("says a name is needed, and does not save without one", async () => {
		renderDialog();
		await userEvent.clear(getField(/^Name/u));
		await userEvent.tab();

		await expect(screen.findByText("Name is required")).resolves.toBeVisible();
		expect(getButton("Save")).toBeDisabled();
	});

	it("saves code blocks in their new order, without the deleted ones", async () => {
		const { onSave } = renderDialog();
		await userEvent.click(getButton("Add code item"));
		await userEvent.type(
			screen.getAllByRole("textbox", { name: "Content" })[2],
			"third",
		);
		await userEvent.click(getButton("Move code block 3 up"));
		await userEvent.click(getButton("Delete code block 1"));
		await userEvent.click(getButton("Save"));

		const [saved] = onSave.mock.calls[0] ?? [];
		expect(saved.code?.map(({ content }) => content)).toStrictEqual([
			"third",
			"second",
		]);
	});

	it("cannot move the first block up or the last block down", () => {
		renderDialog();

		expect(getButton("Move code block 1 up")).toBeDisabled();
		expect(getButton("Move code block 1 down")).toBeEnabled();
		expect(getButton("Move code block 2 down")).toBeDisabled();
	});

	it("forgets abandoned changes when it is opened again", async () => {
		const { onClose, update } = renderDialog();
		await userEvent.type(getField(/^Name/u), " abandoned");
		await userEvent.click(getButton("Cancel"));
		update({ isOpen: false });
		update({ isOpen: true });

		expect(onClose).toHaveBeenCalledOnce();
		expect(getField(/^Name/u)).toHaveValue("Sorting");
	});

	it("keeps what was typed and says why when a save fails", async () => {
		const { update } = renderDialog();
		await userEvent.type(getField(/^Name/u), " arrays");
		update({ saveError: "Failed to update item: Offline" });

		expect(screen.getByRole("alert")).toHaveTextContent(
			"Failed to update item: Offline",
		);
		expect(getField(/^Name/u)).toHaveValue("Sorting arrays");
	});

	it("blocks a second save, copy or delete while one is running", () => {
		renderDialog({ isSaving: true });

		for (const name of ["Save", "Copy", "Delete"]) {
			expect(getButton(name)).toBeDisabled();
		}
	});

	it("offers neither delete nor copy for a new test", () => {
		renderDialog({ item: null });
		const dialog = within(
			screen.getByRole("dialog", { name: "Add Test Item" }),
		);

		expect(dialog.queryByRole("button", { name: "Delete" })).toBeNull();
		expect(dialog.queryByRole("button", { name: "Copy" })).toBeNull();
		expect(getButton("Save")).toBeDisabled();
	});
});
