import { once } from "node:events";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import type { Request, Response } from "express";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import FilePath from "../../lib/filesystem/FilePath.js";
import { identifyGeminiImage } from "../../services/ai/geminiTestService.js";
import { identifyItem } from "./identifyItem.js";

vi.mock("../../services/ai/geminiTestService.js", () => ({
	identifyGeminiImage: vi.fn(),
}));

const imageDir = mkdtempSync(path.join(tmpdir(), "site8-identify-"));

beforeAll(() => {
	vi.spyOn(FilePath, "getImageDirAbsolute").mockReturnValue(
		imageDir.replaceAll("\\", "/"),
	);
	writeFileSync(path.join(imageDir, "a.jpg"), "image");
});

afterAll(() => {
	vi.restoreAllMocks();
	rmSync(imageDir, { force: true, recursive: true });
});

it("cancels the Gemini request when the user leaves before it answers", async () => {
	const req = Object.assign(new PassThrough(), {
		body: { src: "/images/a.jpg" },
		setTimeout: vi.fn(),
	});
	const res = Object.assign(new PassThrough(), { setTimeout: vi.fn() });
	const { promise, reject } = Promise.withResolvers<never>();
	vi.mocked(identifyGeminiImage).mockReturnValue(promise);

	const done = identifyItem(
		req as unknown as Request,
		res as unknown as Response,
	);
	await vi.waitFor(() => {
		expect(identifyGeminiImage).toHaveBeenCalledOnce();
	});
	const signal = vi.mocked(identifyGeminiImage).mock.calls[0]?.[2];
	res.destroy();
	await once(res, "close");
	reject(new Error("aborted"));
	await done;

	expect(signal?.aborted).toBe(true);
});
