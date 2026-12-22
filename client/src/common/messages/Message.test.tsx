import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Message from "./Message";

afterEach(cleanup);

const COLORS = {
	"--md-sys-color-error": "rgb(186, 26, 26)",
	"--md-sys-color-on-surface": "rgb(25, 28, 26)",
	"--md-sys-color-on-surface-variant": "rgb(81, 90, 85)",
};

describe("Message", () => {
	it.each(["", null, undefined])("renders nothing when text is %j", (text) => {
		const { container } = render(<Message text={text} />);
		expect(container).toBeEmptyDOMElement();
	});

	it("renders the number zero", () => {
		render(<Message text={0} />);
		expect(screen.getByText("0")).toBeInTheDocument();
	});

	it("renders rich text with the given class", () => {
		render(
			<Message
				className="custom"
				text={
					<>
						No results for <strong>Carse</strong>.
					</>
				}
			/>,
		);
		expect(screen.getByText("Carse").parentElement).toHaveClass("custom");
	});

	it.each([
		[undefined, COLORS["--md-sys-color-on-surface"]],
		["default", COLORS["--md-sys-color-on-surface"]],
		["error", COLORS["--md-sys-color-error"]],
		["loading", COLORS["--md-sys-color-on-surface-variant"]],
		["muted", COLORS["--md-sys-color-on-surface-variant"]],
	] as const)("colors the %s tone", (tone, color) => {
		const { container } = render(<Message text="Status" tone={tone} />);
		for (const [name, value] of Object.entries(COLORS)) {
			container.style.setProperty(name, value);
		}
		expect(getComputedStyle(screen.getByText("Status")).color).toBe(color);
	});

	it.each([
		["Loading", "Loading..."],
		["NoData", "No data."],
		["Error", "An error occurred."],
	] as const)("renders the %s preset with its class", (name, text) => {
		const Preset = Message[name];
		render(<Preset className="custom" />);
		expect(screen.getByText(text)).toHaveClass("custom");
	});
});
