// Reports the ESLint rules with the most findings in one package. Read-only.
//
// Usage: node eslint-top.mjs <client|server|shared>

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

const name = process.argv[2];
if (!Object.hasOwn(packages, name ?? "")) {
	throw new Error("Usage: node eslint-top.mjs <client|server|shared>");
}

const cwd = path.join(root, name);
// The typescript-eslint configs use `project: './tsconfig.json'`, which is
// read from the process directory, so lint from inside the package.
process.chdir(cwd);
// Each package has its own ESLint install.
const { ESLint } = createRequire(path.join(cwd, "package.json"))("eslint");
const results = await new ESLint({ cwd }).lintFiles(packages[name]);

const rules = new Map();
let errors = 0;
let warnings = 0;
for (const { filePath, messages } of results) {
	const file = path.relative(root, filePath).split(path.sep).join("/");
	for (const { line = 0, message, ruleId, severity } of messages) {
		if (severity === 2) errors += 1;
		else warnings += 1;
		const id = ruleId ?? "parse-error";
		const rule = rules.get(id) ?? { count: 0, files: new Map(), message };
		rule.count += 1;
		const entry = rule.files.get(file) ?? { count: 0, line };
		entry.count += 1;
		rule.files.set(file, entry);
		rules.set(id, rule);
	}
}

console.log(
	`${name}: ${results.length} files checked, ${errors} errors, ${warnings} warnings, ${rules.size} rules`,
);
const top = [...rules].sort(([, a], [, b]) => b.count - a.count).slice(0, 10);
for (const [id, { count, files, message }] of top) {
	const [file, entry] = [...files].sort(([, a], [, b]) => b.count - a.count)[0];
	console.log(`${count}  ${id}  (${files.size} files)`);
	console.log(`   most in ${file}:${entry.line} (${entry.count}): ${message}`);
}
