import type { Places } from "@site8/shared";
import { afterEach, expect, it, vi } from "vitest";

import { getTravelService } from "../../utils/ServiceFactory.js";

afterEach(() => {
	vi.restoreAllMocks();
});

it("copies a place with the edits and its images, leaving the original alone", async () => {
	type DataFile = {
		readFile: () => Promise<Places>;
		writeFile: (data: Places) => Promise<void>;
	};
	const louvre = {
		city: "Paris",
		id: 4,
		images: [{ description: "Front", id: 390, role: "primary" }],
		name: "Louvre",
	};
	const metadata = { title: "Places" };
	const service = getTravelService();
	// Stands in for the data file, which the test must not touch.
	const file = service as unknown as DataFile;
	vi.spyOn(file, "readFile").mockResolvedValue({
		items: [structuredClone(louvre)],
		metadata,
	});
	const writeFile = vi.spyOn(file, "writeFile").mockResolvedValue();

	const id = await service.copyItem(4, { city: null, name: "Louvre Lens" });

	expect(id).toBe(5);
	expect(writeFile).toHaveBeenCalledExactlyOnceWith({
		items: [louvre, { id: 5, images: louvre.images, name: "Louvre Lens" }],
		metadata,
	});
});
