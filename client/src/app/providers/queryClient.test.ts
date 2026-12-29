import { ApiError } from "@lib/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createQueryClient } from "./queryClient";

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

// A direct call never retries on its own, so it is given the default rule.
const getRetry = (client: ReturnType<typeof createQueryClient>) =>
	client.getDefaultOptions().queries?.retry;

const countAttempts = async (error: Error): Promise<number> => {
	vi.useFakeTimers();
	const queryFn = vi.fn<() => Promise<never>>().mockRejectedValue(error);
	const client = createQueryClient();
	const checkFailure = async (): Promise<void> => {
		await expect(
			client.query({ queryFn, queryKey: ["places"], retry: getRetry(client) }),
		).rejects.toBe(error);
	};
	await Promise.all([checkFailure(), vi.runAllTimersAsync()]);
	client.clear();
	return queryFn.mock.calls.length;
};

describe("createQueryClient", () => {
	it.each([400, 404, 500, 503])(
		"does not repeat a request the server answered with %i",
		async (status) => {
			await expect(
				countAttempts(
					new ApiError({
						body: null,
						message: "Failed",
						method: "GET",
						status,
						statusText: "",
						url: "/api/travel",
					}),
				),
			).resolves.toBe(1);
		},
	);

	it("tries a request that never got an answer three more times", async () => {
		await expect(countAttempts(new TypeError("Offline"))).resolves.toBe(4);
	});

	it("never repeats a save, which could create a second record", async () => {
		vi.spyOn(console, "error").mockReturnValue();
		const mutationFn = vi
			.fn<() => Promise<never>>()
			.mockRejectedValue(new TypeError("Offline"));
		const client = createQueryClient();
		const mutation = client.getMutationCache().build(client, { mutationFn });

		await expect(mutation.execute(undefined)).rejects.toThrow("Offline");
		expect(mutationFn).toHaveBeenCalledOnce();
		client.clear();
	});
});
