import {
	cleanup,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import "../../styles/main.css";
import NavigationDrawer, { NavigationDrawerLink } from "./NavigationDrawer";

afterEach(cleanup);

const Example = ({ variant }: { readonly variant: "modal" | "standard" }) => {
	const [open, setOpen] = useState(false);
	return (
		<MemoryRouter>
			<button onClick={() => setOpen(true)} type="button">
				Open navigation
			</button>
			<NavigationDrawer
				isOpen={open}
				label="Site navigation"
				onClose={() => setOpen(false)}
				variant={variant}
			>
				<NavigationDrawerLink end={true} to="/">
					Home
				</NavigationDrawerLink>
				<NavigationDrawerLink to="/places">Places</NavigationDrawerLink>
			</NavigationDrawer>
			<button type="button">Outside</button>
		</MemoryRouter>
	);
};

describe("NavigationDrawer", () => {
	it("traps focus in modal mode and restores focus on Escape", async () => {
		const user = userEvent.setup();
		render(<Example variant="modal" />);
		const trigger = screen.getByRole("button", { name: "Open navigation" });
		await user.click(trigger);
		const dialog = screen.getByRole("dialog", { name: "Site navigation" });
		expect(dialog).toHaveAttribute("aria-modal", "true");
		expect(
			within(dialog).getByRole("button", { name: "Close navigation" }),
		).toHaveFocus();
		await user.keyboard("{Escape}");
		await waitFor(() => expect(trigger).toHaveFocus());
		await waitFor(() =>
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
		);
	});

	it("keeps the backdrop until the drawer has slid out", async () => {
		const user = userEvent.setup();
		render(<Example variant="modal" />);
		await user.click(screen.getByRole("button", { name: "Open navigation" }));
		const dialog = screen.getByRole("dialog", { name: "Site navigation" });
		const backdrop = dialog.previousElementSibling;
		expect(backdrop).toHaveAttribute("data-state", "open");
		await user.keyboard("{Escape}");
		expect(dialog).toBeInTheDocument();
		expect(backdrop).toBeInTheDocument();
		await waitFor(() => {
			expect(dialog).not.toBeInTheDocument();
			expect(backdrop).not.toBeInTheDocument();
		});
	});

	it("renders standard navigation without blocking the page", async () => {
		const user = userEvent.setup();
		render(<Example variant="standard" />);
		await user.click(screen.getByRole("button", { name: "Open navigation" }));
		const navigation = screen.getByRole("navigation", {
			name: "Site navigation",
		});
		expect(navigation.getBoundingClientRect().width).toBe(360);
		expect(
			within(navigation).getByRole("link", { name: "Home" }),
		).toHaveAttribute("aria-current", "page");
		await user.click(screen.getByRole("button", { name: "Outside" }));
		expect(
			screen.getByRole("navigation", { name: "Site navigation" }),
		).toBeInTheDocument();
	});
});
