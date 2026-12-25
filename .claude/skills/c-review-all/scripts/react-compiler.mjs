// Lists the client functions the React Compiler skips, and why. Read-only.
//
// Usage: node react-compiler.mjs [path inside client, default src]

import { globSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const client = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"../../../../client",
);
// Use the client's own Babel and compiler, the versions the build runs.
const require = createRequire(path.join(client, "package.json"));
const { transformSync } = require("@babel/core");

const scope = path.resolve(client, process.argv[2] ?? "src");
const files = statSync(scope).isDirectory()
	? globSync("**/*.{ts,tsx}", { cwd: scope })
			.filter((file) => !/\.(test|spec|stories|d)\.tsx?$/.test(file))
			.map((file) => path.join(scope, file))
			.sort()
	: [scope];
if (files.length === 0) throw new Error(`No source files in ${scope}`);

let compiled = 0;
const skipped = [];
for (const filename of files) {
	const file = path.relative(client, filename).split(path.sep).join("/");
	const logEvent = (_, event) => {
		if (event.kind === "CompileSuccess") {
			compiled += 1;
			return;
		}
		const { detail, fnLoc, reason } = event;
		if (!["CompileError", "CompileSkip", "PipelineError"].includes(event.kind))
			return;
		const at = detail?.primaryLocation?.() ?? detail?.loc ?? fnLoc;
		// Compiler 1.0 prints the directive in a CompileSkip reason as an object.
		const why =
			event.kind === "CompileSkip"
				? "opted out with a directive"
				: (detail?.reason ?? reason ?? event.data ?? "unknown");
		const more = detail?.description ? ` ${detail.description}` : "";
		skipped.push(
			`${file}:${at?.start?.line ?? 0}  ${event.kind}  ${why}${more}`,
		);
	};
	transformSync(readFileSync(filename, "utf8"), {
		babelrc: false,
		code: false,
		configFile: false,
		filename,
		parserOpts: {
			plugins: ["typescript", ...(filename.endsWith("x") ? ["jsx"] : [])],
		},
		plugins: [
			[
				require.resolve("babel-plugin-react-compiler"),
				{ logger: { logEvent }, panicThreshold: "none" },
			],
		],
	});
}

console.log(
	`${files.length} files checked, ${compiled} functions compiled, ${skipped.length} skip reports`,
);
for (const line of new Set(skipped)) console.log(line);
