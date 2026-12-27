import { ApiError } from "@lib/api/types";
import { getUserFriendlyErrorMessage } from "./errorHandler";

const createApiError = (status: number) =>
	new ApiError({
		body: null,
		message: `Request failed: GET /api/places/4040 (${status})`,
		method: "GET",
		status,
		statusText: "",
		url: "/api/places/4040",
	});

describe("getUserFriendlyErrorMessage", () => {
	test.each([
		[
			"network-related errors",
			new Error("network"),
			"Network connection issue. Please check your internet connection and try again.",
		],
		[
			"timeout errors",
			new Error("timeout"),
			"Request timed out. Please try again.",
		],
		[
			"a server that cannot be reached",
			new TypeError("Failed to fetch"),
			"Could not reach the server. Check that it is running and try again.",
		],
		[
			"404 responses",
			createApiError(404),
			"The requested resource was not found.",
		],
		[
			"500 responses, ignoring digits in the URL",
			createApiError(500),
			"A server error occurred. Please try again later.",
		],
		[
			"403 responses",
			createApiError(403),
			"You do not have permission to perform this action.",
		],
	])("returns %s", (_label, error, expectedMessage) => {
		expect.hasAssertions();

		const errorMessage = getUserFriendlyErrorMessage(error);

		expect(errorMessage).toBe(expectedMessage);
	});

	test("returns session-expired message for 401 responses", () => {
		expect.hasAssertions();

		const error = createApiError(401);
		const errorMessage = getUserFriendlyErrorMessage(error);

		expect(errorMessage).toBe("Your session has expired. Please log in again.");
	});

	test.each([
		new TypeError("places.map is not a function"),
		new Error("Internal details"),
		createApiError(400),
	])("does not expose the technical message of $name", (thrown) => {
		expect(getUserFriendlyErrorMessage(thrown)).toBe(
			"An unexpected error occurred. Please try again or contact support if the problem persists.",
		);
	});

	test("returns generic fallback for unknown non-Error shapes", () => {
		expect.hasAssertions();

		// Non-Error shapes should fall back to generic message
		const error: unknown = {};
		const errorMessage = getUserFriendlyErrorMessage(error);

		expect(errorMessage).toBe(
			"An unexpected error occurred. Please try again or contact support if the problem persists.",
		);
	});
});
