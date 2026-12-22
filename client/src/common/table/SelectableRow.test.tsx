import { fireEvent, render, screen } from "@testing-library/react";
import Table from "./table";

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
