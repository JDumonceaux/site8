import { expect, it } from "vitest";

import { developmentFormat, productionFormat } from "./logFormat.js";

const MESSAGE = Symbol.for("message");

const render = (
	format: typeof productionFormat,
	details: Record<string, unknown>,
): string => {
	const info = format.transform(
		{ level: "error", message: "Unhandled error", ...details },
		format.options,
	);
	return typeof info === "object" ? String(info[MESSAGE]) : "";
};

const makeError = (): Error =>
	new Error("Could not read", { cause: new Error("disk full") });

it("shows details and a readable stack in development", () => {
	const output = render(developmentFormat, {
		stack: "Error: boom\n    at readFile",
		url: "/api/travel",
	});

	expect(output).toContain("error: Unhandled error");
	expect(output).toContain("url: '/api/travel'");
	expect(output).toContain("Error: boom\n    at readFile");
});

it("leaves out the fields Winston adds for itself", () => {
	const output = render(developmentFormat, {
		[Symbol.for("splat")]: [{ url: "/api/travel" }],
		url: "/api/travel",
	});

	expect(output).toMatch(/Unhandled error \{ url: .\/api\/travel. \}$/u);
});

it("shows a logged error and its cause in development", () => {
	const output = render(developmentFormat, { error: makeError() });

	expect(output).toContain("Could not read");
	expect(output).toContain("disk full");
});

it("adds nothing to a message without details", () => {
	expect(render(developmentFormat, {})).toMatch(/error: Unhandled error$/u);
});

it("leaves out the process details of an uncaught exception", () => {
	const output = render(developmentFormat, {
		exception: true,
		process: { cwd: "somewhere" },
	});

	expect(output).not.toContain("somewhere");
});

it("keeps a logged error and its cause in production", () => {
	const output: unknown = JSON.parse(
		render(productionFormat, { error: makeError() }),
	);

	expect(output).toMatchObject({
		error: {
			cause: { message: "disk full" },
			message: "Could not read",
			stack: expect.stringContaining("Could not read") as string,
		},
		message: "Unhandled error",
	});
});
