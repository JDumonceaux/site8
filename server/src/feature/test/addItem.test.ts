import type { Request, Response } from "express";
import { expect, it, vi } from "vitest";

import { addItem } from "./addItem.js";

it("answers 400 when the request has no body", async () => {
	const status = vi.fn<(code: number) => unknown>();
	const res = { json: vi.fn<() => unknown>(), sendStatus: status, status };
	status.mockReturnValue(res);

	await addItem({} as Request, res as unknown as Response<{ id: number }>);

	expect(status).toHaveBeenCalledWith(400);
});
