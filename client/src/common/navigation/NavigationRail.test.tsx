import { GlobeIcon, HomeIcon } from "@common/icons";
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
import NavigationRail from "./NavigationRail";

afterEach(cleanup);

const items = [
	{ icon: <HomeIcon />, label: "Home", to: "/" },
	{ icon: <GlobeIcon />, label: "Places", to: "/places" },
];

const Example = ({ modal = false }: { readonly modal?: boolean }) => {
	const [expanded, setExpanded] = useState(false);
	return (
		<MemoryRouter>
			<NavigationRail
				expanded={expanded}
				items={items}
				label="Site navigation"
				modal={modal}
				onExpandedChange={setExpanded}
			/>
			<button type="button">Outside</button>
		</MemoryRouter>
	);
};

describe("NavigationRail", () => {
	it("expands and collapses without blocking other content", async () => {
		const user = userEvent.setup();
		render(<Example />);
		const nav = screen.getByRole("navigation", { name: "Site navigation" });
		expect(within(nav).getByRole("link", { name: "Home" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		expect(nav.getBoundingClientRect().width).toBe(96);
		await user.click(
			within(nav).getByRole("button", { name: "Expand navigation" }),
		);
		await waitFor(() => expect(nav.getBoundingClientRect().width).toBe(256));
		expect(
			within(nav).getByRole("button", { name: "Collapse navigation" }),
		).toHaveAttribute("aria-expanded", "true");
		await user.click(screen.getByRole("button", { name: "Outside" }));
		expect(
			screen.getByRole("navigation", { name: "Site navigation" }),
		).toBeInTheDocument();
		await user.click(
			within(nav).getByRole("button", { name: "Collapse navigation" }),
		);
		expect(
			within(nav).getByRole("button", { name: "Expand navigation" }),
		).toHaveAttribute("aria-expanded", "false");
	});

	it("traps modal focus and restores the collapsed rail on Escape", async () => {
		const user = userEvent.setup();
		render(<Example modal={true} />);
		const trigger = screen.getByRole("button", { name: "Expand navigation" });
		await user.click(trigger);
		const dialog = screen.getByRole("dialog", { name: "Site navigation" });
		expect(dialog).toHaveAttribute("aria-modal", "true");
		expect(
			within(dialog).getByRole("button", { name: "Collapse navigation" }),
		).toHaveFocus();
		await user.tab({ shift: true });
		expect(within(dialog).getByRole("link", { name: "Places" })).toHaveFocus();
		await user.keyboard("{Escape}");
		await waitFor(() =>
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
		);
		expect(trigger).toHaveFocus();
	});

	it("closes the expanded modal when a destination is selected", async () => {
		const user = userEvent.setup();
		render(<Example modal={true} />);
		await user.click(screen.getByRole("button", { name: "Expand navigation" }));
		const dialog = screen.getByRole("dialog", { name: "Site navigation" });
		await user.click(within(dialog).getByRole("link", { name: "Places" }));
		await waitFor(() =>
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
		);
		expect(screen.getByRole("link", { name: "Places" })).toHaveAttribute(
			"aria-current",
			"page",
		);
	});

	it("dismisses a modal rail using its scrim", async () => {
		const user = userEvent.setup();
		render(<Example modal={true} />);
		await user.click(screen.getByRole("button", { name: "Expand navigation" }));
		const dialog = screen.getByRole("dialog", { name: "Site navigation" });
		const overlay = dialog.previousElementSibling;
		if (!(overlay instanceof HTMLElement)) throw new Error("Missing scrim");
		await user.click(overlay);
		await waitFor(() =>
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
		);
		expect(
			screen.getByRole("button", { name: "Expand navigation" }),
		).toHaveFocus();
	});
});
