import Avatar from "@common/avatar/Avatar";
import Button from "@common/button/Button";
import { InputChip } from "@common/chip/Chip";
import Dialog from "@common/dialog/Dialog";
import NavigationRail from "@common/navigation/NavigationRail";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { page } from "vitest/browser";
import { emulateMedia } from "../test/displayModes";
import "./reset.css";
import "./theme.css";
import "./main.css";

const { innerHeight, innerWidth } = globalThis;

afterEach(async () => {
	document.documentElement.style.fontSize = "";
	await emulateMedia({});
	await page.viewport(innerWidth, innerHeight);
});

const getBounds = (element: Element): DOMRect =>
	element.getBoundingClientRect();

const getLinkBorder = (name: string): string =>
	getComputedStyle(screen.getByRole("link", { name }), "::before")
		.borderTopStyle;

const renderDialog = (): void => {
	render(
		<Dialog
			buttons={[
				"Claude",
				"Gemini",
				"Use Standardized Place",
				"Cancel",
				"Save",
			].map((label) => <Button key={label}>{label}</Button>)}
			isOpen={true}
			label="Edit Place"
			onOpenChange={() => {}}
		>
			<div style={{ height: 700 }}>Fields</div>
		</Dialog>,
	);
};

// 1280x1024 at 400% zoom.
it("scrolls to the buttons of a dialog on a very short screen", async () => {
	await page.viewport(320, 256);
	renderDialog();
	const save = screen.getByRole("button", { name: "Save" });
	save.scrollIntoView();
	const dialog = getBounds(screen.getByRole("dialog"));
	expect(getBounds(save).bottom).toBeLessThanOrEqual(dialog.bottom);
	expect(getBounds(save).top).toBeGreaterThanOrEqual(dialog.top);
});

it("keeps dialog buttons in view while the body scrolls on a normal screen", async () => {
	await page.viewport(1280, 700);
	renderDialog();
	const dialog = screen.getByRole("dialog");
	expect(dialog.scrollHeight).toBe(dialog.clientHeight);
	expect(
		getBounds(screen.getByRole("button", { name: "Save" })).bottom,
	).toBeLessThanOrEqual(getBounds(dialog).bottom);
});

it("wraps a dialog button that is wider than the dialog", async () => {
	await page.viewport(414, 896);
	document.documentElement.style.fontSize = "200%";
	renderDialog();
	const button = screen.getByRole("button", { name: "Use Standardized Place" });
	expect(getBounds(button).left).toBeGreaterThanOrEqual(
		getBounds(screen.getByRole("dialog")).left,
	);
	const text = document.createRange();
	text.selectNodeContents(button);
	expect(text.getBoundingClientRect().left).toBeGreaterThan(
		getBounds(button).left,
	);
	expect(text.getBoundingClientRect().right).toBeLessThan(
		getBounds(button).right,
	);
});

it("fits initials in their circles at 200% text", async () => {
	document.documentElement.style.fontSize = "200%";
	render(
		<>
			<Avatar alt="Jane Van Doe" delayMs={0} />
			<InputChip avatar="JS" label="Jane Smith" onRemove={() => {}} />
		</>,
	);
	const initials = [await screen.findByText("JVD"), screen.getByText("JS")];
	for (const element of initials) {
		expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
		expect(element.scrollHeight).toBeLessThanOrEqual(element.clientHeight);
	}
});

it.each([true, false])(
	"outlines the current rail page in forced colors when expanded is %s",
	async (isExpanded) => {
		await emulateMedia({ "forced-colors": "active" });
		render(
			<MemoryRouter initialEntries={["/places"]}>
				<NavigationRail
					expanded={isExpanded}
					items={[
						{ icon: <svg />, label: "Home", to: "/" },
						{ icon: <svg />, label: "Places", to: "/places" },
					]}
					label="Main"
					onExpandedChange={() => {}}
				/>
			</MemoryRouter>,
		);
		expect(getLinkBorder("Places")).toBe("solid");
		expect(getLinkBorder("Home")).toBe("none");
	},
);
