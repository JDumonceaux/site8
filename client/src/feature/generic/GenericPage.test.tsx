import type { MenuItem } from "@site8/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { store } from "../../store/store";
import GenericPage from "./GenericPage";

const MENU: MenuItem[] = [
	{
		id: 1,
		items: [
			{
				id: 2,
				items: [
					{
						id: 146,
						label: "",
						title: "Storage Options",
						type: "page",
						url: "/aws/storage-options",
					},
					{
						id: 147,
						label: "",
						title: "Halstead’s Metrics",
						type: "page",
						url: "/aws/halstead’s-metrics",
					},
				],
				label: "",
				title: "AWS",
				type: "menu",
			},
		],
		label: "",
		title: "Cloud",
		type: "root",
		url: "/cloud",
	},
];

const json = (body: unknown): Response =>
	Response.json(body, { headers: { "content-type": "application/json" } });

const renderPage = (path: string, menu: Promise<Response>) => {
	const requests: string[] = [];
	vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
		const url = input instanceof Request ? input.url : input.toString();
		if (url.endsWith("/menus")) return menu;
		requests.push(url.split("/generic/", 2)[1] ?? "");
		return json({ id: 9, text: "<p>Body</p>", title: "Loaded" });
	});
	const client = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	render(
		<Provider store={store}>
			<QueryClientProvider client={client}>
				<MemoryRouter initialEntries={[path]}>
					<GenericPage />
				</MemoryRouter>
			</QueryClientProvider>
		</Provider>,
	);
	return requests;
};

const loadedMenu = async (): Promise<Response> =>
	json({ items: MENU, metadata: { title: "" } });

describe("GenericPage", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it.each([
		["a page nested below a submenu", "/aws/storage-options", "146"],
		["a title with a curly quote", "/aws/halstead’s-metrics", "147"],
		["a page the menu lacks", "/aws/other", "aws/other"],
		["a path deeper than two", "/react/testing/test-grid", "testing/test-grid"],
		["a single segment", "/aws", "aws"],
	])("requests %s", async (_label, path, expected) => {
		const requests = renderPage(path, loadedMenu());

		expect(await screen.findByText("Body")).toBeVisible();
		expect(requests).toEqual([expected]);
	});

	it("waits for the menu before requesting a nested page", async () => {
		const menu = Promise.withResolvers<Response>();
		const requests = renderPage("/aws/storage-options", menu.promise);

		await waitFor(() => {
			expect(globalThis.fetch).toHaveBeenCalled();
		});
		expect(requests).toEqual([]);

		menu.resolve(await loadedMenu());

		expect(await screen.findByText("Body")).toBeVisible();
		expect(requests).toEqual(["146"]);
	});

	it("still loads the page when the menu fails", async () => {
		const requests = renderPage(
			"/aws/storage-options",
			Promise.resolve(new Response(null, { status: 500 })),
		);

		expect(await screen.findByText("Body")).toBeVisible();
		expect(requests).toEqual(["aws/storage-options"]);
	});
});
