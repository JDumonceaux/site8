import FavoriteButton from "@common/button/favorite/FavoriteButton";
import IconButton from "@common/button/icon-button/IconButton";
import PillButton from "@common/button/PillButton";
import { InputChip } from "@common/chip/Chip";
import { EditIcon } from "@common/icons";
import Input from "@common/input/Input";
import Layout from "@common/layout/Layout";
import List from "@common/list/List";
import { NavigationDrawerLink } from "@common/navigation/NavigationDrawer";
import Snackbar from "@common/snackbar/Snackbar";
import Switch from "@common/switch/Switch";
import Toolbar from "@common/toolbar/Toolbar";
import { parseCssPixels } from "@lib/utils/parseCssPixels";
import ReduxProvider from "@providers/ReduxProvider";
import { hideSnackbar, showSnackbar } from "@store/snackbarSlice";
import { store } from "@store/store";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { page } from "vitest/browser";
import { emulateMedia, getContrast } from "../test/displayModes";
import "./reset.css";
import "./theme.css";
import "./main.css";

const finishTransitions = async (): Promise<void> => {
	await Promise.allSettled(
		document.getAnimations().map(async (animation) => animation.finished),
	);
};

const query = (selector: string): Element => {
	const element = document.querySelector(selector);
	if (!element) throw new Error(`Missing ${selector}`);
	return element;
};

afterEach(async () => {
	await emulateMedia({});
});

describe.each([
	{ contrast: "no-preference", scheme: "light" },
	{ contrast: "more", scheme: "light" },
	{ contrast: "no-preference", scheme: "dark" },
	{ contrast: "more", scheme: "dark" },
])("$scheme theme with contrast $contrast", ({ contrast, scheme }) => {
	beforeEach(async () => {
		await emulateMedia({
			"prefers-color-scheme": scheme,
			"prefers-contrast": contrast,
		});
	});

	it("keeps the switch tick visible on its handle", () => {
		render(<Switch checked={true} id="switch" label="Switch" />);
		const tick = getComputedStyle(query("[role='switch'] svg"));
		const handle = getComputedStyle(query("[role='switch'] span"));
		expect(getContrast(tick.color, handle.backgroundColor)).toBeGreaterThan(3);
	});

	it("keeps an invalid field's label readable on hover", async () => {
		render(
			<Input.Text
				label="Name"
				messages={{ error: "Required" }}
				onChange={() => {}}
				value="x"
			/>,
		);
		await page.getByRole("textbox").hover();
		await finishTransitions();
		const label = getComputedStyle(screen.getByText("Name"));
		const background = getComputedStyle(document.body);
		expect(
			getContrast(label.color, background.backgroundColor),
		).toBeGreaterThan(4.5);
	});

	it("keeps an unpressed pill button's text readable", () => {
		render(<PillButton>Citations</PillButton>);
		const { color } = getComputedStyle(screen.getByRole("button"));
		const { backgroundColor } = getComputedStyle(document.body);
		expect(getContrast(color, backgroundColor)).toBeGreaterThan(4.5);
	});

	it("keeps the drag handle and favorite icon visible on a selected list row", () => {
		render(
			<List
				emptyMessage="None"
				endAdornment={() => (
					<FavoriteButton
						isFavorite={true}
						itemLabel="One"
						onToggle={() => {}}
					/>
				)}
				getItemKey={(item) => item}
				isSortable={true}
				items={["One"]}
				onSelect={() => {}}
				renderItem={(item) => item}
				selectedItemKey="One"
			/>,
		);
		const { backgroundColor } = getComputedStyle(query("li"));
		const handle = screen.getByRole("button", { name: "Drag to reorder One" });
		for (const element of [handle, query("li svg")]) {
			const { color } = getComputedStyle(element);
			expect(getContrast(color, backgroundColor)).toBeGreaterThan(3);
		}
	});

	it("keeps icons visible on a vibrant toolbar", () => {
		render(
			<Toolbar color="vibrant" label="Tools">
				<IconButton aria-label="Edit">
					<EditIcon isAriaHidden={true} />
				</IconButton>
			</Toolbar>,
		);
		const { backgroundColor } = getComputedStyle(screen.getByRole("toolbar"));
		const { color } = getComputedStyle(query("svg"));
		expect(getContrast(color, backgroundColor)).toBeGreaterThan(3);
	});

	it("keeps avatar letters readable on a selected chip", () => {
		render(
			<InputChip
				avatar={<span>JS</span>}
				label="Jane Smith"
				onSelectedChange={() => {}}
				selected={true}
			/>,
		);
		const { color } = getComputedStyle(screen.getByText("JS"));
		const root = screen.getByText("JS").closest("button")?.parentElement;
		if (!root) throw new Error("Missing chip");
		const { backgroundColor } = getComputedStyle(root, "::before");
		expect(getContrast(color, backgroundColor)).toBeGreaterThan(4.5);
	});

	it("keeps the focus outline visible on a selected list row", () => {
		render(
			<List
				emptyMessage="None"
				getItemKey={(item) => item}
				items={["One"]}
				onSelect={() => {}}
				renderItem={(item) => item}
				selectedItemKey="One"
			/>,
		);
		const button = screen.getByRole("button");
		button.focus();
		const { outlineColor } = getComputedStyle(button);
		const row = getComputedStyle(query("li"));
		expect(getContrast(outlineColor, row.backgroundColor)).toBeGreaterThan(3);
	});
});

