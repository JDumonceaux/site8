import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import useTravelMutations from "./useTravelMutations";

const renderMutations = (
	options: Parameters<typeof useTravelMutations>[0] = {},
) => {
	const queryClient = new QueryClient();
	const wrapper = ({ children }: { readonly children: ReactNode }) => (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);
	return renderHook(() => useTravelMutations(options), { wrapper });
};

describe("useTravelMutations", () => {
	afterEach(() => {
		vi.restoreAllMocks();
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
			result.current.savePlace({ id: 0, name: "New place" });
		});

		await waitFor(() => {
			if (!result.current.isSaving) throw new Error("Save not started yet");
		});

		expect(result.current.isSaving).toBe(true);
	});

	test("sends the edited fields when copying a place", async () => {
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockResolvedValue(Response.json({ id: 8 }, { status: 201 }));
		const { result } = renderMutations();

		act(() => {
			result.current.copyPlace({ id: 7, name: "Unsaved name" });
		});

		await waitFor(() => {
			expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
				expect.stringMatching(/\/travel\/7\/copy$/u),
				expect.objectContaining({
					body: expect.stringContaining('"name":"Unsaved name"'),
				}),
			);
		});
	});

	test.each([
		["adding", 0, true],
		["updating", 7, false],
	])(
		"tells the page whether a save was %s a place",
		async (_label, id, isNew) => {
			vi.spyOn(globalThis, "fetch").mockResolvedValue(
				new Response(null, { status: 204 }),
			);
			const onUpdateSuccess = vi.fn<(isNewPlace: boolean) => void>();
			const { result } = renderMutations({ onUpdateSuccess });

			act(() => {
				result.current.savePlace({ id, name: "Place" });
			});

			await waitFor(() => {
				expect(onUpdateSuccess).toHaveBeenCalledExactlyOnceWith(isNew);
			});
		},
	);
});
