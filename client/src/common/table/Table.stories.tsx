import type { Meta, StoryObj } from "@storybook/react";
import { type JSX, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import Table from "./table";

const PEOPLE = [
	{ born: 1871, id: 1, name: "Jane Doe", place: "Ballymena, Antrim, Ireland" },
	{ born: 1893, id: 2, name: "John Doe", place: "Carse, Angus, Scotland" },
	{ born: 1902, id: 3, name: "Mary Smith", place: "Boston, Massachusetts" },
] as const;

const LONG_NOTE =
	"Recorded in the parish register, then copied into the county index.";

const ROWS = PEOPLE.map(({ born, id, name, place }) => (
	<tr key={id}>
		<Table.TD>{name}</Table.TD>
		<Table.TD $align="right">{born}</Table.TD>
		<Table.TD>{place}</Table.TD>
	</tr>
));

const meta = {
	args: {
		children: (
			<>
				<thead>
					<tr>
						<Table.TH>Name</Table.TH>
						<Table.TH $align="right">Born</Table.TH>
						<Table.TH>Place</Table.TH>
					</tr>
				</thead>
				<tbody>{ROWS}</tbody>
			</>
		),
	},
	argTypes: {
		children: { control: false },
		compact: { control: "boolean" },
		showRowDividers: { control: "boolean" },
	},
	component: Table,
	parameters: {
		controls: { include: ["compact", "showRowDividers"] },
	},
	title: "@common/Table",
} satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Compact: Story = { args: { compact: true } };
export const WithoutDividers: Story = { args: { showRowDividers: false } };

export const TruncatedCells: Story = {
	args: {
		children: (
			<tbody>
				{PEOPLE.map(({ id, name }) => (
					<tr key={id}>
						<Table.TD.Nw>{name}</Table.TD.Nw>
						<Table.TD $maxWidth="120px" $truncate={true} title={LONG_NOTE}>
							{LONG_NOTE}
						</Table.TD>
					</tr>
				))}
			</tbody>
		),
	},
};

const SortableTable = (): JSX.Element => {
	const [direction, setDirection] = useState<"asc" | "desc">("asc");
	return (
		<Table>
			<thead>
				<tr>
					<Table.TH>Name</Table.TH>
					<Table.SortableHeader
						onClick={() => {
							setDirection(direction === "asc" ? "desc" : "asc");
						}}
						sortDirection={direction}
					>
						Born
					</Table.SortableHeader>
					<Table.TH>Place</Table.TH>
				</tr>
			</thead>
			<tbody>{direction === "asc" ? ROWS : ROWS.toReversed()}</tbody>
		</Table>
	);
};
export const Sortable: Story = {
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Born" }));
		await expect(
			canvas.getByRole("columnheader", { name: "Born" }),
		).toHaveAttribute("aria-sort", "descending");
	},
	render: () => <SortableTable />,
};

const SelectableTable = (): JSX.Element => {
	const [selectedId, setSelectedId] = useState<number>(2);
	return (
		<Table>
			<tbody>
				{PEOPLE.map(({ id, name }) => (
					<Table.SelectableRow
						aria-selected={id === selectedId}
						key={id}
						onClick={() => {
							setSelectedId(id);
						}}
					>
						<Table.TD>{name}</Table.TD>
					</Table.SelectableRow>
				))}
			</tbody>
		</Table>
	);
};
export const SelectableRows: Story = {
	parameters: { controls: { disable: true } },
	render: () => <SelectableTable />,
};
