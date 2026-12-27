import ReduxProvider from "@providers/ReduxProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { userEvent } from "vitest/browser";
import { AppWrapper } from "../../test/AppWrapper";
import TravelPage from "./TravelPage";

const places = [
	{ city: "Paris", country: "France", id: 1, name: "Louvre" },
	{ city: "Paris", country: "France", id: 2, name: "Pantheon" },
];

/**
Answers reads at once, and leaves the save open until the test settles it.
*/
const mockApi = () => {
	const save = Promise.withResolvers<Response>();
	const fetchSpy = vi
		.spyOn(globalThis, "fetch")
		.mockImplementation(async (_input, init) =>
			init?.method === "PUT"
				? save.promise
				: Response.json({ items: places, metadata: { title: "Travel" } }),
		);
	const countReads = (): number =>
		fetchSpy.mock.calls.filter(([, init]) => init?.method === "GET").length;
	return { countReads, save };
};

const saveFirstThenOpenSecond = async (): Promise<void> => {
	await userEvent.click(
		await screen.findByRole("button", { name: "Edit Louvre" }),
	);
	await userEvent.click(screen.getByRole("button", { name: "Save" }));
	await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
	await userEvent.click(screen.getByRole("button", { name: "Edit Pantheon" }));
	await userEvent.fill(
		screen.getByRole("textbox", { name: /^Name/u }),
		"Unsaved edit",
	);
};

describe("TravelPage", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	test("says so when no place matches the address", async () => {
		mockApi();
		render(<TravelPage />, {
			wrapper: ({ children }: { readonly children: ReactNode }) => (
				<QueryClientProvider client={new QueryClient()}>
					<ReduxProvider>
						<MemoryRouter initialEntries={["/travel/atlantis"]}>
							<Routes>
								<Route element={children} path="/travel/:country" />
							</Routes>
						</MemoryRouter>
					</ReduxProvider>
				</QueryClientProvider>
			),
		});

		await expect(
			screen.findByText("No places found here."),
		).resolves.toBeVisible();
	});

	test("explains a server error without the request's address", async () => {
		const { save } = mockApi();
		render(<TravelPage />, { wrapper: AppWrapper });
		await userEvent.click(
			await screen.findByRole("button", { name: "Edit Louvre" }),
		);
		await userEvent.click(screen.getByRole("button", { name: "Save" }));
		save.resolve(Response.json({}, { status: 500 }));

		await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
			"Failed to save place: A server error occurred. Please try again later.",
		);
	});

	test("keeps a second place open when the save of the first finishes", async () => {
		const { countReads, save } = mockApi();
		render(<TravelPage />, { wrapper: AppWrapper });
		await saveFirstThenOpenSecond();
		const readsBefore = countReads();

		save.resolve(Response.json({}));
		await waitFor(() => {
			expect(countReads()).toBeGreaterThan(readsBefore);
		});

		expect(screen.getByRole("textbox", { name: /^Name/u })).toHaveValue(
			"Unsaved edit",
		);
	});

	test("does not show the first place's error in the second place's dialog", async () => {
		const { save } = mockApi();
		render(<TravelPage />, { wrapper: AppWrapper });
		await saveFirstThenOpenSecond();

		save.resolve(Response.json({ error: "Refused" }, { status: 400 }));
		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
		});

		expect(screen.queryByText(/Failed to save place/u)).toBeNull();
	});
});
