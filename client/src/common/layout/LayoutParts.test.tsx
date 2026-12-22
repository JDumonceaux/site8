import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type JSX, lazy } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryWrapper } from "../../test/QueryWrapper";
import Layout, { AppBarActions } from "./Layout";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

// Its module never arrives, so the page stays in its loading state.
const LoadingPage = lazy(
	async () => Promise.withResolvers<{ default: () => JSX.Element }>().promise,
);

const FlakyPage = ({
	status,
}: {
	readonly status: { readonly isBroken: boolean };
}): JSX.Element => {
	// Not an Error, to check that any thrown value is readable.
	if (status.isBroken) throw "Page failed" as unknown as Error;
	return <div>Recovered</div>;
};

const getCenter = (element: Element): number => {
	const { height, top } = element.getBoundingClientRect();
	return top + height / 2;
};

describe("Layout parts", () => {
	it("pads content unless another padding is given", () => {
		const view = render(<Layout.Content>Body</Layout.Content>);
		expect(screen.getByText("Body")).toHaveStyle({ paddingTop: "8px" });
		view.rerender(<Layout.Content topPadding="4px">Body</Layout.Content>);
		expect(screen.getByText("Body")).toHaveStyle({ paddingTop: "4px" });
	});

	it("pins the footer to the bottom of the window", () => {
		render(<Layout.Footer>Save</Layout.Footer>);
		const footer = screen.getByRole("contentinfo");
		expect(footer).toHaveTextContent("Save");
		expect(footer.getBoundingClientRect().bottom).toBe(window.innerHeight);
	});

	it("uses the main landmark unless rendered as a div", () => {
		const view = render(<Layout.Main id="content">Body</Layout.Main>);
		expect(screen.getByRole("main")).toHaveAttribute("id", "content");
		view.rerender(<Layout.Main as="div">Body</Layout.Main>);
		expect(screen.queryByRole("main")).not.toBeInTheDocument();
		expect(screen.getByText("Body")).toBeVisible();
	});

	it("reserves footer space and side margins only when asked", () => {
		const view = render(<Layout.Main>Body</Layout.Main>);
		expect(screen.getByRole("main")).toHaveStyle({ paddingBottom: "0px" });
		view.rerender(
			<Layout.Main hasFooter={true} hasLeftMargin={true} hasRightMargin={true}>
				Body
			</Layout.Main>,
		);
		expect(screen.getByRole("main")).toHaveStyle({
			marginLeft: "16px",
			marginRight: "16px",
			paddingBottom: "64px",
		});
	});

	it("shows a page header with optional actions", () => {
		const view = render(<Layout.PageHeader title="Places" />);
		const heading = screen.getByRole("heading", { level: 1, name: "Places" });
		expect(heading.nextElementSibling).toBeNull();
		view.rerender(
			<Layout.PageHeader title="Places">
				<button type="button">Add</button>
			</Layout.PageHeader>,
		);
		const button = screen.getByRole("button", { name: "Add" });
		expect(button).toBeVisible();
		expect(
			getCenter(screen.getByRole("heading", { name: "Places" })),
		).toBeCloseTo(getCenter(button), 0);
	});

	it("shows a page title with optional content, or nothing without a title", () => {
		const view = render(<Layout.PageTitle>Extra</Layout.PageTitle>);
		expect(view.container).toBeEmptyDOMElement();
		view.rerender(<Layout.PageTitle title="Trees">Extra</Layout.PageTitle>);
		expect(
			screen.getByRole("heading", { level: 1, name: "Trees" }),
		).toBeVisible();
		expect(screen.getByText("Extra")).toBeVisible();
	});
});

describe("Layout shell", () => {
	it("places page actions in the app bar", async () => {
		render(
			<MemoryRouter>
				<Layout>
					<AppBarActions>
						<button type="button">Print</button>
					</AppBarActions>
				</Layout>
			</MemoryRouter>,
			{ wrapper: QueryWrapper },
		);
		expect(
			await within(screen.getByRole("banner")).findByRole("button", {
				name: "Print",
			}),
		).toBeVisible();
	});

	it("renders page actions nowhere outside the layout", () => {
		const { container } = render(<AppBarActions>Print</AppBarActions>);
		expect(container).toBeEmptyDOMElement();
	});

	it("announces that a page is loading", async () => {
		render(
			<MemoryRouter>
				<Layout>
					<LoadingPage />
				</Layout>
			</MemoryRouter>,
			{ wrapper: QueryWrapper },
		);
		expect(await screen.findByText("Loading…")).toHaveAttribute(
			"aria-busy",
			"true",
		);
	});

	it("shows why a page failed and recovers with Try again", async () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		const status = { isBroken: true };
		render(
			<MemoryRouter>
				<Layout>
					<FlakyPage status={status} />
				</Layout>
			</MemoryRouter>,
			{ wrapper: QueryWrapper },
		);
		expect(await screen.findByRole("alert")).toHaveTextContent("Page failed");
		status.isBroken = false;
		await userEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(await screen.findByText("Recovered")).toBeVisible();
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
	});
});
