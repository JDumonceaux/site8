import path from "node:path";
import { describe, expect, test } from "vitest";

import { withFileLock } from "./fileLock.js";

const FILE = path.join("data", "places.json");

describe("withFileLock", () => {
	test("runs changes to one file one at a time, in call order", async () => {
		expect.assertions(1);

		const events: string[] = [];
		const first = Promise.withResolvers<void>();

		const a = withFileLock(FILE, async () => {
			events.push("a start");
			await first.promise;
			events.push("a end");
		});
		const b = withFileLock(FILE, async () => {
			events.push("b start");
			await Promise.resolve();
			events.push("b end");
		});

		await Promise.resolve();
		first.resolve();
		await Promise.all([a, b]);

		expect(events).toStrictEqual(["a start", "a end", "b start", "b end"]);
	});

	test("treats two spellings of one path as the same file", async () => {
		expect.assertions(1);

		const events: string[] = [];
		const first = Promise.withResolvers<void>();

		const a = withFileLock(FILE, async () => {
			events.push("a start");
			await first.promise;
			events.push("a end");
		});
		const b = withFileLock(
			path.join("data", "x", "..", "places.json"),
			async () => {
				await Promise.resolve();
				events.push("b");
			},
		);

		await Promise.resolve();
		first.resolve();
		await Promise.all([a, b]);

		expect(events).toStrictEqual(["a start", "a end", "b"]);
	});

	test("does not hold up a different file", async () => {
		expect.assertions(1);

		const events: string[] = [];
		const first = Promise.withResolvers<void>();

		const a = withFileLock(FILE, async () => {
			await first.promise;
			events.push("places");
		});
		await withFileLock(path.join("data", "tests.json"), async () => {
			await Promise.resolve();
			events.push("tests");
		});
		first.resolve();
		await a;

		expect(events).toStrictEqual(["tests", "places"]);
	});

	test("runs the next change after one fails, and passes on the failure", async () => {
		expect.assertions(2);

		const failed = withFileLock(FILE, async () => {
			await Promise.resolve();
			throw new Error("disk full");
		});
		const next = withFileLock(FILE, async () => {
			await Promise.resolve();
			return "saved";
		});

		await expect(failed).rejects.toThrow("disk full");
		await expect(next).resolves.toBe("saved");
	});
});
