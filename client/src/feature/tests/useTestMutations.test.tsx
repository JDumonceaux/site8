import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import useTestMutations from "./useTestMutations";

const renderMutations = (options?: Parameters<typeof useTestMutations>[0]) => {
	const queryClient = new QueryClient();
	const wrapper = ({ children }: { readonly children: ReactNode }) => (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);
	return renderHook(() => useTestMutations(options), { wrapper });
};

describe("useTestMutations", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("explains a server error without the request's address", async () => {
		vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
			Response.json({}, { status: 500 }),
		);
		const onDeleteError = vi.fn<(error: Error) => void>();
		const { result } = renderMutations({ onDeleteError });

		act(() => {
			result.current.deleteTest(7);
		});

		await waitFor(() => {
			expect(onDeleteError).toHaveBeenCalledOnce();
		});
		expect(onDeleteError.mock.calls[0]?.[0].message).toBe(
			"A server error occurred. Please try again later.",
		);
	});

	test("reports a save in progress, so the dialog can block a second click", async () => {
		expect.assertions(2);

		// A reply that never arrives keeps the save in progress.
		vi.spyOn(globalThis, "fetch").mockReturnValue(
			Promise.withResolvers<Response>().promise,
		);
		const { result } = renderMutations();

		expect(result.current.isSaving).toBe(false);

		act(() => {
			result.current.createTest({
				groupId: 1,
				item: { id: 1, name: "New test" },
			});
		});

		await waitFor(() => {
			if (!result.current.isSaving) throw new Error("Save not started yet");
		});

		expect(result.current.isSaving).toBe(true);
	});
});
