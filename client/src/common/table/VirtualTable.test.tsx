import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import VirtualTable from "./VirtualTable";

afterEach(cleanup);

type Row = { readonly id: number; readonly name: string };

const ROWS: readonly Row[] = Array.from({ length: 1000 }, (_, index) => ({
	id: index + 1,
	name: `Place ${index + 1}`,
}));

const renderTable = ({
	listKey = "name",
	rows = ROWS,
	selectedIds = new Set<number>(),
}: {
	readonly listKey?: string;
	readonly rows?: readonly Row[];
	readonly selectedIds?: ReadonlySet<number>;
} = {}): React.JSX.Element => (
	<VirtualTable
		columns={[
			{ id: "id", width: 80 },
			{ id: "name", width: null },
		]}
		estimatedRowHeight={40}
		getRowId={(row) => row.id}
		header={
			<>
				<th>ID</th>
				<th>Name</th>
			</>
		}
		label="Places"
		listKey={listKey}
		maxHeight="400px"
		minWidth={300}
		renderCells={(row) => (
			<>
				<td style={{ height: 40 }}>{row.id}</td>
				<td>{row.name}</td>
			</>
		)}
		rows={rows}
		selectedIds={selectedIds}
	/>
);

const getScroller = (): HTMLElement =>
	screen.getByRole("region", { name: "Places scroll area" });

const scrollDown = async (): Promise<void> => {
	getScroller().scrollTop = 20_000;
	await waitFor(() => {
		expect(screen.queryByText("Place 1")).not.toBeInTheDocument();
	});
};

describe("VirtualTable", () => {
	it("draws only the rows near the visible area but reports them all", () => {
		render(renderTable());
		expect(screen.getByText("Place 1")).toBeVisible();
		expect(screen.queryByText("Place 100")).not.toBeInTheDocument();
		expect(screen.getAllByRole("row").length).toBeLessThan(40);
		expect(screen.getByRole("table", { name: "Places" })).toHaveAttribute(
			"aria-rowcount",
			"1001",
		);
		expect(getScroller().scrollHeight).toBeGreaterThan(30_000);
	});

	it("draws later rows, with their position, as the list scrolls", async () => {
		render(renderTable());
		await scrollDown();
		const [first] = screen.getAllByText(/^Place \d+$/u);
		const position = Number(first.textContent.replace("Place ", ""));
		expect(position).toBeGreaterThan(300);
		// The header is row 1.
		expect(first.closest("tr")).toHaveAttribute(
			"aria-rowindex",
			String(position + 1),
		);
	});

	it("keeps the header in view and the scroll area reachable by keyboard", async () => {
		render(renderTable());
		await scrollDown();
		const header = screen.getByRole("columnheader", { name: "Name" });
		expect(header.getBoundingClientRect().top).toBeCloseTo(
			getScroller().getBoundingClientRect().top,
			0,
		);
		getScroller().focus();
		expect(getScroller()).toHaveFocus();
	});

	it("marks the selected rows", () => {
		render(renderTable({ selectedIds: new Set([2]) }));
		const selected = screen
			.getAllByRole("row")
			.filter((row) => row.getAttribute("aria-selected") === "true");
		expect(selected).toHaveLength(1);
		expect(selected[0]).toHaveTextContent("Place 2");
	});

	it("returns to the top for a new sort or filter but not for edited rows", async () => {
		const view = render(renderTable());
		await scrollDown();
		const { scrollTop } = getScroller();
		view.rerender(
			renderTable({ rows: ROWS.map((row) => ({ ...row, name: row.name })) }),
		);
		expect(getScroller().scrollTop).toBe(scrollTop);
		view.rerender(renderTable({ listKey: "country" }));
		expect(getScroller().scrollTop).toBe(0);
		expect(await screen.findByText("Place 1")).toBeVisible();
	});

	it("shows only the header when there are no rows", () => {
		render(renderTable({ rows: [] }));
		expect(screen.getAllByRole("row")).toHaveLength(1);
		expect(screen.getByRole("table")).toHaveAttribute("aria-rowcount", "1");
	});
});
