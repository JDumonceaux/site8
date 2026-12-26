import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import { afterAll, beforeAll, expect, it } from "vitest";

import { errorHandler } from "./errorHandler.js";

let server: Server;
let baseUrl = "";

beforeAll(async () => {
	const app = express();
	app.use(express.json());
	app.post("/items", (_req, res) => {
		res.sendStatus(204);
	});
	app.get("/items/:name", () => {
		throw new Error("secret detail");
	});
	app.use(errorHandler);

	const { promise, resolve } = Promise.withResolvers<undefined>();
	server = app.listen(0, "127.0.0.1", () => {
		resolve(undefined);
	});
	await promise;
	baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
	server.close();
});

it("answers 400 for malformed JSON", async () => {
	const response = await fetch(`${baseUrl}/items`, {
		body: "{bad",
		headers: { "Content-Type": "application/json" },
		method: "POST",
	});

	expect(response.status).toBe(400);
});

it("answers 400 for a badly encoded URL", async () => {
	const response = await fetch(`${baseUrl}/items/%E0%A4%A`);

	expect(response.status).toBe(400);
});

it("answers 500 and hides the message of an unexpected error", async () => {
	const response = await fetch(`${baseUrl}/items/a`);

	expect(response.status).toBe(500);
	await expect(response.json()).resolves.toStrictEqual({
		error: "Internal Server Error",
	});
});
