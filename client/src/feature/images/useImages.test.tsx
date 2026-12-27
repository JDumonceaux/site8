import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import useImages from "./useImages";

describe("useImages", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("keeps the loaded list when a refresh fails", async () => {
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockImplementation(async () =>
				Response.json({ items: [], metadata: { title: "loaded" } }),
			);
		const client = new QueryClient({
			defaultOptions: { queries: { retry: false } },
		});
		const { result } = renderHook(
			() => useImages({ folder: "", matchedFilter: "all" }),
			{
				wrapper: ({ children }: { readonly children: ReactNode }) => (
					<QueryClientProvider client={client}>{children}</QueryClientProvider>
				),
			},
		);
		await waitFor(() => {
			expect(result.current.data?.metadata.title).toBe("loaded");
		});

		fetchSpy.mockImplementation(async () =>
			Response.json({ error: "x" }, { status: 500 }),
		);
		await client.invalidateQueries({ queryKey: ["images"] });
		await waitFor(() => {
			expect(result.current.error).toBeInstanceOf(Error);
		});

		expect(result.current.isError).toBe(false);
		expect(result.current.data?.metadata.title).toBe("loaded");
	});

	it("reloads a list that was invalidated while off screen", async () => {
		let title = "before";
		vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
			Response.json({ items: [], metadata: { title } }),
		);
		const client = new QueryClient();
		const wrapper = ({ children }: { readonly children: ReactNode }) => (
			<QueryClientProvider client={client}>{children}</QueryClientProvider>
		);
		const renderImages = () =>
			renderHook(() => useImages({ folder: "", matchedFilter: "all" }), {
				wrapper,
			});

		const first = renderImages();
		await waitFor(() => {
			expect(first.result.current.data?.metadata.title).toBe("before");
		});
		first.unmount();

		title = "after";
		await client.invalidateQueries({ queryKey: ["images"] });
		const second = renderImages();

		await waitFor(() => {
			expect(second.result.current.data?.metadata.title).toBe("after");
		});
	});
});
