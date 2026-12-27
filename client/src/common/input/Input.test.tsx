import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Input from "./Input";

afterEach(cleanup);

const getLabelOffset = (name: string, role: string): number =>
	screen.getByText(name).getBoundingClientRect().top -
	screen.getByRole(role, { name }).getBoundingClientRect().top;

describe("Input types", () => {
	it("accepts only numbers in a number field", async () => {
		const onChange = vi.fn();
		render(<Input.Number label="Year" onChange={onChange} />);
		const input = screen.getByRole("spinbutton", { name: "Year" });
		await userEvent.type(input, "19a00");
		expect(input).toHaveValue(1900);
		expect(onChange).toHaveBeenCalled();
	});

	it("looks like a text field when it takes numbers", () => {
		render(
			<>
				<Input.Text id="name" label="Name" />
				<Input.Number id="year" label="Year" />
			</>,
		);
		expect(getLabelOffset("Year", "spinbutton")).toBe(
			getLabelOffset("Name", "textbox"),
		);
	});

	it("renders the base field with the given type", () => {
		render(<Input label="Email" type="email" />);
		expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
			"type",
			"email",
		);
	});
});
