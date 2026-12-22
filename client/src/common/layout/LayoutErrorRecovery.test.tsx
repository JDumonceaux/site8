import { act, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { QueryWrapper } from "../../test/QueryWrapper";
import Layout from "./Layout";

const BrokenPage = (): never => {
	throw new Error("Page failed");
};

it("keeps the app bar when a page crashes and recovers on navigation", async () => {
	vi.spyOn(console, "error").mockImplementation(() => undefined);
	const router = createMemoryRouter([
		{
			children: [
				{ element: <div>Home page</div>, path: "/" },
				{ element: <BrokenPage />, path: "/broken" },
			],
			element: <Layout />,
		},
	]);
	render(<RouterProvider router={router} />, { wrapper: QueryWrapper });
	expect(await screen.findByText("Home page")).toBeInTheDocument();

	await act(async () => router.navigate("/broken"));
	expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
	expect(screen.getByRole("banner")).toBeInTheDocument();

	await act(async () => router.navigate("/"));
	expect(await screen.findByText("Home page")).toBeInTheDocument();
	expect(screen.queryByText("Something went wrong")).toBeNull();
	vi.restoreAllMocks();
});
