import { cleanup, render, screen } from "@testing-library/react";
import type * as AmplifyAuth from "aws-amplify/auth";
import { type AuthSession, fetchAuthSession } from "aws-amplify/auth";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

vi.mock("@lib/env", () => ({ env: { USE_AUTH: true } }));
vi.mock("aws-amplify/auth", async (importOriginal) => ({
	...(await importOriginal<typeof AmplifyAuth>()),
	fetchAuthSession: vi.fn(),
}));

const renderRoute = (): void => {
	render(
		<MemoryRouter initialEntries={["/react"]}>
			<Routes>
				<Route element={<ProtectedRoute />}>
					<Route element="Topic page" path="react" />
				</Route>
				<Route element="Sign-in page" path="signin" />
			</Routes>
		</MemoryRouter>,
	);
};

describe("ProtectedRoute", () => {
	afterEach(() => {
		cleanup();
		vi.resetAllMocks();
	});

	test("lets in someone who already signed in", async () => {
		vi.mocked(fetchAuthSession).mockResolvedValue({
			tokens: { accessToken: { payload: {}, toString: () => "token" } },
		} satisfies AuthSession);
		renderRoute();

		await expect(screen.findByText("Topic page")).resolves.toBeVisible();
	});

	test("sends someone without a session to sign in", async () => {
		vi.mocked(fetchAuthSession).mockResolvedValue({});
		renderRoute();

		await expect(screen.findByText("Sign-in page")).resolves.toBeVisible();
	});

	test("sends someone to sign in when the session check fails", async () => {
		vi.mocked(fetchAuthSession).mockRejectedValue(new Error("Offline"));
		renderRoute();

		await expect(screen.findByText("Sign-in page")).resolves.toBeVisible();
	});
});
