import type { Request, Response } from "express";
import { afterEach, expect, it, vi } from "vitest";

import { getImagesApiService } from "../../utils/ServiceFactory.js";
import { getAllItems } from "./getAllItems.js";

afterEach(() => {
	vi.restoreAllMocks();
});

const request = async (query: Record<string, unknown>) => {
	const list = vi
		.spyOn(getImagesApiService(), "getAllItems")
		.mockResolvedValue({ items: [], metadata: { title: "Images" } });
	const status = vi.fn<(code: number) => unknown>();
	const res = { json: vi.fn(), status };
	status.mockReturnValue(res);
	await getAllItems(
		{ query } as unknown as Request,
		res as unknown as Response,
	);
	return { list, status };
};

it.each(["unmatched", "", ["all", "matchedOnly"]])(
	"answers 400 to the unknown filter %j instead of listing every image",
	async (matched) => {
		const { list, status } = await request({ matched });

		expect(status).toHaveBeenCalledWith(400);
		expect(list).not.toHaveBeenCalled();
	},
);

it("lists every image when no filter is given", async () => {
	const { list, status } = await request({});

	expect(status).toHaveBeenCalledWith(200);
	expect(list).toHaveBeenCalledExactlyOnceWith(undefined, "all");
});
