import type { Request, Response } from "express";
import { afterEach, describe, expect, it, vi } from "vitest";

import * as factory from "../../utils/ServiceFactory.js";
import { getItemByName } from "./getItem.js";

vi.mock(import("../../utils/ServiceFactory.js"), { spy: true });

const callWith = async (getItem: () => Promise<unknown>) => {
	vi.mocked(factory.getGenericService).mockReturnValue({
		getItem,
	} as unknown as ReturnType<typeof factory.getGenericService>);
	const json = vi.fn<(body: unknown) => void>();
	const status = vi.fn<(code: number) => { json: typeof json }>(() => ({
		json,
	}));
	await getItemByName(
		{ params: { name: "missing", parent: "css" } } as unknown as Request,
		{ status } as unknown as Response,
	);
	return { json, status };
};

describe("getItemByName", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("answers 404 for a page that does not exist", async () => {
		const { json, status } = await callWith(async () =>
			Promise.resolve(undefined),
		);

		expect(status).toHaveBeenCalledWith(404);
		expect(json).toHaveBeenCalledWith({ error: "Page not found: missing" });
	});

	it("still answers 500 when reading the pages fails", async () => {
		const { status } = await callWith(async () =>
			Promise.reject(new Error("disk")),
		);

		expect(status).toHaveBeenCalledWith(500);
	});
});
