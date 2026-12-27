import { logError } from "@lib/utils/errorHandler";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./client";

vi.mock("@lib/utils/errorHandler", () => ({ logError: vi.fn() }));

// A fetch that never answers, and rejects like the browser when aborted.
const hangingFetch = async (
	_input: RequestInfo | URL,
	init?: RequestInit,
): Promise<Response> => {
	const { promise, reject } = Promise.withResolvers<Response>();
	init?.signal?.addEventListener("abort", () => {
		reject(new DOMException("signal is aborted", "AbortError"));
	});
	return promise;
};

// A response whose body never ends, and breaks off like the browser's on abort.
const stallingFetch = async (
	_input: RequestInfo | URL,
	init?: RequestInit,
): Promise<Response> => {
	const { readable, writable } = new TransformStream();
	init?.signal?.addEventListener("abort", () => {
		void writable.abort(new DOMException("signal is aborted", "AbortError"));
	});
	return new Response(readable, {
		headers: { "content-type": "application/json" },
	});
};

describe("ApiClient", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.mocked(logError).mockClear();
	});

	it("does not log a request the caller cancelled", async () => {
		vi.spyOn(globalThis, "fetch").mockImplementation(hangingFetch);
		const controller = new AbortController();
		const request = apiClient.get("/api/images", {
			signal: controller.signal,
		});

		controller.abort();

		await expect(request).rejects.toThrow("signal is aborted");
		expect(logError).not.toHaveBeenCalled();
	});

	it("does not send a request that was cancelled beforehand", async () => {
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockResolvedValue(Response.json({}));

		await expect(
			apiClient.get("/api/images", { signal: AbortSignal.abort() }),
		).rejects.toThrow("aborted");
		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it("does not retry a request cancelled while it waits to retry", async () => {
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockRejectedValue(new TypeError("Failed to fetch"));
		const controller = new AbortController();
		const request = apiClient.get("/api/images", {
			retryDelayMs: 50,
			signal: controller.signal,
		});
		setTimeout(() => {
			controller.abort();
		}, 10);

		await expect(request).rejects.toThrow("aborted");
		expect(fetchSpy).toHaveBeenCalledOnce();
	});

	it("times out when the response stops part way", async () => {
		vi.spyOn(globalThis, "fetch").mockImplementation(stallingFetch);

		// Chrome reports the broken body as a failed fetch.
		await expect(
			apiClient.get("/api/images", { retries: 0, timeoutMs: 10 }),
		).rejects.toBeInstanceOf(Error);
	});

	it("still logs a request that timed out", async () => {
		vi.spyOn(globalThis, "fetch").mockImplementation(hangingFetch);
		const request = apiClient.get("/api/images", {
			retries: 0,
			timeoutMs: 10,
		});

		await expect(request).rejects.toThrow("signal is aborted");
		expect(logError).toHaveBeenCalledOnce();
	});
});
