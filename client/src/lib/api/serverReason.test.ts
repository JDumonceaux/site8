import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./client";
import {
	describeLoadError,
	describeRequestError,
	withServerReason,
} from "./serverReason";
import { ApiError } from "./types";

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("withServerReason", () => {
	it.each([
		[400, { error: "Invalid date." }, "Unable to save. Invalid date."],
		[404, { error: "It is gone." }, "Unable to save. It is gone."],
		[409, { error: "Not yours." }, "Unable to save. Not yours."],
		[404, "<html>", "Unable to save. Try again."],
		[400, { error: " " }, "Unable to save. Try again."],
		[500, { error: "SQL details" }, "Unable to save. Try again."],
	])("handles a %i response with body %j", (status, body, expected) => {
		const error = new ApiError(
			{
				body,
				message: "Request failed",
				method: "PUT",
				status,
				statusText: "",
				url: "/",
			},
			{},
		);

		expect(withServerReason("Unable to save.", error, "Try again.")).toBe(
			expected,
		);
	});

	it("keeps the message alone without a reason or hint", () => {
		expect(withServerReason("Unable to save.", new Error("Internal"))).toBe(
			"Unable to save.",
		);
	});
});

const createError = (status: number, error: string) =>
	new ApiError(
		{
			body: { error },
			message: "Request failed",
			method: "GET",
			status,
			statusText: "",
			url: "/",
		},
		{},
	);

describe("describeLoadError", () => {
	it.each([
		[createError(400, "Invalid ID."), "Unable to load. Invalid ID."],
		[
			createError(500, "SQL details"),
			"Unable to load. A server error occurred. Please try again later.",
		],
		[
			new Error("Request timeout after 10000ms"),
			"Unable to load. Request timed out. Please try again.",
		],
		[new Error("Internal"), "Unable to load. Hint."],
		[null, "Unable to load. Hint."],
	])("explains %s", (failure, expected) => {
		expect(describeLoadError("Unable to load.", failure, "Hint.")).toBe(
			expected,
		);
	});
});

describe("describeRequestError", () => {
	it.each([
		[createError(409, "File already exists."), "File already exists."],
		[createError(403, "Key was refused."), "Key was refused."],
		[
			createError(500, "SQL details"),
			"A server error occurred. Please try again later.",
		],
		[
			new Error("Request timeout after 10000ms"),
			"Request timed out. Please try again.",
		],
		[new Error("Internal"), "Internal"],
		["odd", "odd"],
	])("explains %s", (failure, expected) => {
		expect(describeRequestError(failure)).toBe(expected);
	});
});

describe("ApiError message", () => {
	it.each([
		[404, "Person 5 not found", "Person 5 not found"],
		[500, "SQL details", "Request failed: PUT /api/test (500 )"],
	])("handles a %i response", async (status, error, expected) => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(Response.json({ error }, { status })),
		);
		const logged = vi
			.spyOn(console, "error")
			.mockImplementation(() => undefined);

		await expect(apiClient.put("/api/test", undefined)).rejects.toMatchObject({
			message: expected,
			status,
		});
		expect(logged).toHaveBeenCalledWith(
			"[Error Logger]",
			expect.objectContaining({ method: "PUT", status, url: "/api/test" }),
		);
	});
});
