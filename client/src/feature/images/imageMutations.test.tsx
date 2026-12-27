import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import useDeleteImage from "./useDeleteImage";
import useMoveImages from "./useMoveImages";
import useUpdateImage from "./useUpdateImage";

const src = "/images/2026/art/a.jpg";

const useImageMutations = () => {
	const { deleteImage } = useDeleteImage();
	const { moveImages } = useMoveImages();
	const { updateImage } = useUpdateImage();
	return { deleteImage, moveImages, updateImage };
};

type Mutations = ReturnType<typeof useImageMutations>;

const CHANGES: [string, (mutations: Mutations) => void][] = [
	["deleted", ({ deleteImage }) => deleteImage({ src })],
	[
		"moved",
		({ moveImages }) => moveImages({ imageSrcs: [src], targetFolder: "Art" }),
	],
	[
		"renamed",
		({ updateImage }) => updateImage({ src, targetFileName: "b.jpg" }),
	],
];

describe("image mutations", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	// The travel list holds the paths of its images.
	test.each(CHANGES)(
		"reloads the travel list after an image is %s",
		async (_name, change) => {
			vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
				Response.json({ movedCount: 1, ok: true, skippedSrcs: [] }),
			);
			const client = new QueryClient();
			client.setQueryData(["travel"], { items: [] });
			client.setQueryData(["images", "folders"], { items: [] });
			const { result } = renderHook(useImageMutations, {
				wrapper: ({ children }: { readonly children: ReactNode }) => (
					<QueryClientProvider client={client}>{children}</QueryClientProvider>
				),
			});

			act(() => {
				change(result.current);
			});

			await waitFor(() => {
				expect(client.getQueryState(["travel"])?.isInvalidated).toBe(true);
			});
			expect(client.getQueryState(["images", "folders"])?.isInvalidated).toBe(
				true,
			);
		},
	);
});