it("marks the current page and selected row with forced colors", async () => {
	await emulateMedia({ "forced-colors": "active" });
	render(
		<MemoryRouter initialEntries={["/current"]}>
			<NavigationDrawerLink to="/current">Current</NavigationDrawerLink>
			<NavigationDrawerLink to="/other">Other</NavigationDrawerLink>
			<List
				emptyMessage="None"
				getItemKey={(item) => item}
				items={["One", "Two"]}
				onSelect={() => {}}
				renderItem={(item) => item}
				selectedItemKey="One"
			/>
		</MemoryRouter>,
	);
	expect(
		getComputedStyle(screen.getByText("Current")).backgroundColor,
	).not.toBe(getComputedStyle(screen.getByText("Other")).backgroundColor);
	const [selected, unselected] = screen.getAllByRole("listitem");
	if (!selected || !unselected) throw new Error("Expected two list items");
	expect(getComputedStyle(selected).outlineStyle).toBe("solid");
	expect(getComputedStyle(unselected).outlineStyle).toBe("none");
});

it("keeps pill button text readable with forced colors", async () => {
	await emulateMedia({ "forced-colors": "active" });
	render(<PillButton>Citations</PillButton>);
	const { color } = getComputedStyle(screen.getByRole("button"));
	const { backgroundColor } = getComputedStyle(document.body);
	expect(getContrast(color, backgroundColor)).toBeGreaterThan(4.5);
});

it("shows all of a long snackbar message with enlarged text", async () => {
	await page.viewport(360, 740);
	document.documentElement.style.fontSize = "200%";
	const contents =
		"The place details were updated. Review the linked events before you continue.";
	render(
		<ReduxProvider>
			<Snackbar />
		</ReduxProvider>,
	);
	act(() => {
		store.dispatch(showSnackbar({ contents, isOpen: true }));
	});
	const message = screen.getByText(contents);
	const lineHeight = parseCssPixels(getComputedStyle(message).lineHeight);
	expect(message.clientHeight).toBeGreaterThan(lineHeight * 2);
	expect(message.scrollHeight).toBeLessThanOrEqual(message.clientHeight);
	document.documentElement.style.fontSize = "";
	act(() => {
		store.dispatch(hideSnackbar());
	});
});

it("leaves room for letter tails in field suggestions", () => {
	render(
		<Input.Text
			dataList={{
				data: [{ key: "1", value: "Glengarry" }],
				id: "places",
				onSelect: () => {},
			}}
			label="Place"
			onChange={() => {}}
		/>,
	);
	act(() => {
		screen.getByRole("combobox").focus();
	});
	const { fontSize, lineHeight } = getComputedStyle(
		screen.getByText("Glengarry"),
	);
	expect(
		parseCssPixels(lineHeight) / parseCssPixels(fontSize),
	).toBeGreaterThanOrEqual(1.25);
});

it("shows the snackbar above a fixed footer", async () => {
	render(
		<ReduxProvider>
			<Layout.Main hasFooter={true}>
				<Layout.Footer>Footer</Layout.Footer>
			</Layout.Main>
			<Snackbar />
		</ReduxProvider>,
	);
	act(() => {
		store.dispatch(showSnackbar({ contents: "Saved", isOpen: true }));
	});
	const snackbar = screen.getByText("Saved").closest("[popover]");
	await finishTransitions();
	expect(snackbar?.getBoundingClientRect().bottom).toBeLessThanOrEqual(
		screen.getByTestId("footer").getBoundingClientRect().top,
	);
	act(() => {
		store.dispatch(hideSnackbar());
	});
});

it("cuts a long label at the edge of its field", () => {
	render(
		<div style={{ width: 180 }}>
			<Input.Text
				label="Marriage registration district name"
				onChange={() => {}}
				value=""
			/>
		</div>,
	);
	const field = screen.getByRole("textbox").getBoundingClientRect();
	expect(query("label").getBoundingClientRect().right).toBeLessThanOrEqual(
		field.right,
	);
});
