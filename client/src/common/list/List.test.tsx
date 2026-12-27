import { cleanup, render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import List from "./List";

afterEach(cleanup);

describe("List", () => {
	it("renders a label row when a label is provided", () => {
		const { getByRole, getByText } = render(
			<List
				emptyMessage="No data"
				getItemKey={(item) => item.id}
				items={[{ id: 1, name: "Alpha" }]}
				label="People"
				onSelect={() => {}}
				renderItem={(item) => <span>{item.name}</span>}
				selectedItemKey={1}
			/>,
		);

		expect(getByText("People")).toBeInTheDocument();
		expect(getByRole("list", { name: "People" })).toBeInTheDocument();
		expect(
			getByText("People").getBoundingClientRect().bottom,
		).toBeLessThanOrEqual(
			getByRole("button", { name: "Alpha" }).getBoundingClientRect().top,
		);
	});

	it.each([false, true])(
		"supports keyboard selection and independent actions (sortable: %s)",
		async (isSortable) => {
			const user = userEvent.setup();
			const onSelect = vi.fn();
			const onFavorite = vi.fn();
			const itemRef = { current: new Map<number | string, HTMLLIElement>() };
			const item = { id: 1, name: "Alpha" };
			const view = render(
				<List
					emptyMessage="No data"
					endAdornment={() => (
						<button onClick={onFavorite} type="button">
							Favorite
						</button>
					)}
					getItemKey={(entry) => entry.id}
					isSortable={isSortable}
					itemRef={itemRef}
					items={[item]}
					onSelect={onSelect}
					renderItem={(entry) => <span>{entry.name}</span>}
					selectedItemKey={1}
				/>,
			);
			const selection = view.getByRole("button", { name: "Alpha" });
			expect(selection).toHaveAttribute("aria-pressed", "true");
			expect(selection.getBoundingClientRect().height).toBe(56);
			expect(itemRef.current.get(1)).toBe(view.getByRole("listitem"));
			await user.click(selection);
			onSelect.mockClear();
			await user.keyboard("{Enter} ");
			expect(onSelect).toHaveBeenCalledTimes(2);
			await user.click(view.getByRole("button", { name: "Favorite" }));
			expect(onFavorite).toHaveBeenCalledOnce();
			expect(onSelect).toHaveBeenCalledTimes(2);
			expect(
				view.queryByRole("button", { name: "Drag to reorder Alpha" }) !== null,
			).toBe(isSortable);
		},
	);

	it.each([
		[false, 56],
		[true, 48],
	])("gives rows their height (compact: %s)", (compact, height) => {
		const view = render(
			<List
				compact={compact}
				emptyMessage="No data"
				getItemKey={(item) => item}
				isSortable={true}
				items={["Alpha"]}
				onSelect={() => {}}
				renderItem={(item) => item}
				selectedItemKey={null}
			/>,
		);
		expect(view.getByRole("listitem").getBoundingClientRect().height).toBe(
			height,
		);
	});

	it("allows a sortable item to be reordered with the keyboard", async () => {
		const user = userEvent.setup();
		const onDragStart = vi.fn();
		const onDragEnd = vi.fn();
		const onDragOver = vi.fn();
		const onSelect = vi.fn();
		const view = render(
			<List
				emptyMessage="No data"
				getItemKey={(item) => item.id}
				isSortable={true}
				items={[
					{ id: 1, name: "Alpha" },
					{ id: 2, name: "Beta" },
				]}
				onSelect={onSelect}
				renderItem={(item) => <span>{item.name}</span>}
				selectedItemKey={null}
				sortableOptions={{ onDragEnd, onDragOver, onDragStart }}
			/>,
		);

		await user.tab();
		expect(
			view.getByRole("button", { name: "Drag to reorder Alpha" }),
		).toHaveFocus();
		await user.keyboard(" ");
		await waitFor(() => expect(onDragStart).toHaveBeenCalledOnce());
		await user.keyboard("{ArrowDown}");
		await waitFor(() =>
			expect(onDragOver.mock.calls.at(-1)?.[0].over?.id).toBe(2),
		);
		await user.keyboard(" ");
		await waitFor(() => expect(onDragEnd).toHaveBeenCalledOnce());
		expect(onDragEnd.mock.calls[0][0].over?.id).toBe(2);
		expect(onSelect).not.toHaveBeenCalled();
	});
});

it("announces dragging by item name and position", async () => {
	const user = userEvent.setup();
	const view = render(
		<List
			emptyMessage="No data"
			getItemKey={(item) => item.id}
			isSortable={true}
			items={[
				{ id: 8123, name: "Census" },
				{ id: 9001, name: "Obituary" },
			]}
			onSelect={vi.fn()}
			renderItem={(item) => <span>{item.name}</span>}
			selectedItemKey={null}
		/>,
	);
	const status = view.getByRole("status");
	const announced: string[] = [];
	const observer = new MutationObserver(() => {
		announced.push(status.textContent);
	});
	observer.observe(status, {
		characterData: true,
		childList: true,
		subtree: true,
	});
	await user.tab();
	await user.keyboard(" ");
	await waitFor(() =>
		expect(status).toHaveTextContent("Census is at position 1 of 2."),
	);
	await user.keyboard("{ArrowDown}");
	await waitFor(() =>
		expect(status).toHaveTextContent("Census is at position 2 of 2."),
	);
	await user.keyboard(" ");
	await waitFor(() =>
		expect(status).toHaveTextContent("Dropped Census at position 2 of 2."),
	);
	await user.keyboard(" ");
	await waitFor(() =>
		expect(status).toHaveTextContent("Census is at position 1 of 2."),
	);
	await user.keyboard("{Escape}");
	await waitFor(() =>
		expect(status).toHaveTextContent(
			"Reordering canceled. Census was put back.",
		),
	);
	observer.disconnect();
	expect(announced.join(" ")).not.toMatch(/8123|9001/u);
});
