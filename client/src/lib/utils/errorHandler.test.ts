import { getUserFriendlyErrorMessage } from "./errorHandler";

describe("getUserFriendlyErrorMessage", () => {
	test("returns network message for network-related errors", () => {
		expect.hasAssertions();

		const error = new Error("network");
		const errorMessage = getUserFriendlyErrorMessage(error);

		expect(errorMessage).toBe(
			"Network connection issue. Please check your internet connection and try again.",
		);
	});

	test.each([
		["timeout", "timeout", "Request timed out. Please try again."],
		["not-found", "404", "The requested resource was not found."],
		[
			"session-expired",
			"401 unauthorized",
			"Your session has expired. Please log in again.",
		],
	])("returns %s message for matching errors", (_kind, message, expected) => {
		expect.hasAssertions();

		const error = new Error(message);
		const errorMessage = getUserFriendlyErrorMessage(error);

		expect(errorMessage).toBe(expected);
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
