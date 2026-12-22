// Reports, or with --fix corrects, only the perfectionist/* findings in client,
// server and shared. `eslint --fix` would also apply every other rule's fixes.
//
// Usage: node sort.mjs [--fix] [client|server|shared | file ...]

import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"../../../..",
);

// The same paths as each package's eslint and eslint:root scripts. Client has no
// .storybook folder; its stories live in src and are covered by "src".
const packages = {
	client: ["src", "*.{ts,mjs,mts}"],
	server: ["src", "*.mjs"],
	shared: ["."],
};

const isSortRule = (ruleId) => ruleId?.startsWith("perfectionist/") ?? false;

const args = process.argv.slice(2);
const fix = args.includes("--fix");
const targets = args.filter((arg) => arg !== "--fix");

const unknownFlag = targets.find((target) => target.startsWith("-"));
if (unknownFlag) {
	throw new Error(`Unknown option: ${unknownFlag}`);
}

const selected = new Map();
for (const target of targets.length > 0 ? targets : Object.keys(packages)) {
	if (Object.hasOwn(packages, target)) {
		selected.set(target, packages[target]);
		continue;
	}
	const absolute = path.resolve(target);
	const name = path.relative(root, absolute).split(path.sep)[0];
	if (!Object.hasOwn(packages, name)) {
		throw new Error(`Not in client, server or shared: ${target}`);
	}
	// A whole package that is already selected includes this file.
	if (selected.get(name) !== packages[name]) {
		selected.set(name, [...(selected.get(name) ?? []), absolute]);
	}
}

const run = async ([name, patterns]) => {
	const cwd = path.join(root, name);
	// The typescript-eslint configs use `project: './tsconfig.json'`, which is
	// read from the process directory, so lint from inside the package.
	process.chdir(cwd);
	// Each package has its own ESLint install.
	const { ESLint } = createRequire(path.join(cwd, "package.json"))("eslint");
	const eslint = new ESLint({
		cwd,
		fix: fix && ((message) => isSortRule(message.ruleId)),
		ruleFilter: ({ ruleId }) => isSortRule(ruleId),
	});
	const results = await eslint.lintFiles(patterns);
	if (fix) {
		await ESLint.outputFixes(results);
	}
	return { name, results };
};

const relative = (filePath) =>
	path.relative(root, filePath).split(path.sep).join("/");

let remaining = 0;
// One package at a time, because run() changes the process directory.
for (const entry of selected) {
	const { name, results } = await run(entry);
	const fixed = results.filter((result) => result.output !== undefined);
	const lines = results.flatMap((result) =>
		result.messages
			// Keep parse errors: a file that does not parse was not checked.
			.filter((message) => message.fatal || isSortRule(message.ruleId))
			.map(
				(message) =>
					`  ${relative(result.filePath)}:${message.line ?? 0} ${message.ruleId ?? "parse-error"} ${message.message}`,
			),
	);
	remaining += lines.length;
	console.log(
		`${name}: ${results.length} files checked, ${fixed.length} fixed, ${lines.length} remaining`,
	);
	for (const result of fixed) {
		console.log(`  fixed ${relative(result.filePath)}`);
	}
	for (const line of lines) {
		console.log(line);
	}
}

process.exitCode = remaining > 0 ? 1 : 0;
