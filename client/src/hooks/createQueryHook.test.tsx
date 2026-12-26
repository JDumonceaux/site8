import { renderHook, waitFor } from "@testing-library/react";
import { QueryWrapper } from "../test/QueryWrapper";
import { createQueryHook } from "./createQueryHook";

const useItems = createQueryHook<string[]>({
	endpoint: "/api/items",
	queryKey: ["items"],
});

describe("createQueryHook", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("cancels the request when the component unmounts", async () => {
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockReturnValue(Promise.withResolvers<Response>().promise);
		const { unmount } = renderHook(() => useItems(), {
			wrapper: QueryWrapper,
		});
		await waitFor(() => {
			expect(fetchSpy).toHaveBeenCalledTimes(1);
		});
		const signal = fetchSpy.mock.calls[0]?.[1]?.signal;

		expect(signal?.aborted).toBe(false);

		unmount();

		expect(signal?.aborted).toBe(true);
	});
});
