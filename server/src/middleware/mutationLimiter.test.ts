import { once } from "node:events";
import type { AddressInfo } from "node:net";
import express from "express";
import { expect, it } from "vitest";

import { SERVER_CONFIG } from "../utils/constants.js";
import { mutationLimiter } from "./mutationLimiter.js";

it("explains the save limit in the form the client shows to the user", async () => {
	const app = express();
	app.use(mutationLimiter, (_req, res) => {
		res.json({});
	});
	const server = app.listen(0, "127.0.0.1");
	await once(server, "listening");
	const { port } = server.address() as AddressInfo;
	const send = async (method: string): Promise<Response> =>
		fetch(`http://127.0.0.1:${port}`, { method });

	try {
		await Promise.all(
			Array.from({ length: SERVER_CONFIG.MUTATION_RATE_LIMIT }, async () =>
				send("PUT"),
			),
		);
		const refused = await send("PUT");

		expect(refused.status).toBe(429);
		await expect(refused.json()).resolves.toStrictEqual({
			error: "Too many changes in a short time. Try again in a few minutes.",
		});
		// Reading is never limited.
		expect((await send("GET")).status).toBe(200);
	} finally {
		server.close();
	}
});
