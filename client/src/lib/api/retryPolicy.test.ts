import { getRetryCount } from "./retryPolicy";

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
