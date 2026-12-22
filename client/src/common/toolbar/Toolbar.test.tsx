import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import Toolbar from "./Toolbar";

afterEach(cleanup);

describe("Toolbar", () => {
	it("renders docked and floating variants with Material geometry and colors", () => {
		render(
			<div>
				<style>{`[role="toolbar"] { --md-sys-color-surface-container: rgb(10, 20, 30); --md-sys-color-primary-container: rgb(40, 50, 60); }`}</style>
				<Toolbar label="Docked">
					<button type="button">One</button>
				</Toolbar>
				<Toolbar color="vibrant" label="Floating" variant="floating">
					<button type="button">Two</button>
				</Toolbar>
			</div>,
		);
		const docked = screen.getByRole("toolbar", { name: "Docked" });
		const floating = screen.getByRole("toolbar", { name: "Floating" });
		expect(docked.getBoundingClientRect().height).toBe(64);
		expect(getComputedStyle(docked).backgroundColor).toBe("rgb(10, 20, 30)");
		expect(getComputedStyle(floating).backgroundColor).toBe("rgb(40, 50, 60)");
		expect(getComputedStyle(floating).borderRadius).toBe("32px");
	});

	it("moves focus with horizontal arrows, skipping disabled controls and respecting RTL", async () => {
		const user = userEvent.setup();
		render(
			<div dir="rtl">
				<Toolbar label="Actions">
					<button type="button">First</button>
					<button disabled={true} type="button">
						Disabled
					</button>
					<button type="button">Last</button>
				</Toolbar>
			</div>,
		);
		const first = screen.getByRole("button", { name: "First" });
		const last = screen.getByRole("button", { name: "Last" });
		await user.click(first);
		await user.keyboard("{ArrowLeft}");
		expect(last).toHaveFocus();
		await user.keyboard("{ArrowLeft}");
		expect(first).toHaveFocus();
	});

	it("supports vertical arrows without intercepting text entry", async () => {
		const user = userEvent.setup();
		render(
			<Toolbar label="Tools" orientation="vertical" variant="floating">
				<button type="button">First</button>
				<input aria-label="Search" />
				<button type="button">Last</button>
			</Toolbar>,
		);
		expect(screen.getByRole("toolbar")).toHaveAttribute(
			"aria-orientation",
			"vertical",
		);
		await user.click(screen.getByRole("button", { name: "First" }));
		await user.keyboard("{ArrowDown}");
		const input = screen.getByRole("textbox", { name: "Search" });
		expect(input).toHaveFocus();
		await user.keyboard("{ArrowDown}");
		expect(input).toHaveFocus();
	});
});
