import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "vitest/browser";
import Table from "./table";
import "@styles/theme.css";

it("selects on Enter from the row but not from a control inside it", () => {
	const onClick = vi.fn();
	render(
		<table>
			<tbody>
				<Table.SelectableRow onClick={onClick}>
					<td>
						<button type="button">Edit</button>
					</td>
				</Table.SelectableRow>
			</tbody>
		</table>,
	);
	const isDefaultAllowed = fireEvent.keyDown(
		screen.getByRole("button", { name: "Edit" }),
		{ key: "Enter" },
	);
	expect(isDefaultAllowed).toBe(true);
	expect(onClick).not.toHaveBeenCalled();

	fireEvent.keyDown(screen.getByRole("row"), { key: "Enter" });
	expect(onClick).toHaveBeenCalledOnce();
});

it("tints a row that can be clicked, keeping its selected color", async () => {
	render(
		<Table>
			<tbody>
				<Table.SelectableRow aria-label="Jane" onClick={vi.fn()}>
					<td>Jane</td>
				</Table.SelectableRow>
				<Table.SelectableRow
					aria-label="John"
					aria-selected={true}
					onClick={vi.fn()}
				>
					<td>John</td>
				</Table.SelectableRow>
				<tr aria-label="Total">
					<td>Total</td>
				</tr>
			</tbody>
		</Table>,
	);
	const getTint = (name: string): string =>
		getComputedStyle(screen.getByRole("row", { name })).backgroundImage;
	const selected = screen.getByRole("row", { name: "John" });
	const selectedColor = getComputedStyle(selected).backgroundColor;
	expect(getTint("Jane")).toBe("none");
	await userEvent.hover(screen.getByRole("row", { name: "Jane" }));
	expect(getTint("Jane")).toContain("linear-gradient");
	await userEvent.hover(selected);
	expect(getTint("John")).toContain("linear-gradient");
	expect(getComputedStyle(selected).backgroundColor).toBe(selectedColor);
	await userEvent.hover(screen.getByRole("row", { name: "Total" }));
	expect(getTint("Total")).toBe("none");
});
