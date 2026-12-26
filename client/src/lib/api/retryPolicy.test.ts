import { getRetryCount, shouldRetry } from "./retryPolicy";
import { ApiError } from "./types";

describe("getRetryCount", () => {
	test("does not resend POST or PATCH by default, so a create is never sent twice", () => {
		expect.assertions(2);

		expect(getRetryCount("POST", undefined, 1)).toBe(0);
		expect(getRetryCount("PATCH", undefined, 1)).toBe(0);
	});

	test("keeps the default for requests that are safe to resend", () => {
		expect.assertions(3);

		expect(getRetryCount("GET", undefined, 1)).toBe(1);
		expect(getRetryCount("PUT", undefined, 1)).toBe(1);
		expect(getRetryCount("DELETE", undefined, 1)).toBe(1);
	});

	test("uses the count the caller asks for", () => {
		expect.assertions(2);

		expect(getRetryCount("POST", 2, 1)).toBe(2);
		expect(getRetryCount("GET", 0, 1)).toBe(0);
	});
});

describe("shouldRetry", () => {
	test.each([
		[429, false],
		[503, true],
	])("answers a %i response with %s", (status, isRetried) => {
		expect.assertions(1);

		const error = new ApiError({
			body: null,
			message: "Request failed",
			method: "PUT",
			status,
			statusText: "",
			url: "/",
		});

		expect(shouldRetry(error)).toBe(isRetried);
	});
});
