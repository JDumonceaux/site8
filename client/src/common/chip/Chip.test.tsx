import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ChipSet, InputChip } from "./Chip";
import "@styles/main.css";

const SelectableExample = (): React.JSX.Element => {
	const [selected, setSelected] = useState(false);
	return (
		<InputChip
			label="Photos"
			onSelectedChange={setSelected}
			selected={selected}
		/>
	);
};

const RemovableExample = ({
	labels,
}: {
	readonly labels: readonly string[];
}): React.JSX.Element => {
	const [visible, setVisible] = useState(labels);
	return (
		<>
			<button type="button">Filters</button>
			<button disabled={true} type="button">
				Add
			</button>
			{visible.length > 0 ? (
				<ChipSet aria-label="Applied">
					{visible.map((label) => (
						<InputChip
							key={label}
							label={label}
							onRemove={() => {
								setVisible(visible.filter((item) => item !== label));
							}}
						/>
					))}
				</ChipSet>
			) : null}
		</>
	);
};

describe("chips", () => {
	it("toggles a chip with keyboard input and applies expressive colors and shape", async () => {
		render(
			<div data-chip-test="">
				<style>{`
					[data-chip-test] {
						--md-sys-color-on-surface-variant: rgb(1, 2, 3);
						--md-sys-color-on-secondary-container: rgb(4, 5, 6);
						--md-sys-color-secondary-container: rgb(7, 8, 9);
					}
				`}</style>
				<SelectableExample />
			</div>,
		);
		const user = userEvent.setup();
		const chip = screen.getByRole("button", { name: "Photos" });
		const root = chip.parentElement;
		if (!root) throw new Error("Missing chip container");
		expect(chip).toHaveAttribute("aria-pressed", "false");
		expect(getComputedStyle(root).borderRadius).toBe("12px");
		expect(root.getBoundingClientRect().height).toBe(48);
		expect(getComputedStyle(root, "::before").top).toBe("8px");
		expect(getComputedStyle(root, "::before").bottom).toBe("8px");
		await user.tab();
		await user.keyboard("{Enter}");
		expect(chip).toHaveAttribute("aria-pressed", "true");
		expect(getComputedStyle(root).borderRadius).toBe("9999px");
		expect(getComputedStyle(root).color).toBe("rgb(4, 5, 6)");
		expect(getComputedStyle(root, "::before").backgroundColor).toBe(
			"rgb(7, 8, 9)",
		);
		await user.keyboard("[Space]");
		expect(chip).toHaveAttribute("aria-pressed", "false");
	});

	it("does not trigger disabled selection or removal actions", async () => {
		const onSelect = vi.fn();
		const onRemove = vi.fn();
		render(
			<>
				<InputChip
					disabled={true}
					label="Filter"
					onSelectedChange={onSelect}
					selected={false}
				/>
				<InputChip disabled={true} label="Record" onRemove={onRemove} />
			</>,
		);
		expect(screen.getByRole("button", { name: "Filter" })).toBeDisabled();
		const remove = screen.getByRole("button", { name: "Remove Record" });
		expect(remove).toBeDisabled();
		await userEvent.click(remove);
		expect(onSelect).not.toHaveBeenCalled();
		expect(onRemove).not.toHaveBeenCalled();
	});

	it.each(["ltr", "rtl"] as const)(
		"keeps multiple %s actions separate and at least 48px",
		async (direction) => {
			const onSelect = vi.fn();
			const onRemove = vi.fn();
			render(
				<div dir={direction}>
					<InputChip
						label="Photos"
						onRemove={onRemove}
						onSelectedChange={onSelect}
						selected={false}
					/>
				</div>,
			);
			const primary = screen.getByRole("button", { name: "Photos" });
			const secondary = screen.getByRole("button", { name: "Remove Photos" });
			const first = primary.getBoundingClientRect();
			const second = secondary.getBoundingClientRect();
			expect(first.width).toBeGreaterThanOrEqual(48);
			expect(first.height).toBeGreaterThanOrEqual(48);
			expect(second.width).toBeGreaterThanOrEqual(48);
			expect(second.height).toBeGreaterThanOrEqual(48);
			expect(
				direction === "rtl" ? second.right : first.right,
			).toBeLessThanOrEqual(direction === "rtl" ? first.left : second.left);
			await userEvent.click(primary);
			expect(onSelect).toHaveBeenCalledWith(true);
			expect(onRemove).not.toHaveBeenCalled();
			await userEvent.click(secondary);
			expect(onRemove).toHaveBeenCalledOnce();
		},
	);

	it("supports a rounded people chip and removes it using Delete or its button", async () => {
		const onRemove = vi.fn();
		const onSelectedChange = vi.fn();
		render(
			<InputChip
				avatar={<span>JS</span>}
				label="Jane Smith"
				onRemove={onRemove}
				onSelectedChange={onSelectedChange}
				selected={false}
			/>,
		);
		const user = userEvent.setup();
		const primary = screen.getByRole("button", { name: "Jane Smith" });
		const root = primary.parentElement;
		if (!root) throw new Error("Missing chip container");
		expect(getComputedStyle(root).borderRadius).toBe("9999px");
		await user.tab();
		expect(primary).toHaveFocus();
		await user.keyboard("{Delete}");
		expect(onRemove).toHaveBeenCalledTimes(1);
		await user.click(screen.getByRole("button", { name: "Remove Jane Smith" }));
		expect(onRemove).toHaveBeenCalledTimes(2);
		expect(onSelectedChange).not.toHaveBeenCalled();
	});

	it.each([
		{ expected: "Remove Two", labels: ["One", "Two"], removed: "One" },
		{ expected: "Remove One", labels: ["One", "Two"], removed: "Two" },
		{ expected: "Filters", labels: ["One"], removed: "One" },
	])(
		"moves focus to $expected after removing $removed from $labels",
		async ({ expected, labels, removed }) => {
			render(<RemovableExample labels={labels} />);
			screen.getByRole("button", { name: `Remove ${removed}` }).focus();
			await userEvent.keyboard("{Delete}");
			expect(screen.queryByText(removed)).toBeNull();
			await waitFor(() => {
				expect(screen.getByRole("button", { name: expected })).toHaveFocus();
			});
		},
	);

	it("moves focus after removing a chip with its button", async () => {
		render(<RemovableExample labels={["One", "Two"]} />);
		await userEvent.click(screen.getByRole("button", { name: "Remove One" }));
		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Remove Two" })).toHaveFocus();
		});
	});

	it.each(["Delete", "Enter"])(
		"removes one chip while %s is held down",
		async (key) => {
			render(<RemovableExample labels={["One", "Two", "Three"]} />);
			screen.getByRole("button", { name: "Remove One" }).focus();
			await userEvent.keyboard(`{${key}>3/}`);
			expect(screen.queryByText("One")).toBeNull();
			expect(screen.getByText("Two")).toBeVisible();
			expect(screen.getByText("Three")).toBeVisible();
		},
	);

	it("keeps focus when the chip is not removed", async () => {
		render(<InputChip label="Record" onRemove={vi.fn()} />);
		const remove = screen.getByRole("button", { name: "Remove Record" });
		await userEvent.click(remove);
		expect(remove).toHaveFocus();
	});

	it("skips disabled chips during arrow navigation and supports RTL", async () => {
		render(
			<ChipSet aria-label="Filters" dir="rtl">
				<InputChip
					label="First"
					onRemove={vi.fn()}
					onSelectedChange={vi.fn()}
					selected={false}
				/>
				<InputChip
					disabled={true}
					label="Disabled"
					onSelectedChange={vi.fn()}
					selected={false}
				/>
				<InputChip label="Last" onSelectedChange={vi.fn()} selected={false} />
			</ChipSet>,
		);
		const user = userEvent.setup();
		await user.tab();
		expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
		await user.tab();
		expect(screen.getByRole("button", { name: "Remove First" })).toHaveFocus();
		await user.keyboard("{ArrowLeft}");
		expect(screen.getByRole("button", { name: "Last" })).toHaveFocus();
		await user.keyboard("{ArrowRight}");
		expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
	});
});
