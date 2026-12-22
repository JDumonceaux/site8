import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Table from "./table";

afterEach(cleanup);

const renderTable = (
	props: Partial<ComponentProps<typeof Table>> = {},
): void => {
	render(
		<Table {...props}>
			<thead>
				<tr>
					<Table.TH>Name</Table.TH>
				</tr>
			</thead>
			<tbody>
				<tr>
					<Table.TD>Jane Doe</Table.TD>
				</tr>
			</tbody>
		</Table>,
	);
};

const renderHeader = (
	props: Partial<ComponentProps<typeof Table.SortableHeader>> = {},
): HTMLElement => {
	render(
		<table>
			<thead>
				<tr>
					<Table.SortableHeader onClick={vi.fn()} {...props}>
						Name
					</Table.SortableHeader>
				</tr>
			</thead>
		</table>,
	);
	return screen.getByRole("columnheader", { name: "Name" });
};

const renderRow = (onClick: () => void, tabIndex?: number): HTMLElement => {
	render(
		<table>
			<tbody>
				<Table.SelectableRow
					aria-selected={true}
					onClick={onClick}
					tabIndex={tabIndex}
				>
					<td>Jane Doe</td>
				</Table.SelectableRow>
			</tbody>
		</table>,
	);
	return screen.getByRole("row");
};

describe("Table", () => {
	it("passes table and scroller properties to their own elements", () => {
		const scrollerRef = createRef<HTMLDivElement>();
		renderTable({
			"aria-label": "People",
			scrollerProps: { ref: scrollerRef },
		});
		const table = screen.getByRole("table", { name: "People" });
		expect(scrollerRef.current).toBe(table.parentElement);
	});

	it.each([
		{ compact: false, height: "56px", padding: "12px 10px" },
		{ compact: true, height: "40px", padding: "8px 10px" },
	])("sizes cells when compact is $compact", ({ compact, height, padding }) => {
		renderTable({ compact });
		const header = getComputedStyle(screen.getByRole("columnheader"));
		expect(header.height).toBe(height);
		expect(header.padding).toBe(padding);
		expect(getComputedStyle(screen.getByRole("cell")).padding).toBe(padding);
	});

	it.each([
		{ expected: "solid", showRowDividers: undefined },
		{ expected: "none", showRowDividers: false },
	])(
		"draws $expected row dividers when showRowDividers is $showRowDividers",
		({ expected, showRowDividers }) => {
			renderTable({ showRowDividers });
			// The theme is not loaded here, and an unset color would drop the border.
			screen
				.getByRole("table")
				.style.setProperty("--md-sys-color-outline-variant", "gray");
			const row = screen.getByRole("cell").closest("tr");
			expect(row).toHaveStyle({ borderBottomStyle: expected });
		},
	);
});

describe("Table cells", () => {
	it("applies alignment, width and truncation to header and body cells", () => {
		const style = {
			$align: "right",
			$maxWidth: "120px",
			$truncate: true,
			$width: "80px",
		} as const;
		render(
			<table>
				<tbody>
					<tr>
						<Table.TH {...style}>Year</Table.TH>
						<Table.TD {...style}>1900</Table.TD>
					</tr>
				</tbody>
			</table>,
		);
		for (const text of ["Year", "1900"]) {
			expect(screen.getByText(text)).toHaveStyle({
				maxWidth: "120px",
				overflow: "hidden",
				textAlign: "right",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap",
			});
		}
	});

	it("aligns left and allows wrapping by default", () => {
		renderTable();
		expect(screen.getByRole("cell")).toHaveStyle({
			textAlign: "left",
			whiteSpace: "normal",
		});
	});
});

describe("Table.SortableHeader", () => {
	it.each([
		{ ariaSort: "none", icons: 0, sortDirection: undefined },
		{ ariaSort: "ascending", icons: 1, sortDirection: "asc" },
		{ ariaSort: "descending", icons: 1, sortDirection: "desc" },
	] as const)(
		"announces $ariaSort for direction $sortDirection",
		({ ariaSort, icons, sortDirection }) => {
			const header = renderHeader({ sortDirection });
			expect(header).toHaveAttribute("aria-sort", ariaSort);
			expect(header.querySelectorAll("svg")).toHaveLength(icons);
		},
	);

	it("sorts once when the button is clicked", async () => {
		const onClick = vi.fn();
		renderHeader({ onClick });
		await userEvent.click(screen.getByRole("button", { name: "Name" }));
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("sorts once when the cell around the button is clicked", async () => {
		const onClick = vi.fn();
		await userEvent.click(renderHeader({ onClick }));
		expect(onClick).toHaveBeenCalledOnce();
	});
});

describe("Table.SelectableRow", () => {
	it("selects by click, Enter and Space but not other keys", async () => {
		const user = userEvent.setup();
		const onClick = vi.fn();
		const row = renderRow(onClick);
		expect(row).toHaveAttribute("aria-selected", "true");
		await user.click(screen.getByText("Jane Doe"));
		expect(onClick).toHaveBeenCalledTimes(1);

		row.focus();
		await user.keyboard("{Enter}");
		expect(onClick).toHaveBeenCalledTimes(2);
		await user.keyboard(" ");
		expect(onClick).toHaveBeenCalledTimes(3);
		await user.keyboard("a");
		expect(onClick).toHaveBeenCalledTimes(3);
	});

	it("is focusable by default and accepts another tab index", () => {
		expect(renderRow(vi.fn())).toHaveAttribute("tabindex", "0");
		cleanup();
		expect(renderRow(vi.fn(), -1)).toHaveAttribute("tabindex", "-1");
	});
});
