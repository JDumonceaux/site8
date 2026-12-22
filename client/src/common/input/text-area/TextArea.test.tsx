import { parseCssPixels } from "@lib/utils/parseCssPixels";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";
import TextArea from "./TextArea";

afterEach(cleanup);

const renderLines = (lines: number) => (
	<TextArea
		label="Note"
		onChange={vi.fn()}
		rows={3}
		value={Array.from({ length: lines }, () => "line").join("\n")}
	/>
);

describe("TextArea value synchronization", () => {
	it.each(["outlined", "filled"] as const)(
		"keeps the %s label clear of textarea text and preserves resizing",
		(variant) => {
			const view = render(
				<div style={{ width: 200 }}>
					<style>{"*, *::before, *::after { box-sizing: border-box; }"}</style>
					<TextArea
						label="Note"
						placeholder="Add a note"
						rows={4}
						variant={variant}
					/>
				</div>,
			);
			const input = view.getByRole("textbox");
			const label = view.getByText("Note").closest("label");
			expect(input).toHaveAttribute("placeholder", "Add a note");
			expect(input).not.toHaveAttribute("variant");
			expect(getComputedStyle(input).resize).toBe("vertical");
			expect(label).not.toBeNull();
			if (!label) throw new Error("Missing textarea label");
			const textTop =
				input.getBoundingClientRect().top +
				parseCssPixels(getComputedStyle(input).paddingTop);
			expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(textTop);
		},
	);

	it("grows with its text from the requested rows up to a limit", () => {
		const view = render(renderLines(1));
		const input = view.getByRole("textbox");
		const initialHeight = input.offsetHeight;
		expect(initialHeight).toBeGreaterThanOrEqual(3 * 24);
		view.rerender(renderLines(3));
		expect(input.offsetHeight).toBe(initialHeight);
		view.rerender(renderLines(8));
		expect(input.offsetHeight).toBe(initialHeight + 5 * 24);
		view.rerender(renderLines(200));
		expect(input.offsetHeight).toBeLessThan(window.innerHeight);
		expect(input.scrollHeight).toBeGreaterThan(input.clientHeight);
	});

	it("does not offer clearing for disabled or readonly textareas", () => {
		const view = render(
			<TextArea
				disabled={true}
				isClearable={true}
				label="Note"
				rows={4}
				value="Value"
			/>,
		);
		expect(view.queryByRole("button", { name: "clear contents" })).toBeNull();
		view.rerender(
			<TextArea
				isClearable={true}
				label="Note"
				readOnly={true}
				rows={4}
				value="Value"
			/>,
		);
		expect(view.queryByRole("button", { name: "clear contents" })).toBeNull();
	});

	it.each(["outlined", "filled"] as const)(
		"keeps the clear action within a narrow %s textarea",
		(variant) => {
			const view = render(
				<div style={{ width: 140 }}>
					<style>{"*, *::before, *::after { box-sizing: border-box; }"}</style>
					<TextArea
						defaultValue="Note"
						isClearable={true}
						label="Note"
						rows={3}
						variant={variant}
					/>
				</div>,
			);
			const textarea = view.getByRole("textbox");
			const clear = view.getByRole("button", { name: "clear contents" });
			const control = textarea.parentElement?.parentElement;
			if (!control) throw new Error("Missing textarea control");
			expect(clear.getBoundingClientRect().right).toBeLessThanOrEqual(
				control.getBoundingClientRect().right,
			);
			expect(textarea.getBoundingClientRect().right).toBeLessThanOrEqual(
				clear.getBoundingClientRect().left,
			);
		},
	);

	it("reflects controlled value changes and keeps its clear adornment synchronized", () => {
		const onChange = vi.fn();
		const view = render(
			<TextArea
				isClearable={true}
				label="Note"
				onChange={onChange}
				rows={4}
				value=""
			/>,
		);
		expect(view.queryByRole("button", { name: "clear contents" })).toBeNull();
		view.rerender(
			<TextArea
				isClearable={true}
				label="Note"
				onChange={onChange}
				rows={4}
				value="Updated"
			/>,
		);
		expect(view.getByRole("textbox")).toHaveValue("Updated");
		fireEvent.click(view.getByRole("button", { name: "clear contents" }));
		expect(onChange).toHaveBeenCalledWith(
			expect.objectContaining({
				currentTarget: { value: "" },
				target: { value: "" },
			}),
		);
		view.rerender(
			<TextArea
				isClearable={true}
				label="Note"
				onChange={onChange}
				rows={4}
				value=""
			/>,
		);
		expect(view.getByRole("textbox")).toHaveValue("");
		expect(view.queryByRole("button", { name: "clear contents" })).toBeNull();
	});

	it("preserves uncontrolled edits across renders and clears them on request", () => {
		const view = render(
			<TextArea
				defaultValue="Initial"
				isClearable={true}
				label="Note"
				rows={4}
			/>,
		);
		fireEvent.change(view.getByRole("textbox"), {
			target: { value: "Edited" },
		});
		view.rerender(
			<TextArea
				defaultValue="Initial"
				isClearable={true}
				label="Note"
				rows={4}
			/>,
		);
		expect(view.getByRole("textbox")).toHaveValue("Edited");
		fireEvent.click(view.getByRole("button", { name: "clear contents" }));
		expect(view.getByRole("textbox")).toHaveValue("");
		expect(view.queryByRole("button", { name: "clear contents" })).toBeNull();
		expect(view.getByRole("textbox")).toHaveFocus();
	});

	it("associates validation feedback and synchronizes required labeling", () => {
		const view = render(
			<TextArea
				id="note"
				isRequired={true}
				label="Note"
				messages={{ error: "Enter a note." }}
				rows={4}
			/>,
		);
		const input = view.getByRole("textbox");
		expect(input).toBeRequired();
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(input).toHaveAttribute("aria-describedby", "note-message");
		expect(view.getByRole("alert")).toHaveTextContent("Enter a note.");
		expect(view.getByRole("img", { name: "Error" })).toBeVisible();
	});
});
