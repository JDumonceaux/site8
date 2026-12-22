import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Input from "./Input";

afterEach(cleanup);

describe("Input types", () => {
	it("accepts only numbers in a number field", async () => {
		const onChange = vi.fn();
		render(<Input.Number label="Year" onChange={onChange} />);
		const input = screen.getByRole("spinbutton", { name: "Year" });
		await userEvent.type(input, "19a00");
		expect(input).toHaveValue(1900);
		expect(onChange).toHaveBeenCalled();
	});

	it("masks the text of a hidden field", async () => {
		render(<Input.Hidden label="Secret" />);
		const input = screen.getByLabelText("Secret");
		expect(input).toHaveAttribute("type", "password");
		await userEvent.type(input, "abc");
		expect(input).toHaveValue("abc");
	});

	it("reports the chosen file", async () => {
		const onChange = vi.fn(
			(event: React.ChangeEvent<HTMLInputElement>) =>
				event.target.files?.item(0)?.name,
		);
		render(<Input.File label="Photo" onChange={onChange} />);
		const input = screen.getByLabelText<HTMLInputElement>("Photo");
		await userEvent.upload(input, new File(["x"], "jane.png"));
		expect(onChange).toHaveReturnedWith("jane.png");
		expect(input.files).toHaveLength(1);
	});

	it("passes the image and alternative text to an image button", async () => {
		const onClick = vi.fn((event: React.MouseEvent) => {
			event.preventDefault();
		});
		render(<Input.Image alt="Submit search" onClick={onClick} src="/x.svg" />);
		const button = screen.getByAltText("Submit search");
		expect(button).toHaveAttribute("src", "/x.svg");
		await userEvent.click(button);
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("renders the base field with the given type", () => {
		render(<Input label="Email" type="email" />);
		expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
			"type",
			"email",
		);
	});
});
