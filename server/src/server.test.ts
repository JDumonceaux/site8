import { spawn } from "node:child_process";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { text } from "node:stream/consumers";
import { expect, it } from "vitest";

// Starts the real server in its own process and waits for it to stop.
const runServer = async (
	settings: Record<string, string>,
): Promise<{ code: unknown; output: string }> => {
	const child = spawn(process.execPath, ["--import", "tsx", "src/server.ts"], {
		env: { ...process.env, ...settings },
		timeout: 15_000,
	});
	const { promise: closed, resolve } = Promise.withResolvers<unknown>();
	child.on("close", resolve);
	const [code, output] = await Promise.all([closed, text(child.stdout)]);
	return { code, output };
};

it("exits with an error code when the port is in use", async () => {
	const other = createServer();
	const { promise: listening, resolve } = Promise.withResolvers<undefined>();
	other.listen(0, "127.0.0.1", () => {
		resolve(undefined);
	});
	await listening;

	try {
		const { port } = other.address() as AddressInfo;
		const { code, output } = await runServer({
			HOST: "127.0.0.1",
			PORT: String(port),
		});

		expect(output).toContain("EADDRINUSE");
		expect(code).toBe(1);
	} finally {
		other.close();
	}
}, 20_000);

it("exits with an error code when the Gemini key is malformed", async () => {
	const { code, output } = await runServer({ GEMINI_API_KEY: "malformed" });

	expect(output).toContain("GEMINI_API_KEY appears malformed");
	expect(code).toBe(1);
}, 20_000);
