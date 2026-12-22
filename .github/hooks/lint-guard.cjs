#!/usr/bin/env node
// fallow-ignore-file
// Pre-tool guard for .github/instructions/lint-policy.instructions.md.
// Asks before a tool call adds a lint exception or changes lint config.
// Reads GitHub Copilot (toolName/toolArgs) and Claude Code
// (tool_name/tool_input) hook payloads. Any failure falls through to the
// normal permission flow.

const fs = require("node:fs");
const path = require("node:path");

const APPROVAL_TOKEN = "[lint-exception-approved]";
const EXCEPTION_PATTERN =
  /eslint-disable|biome-ignore|@ts-ignore|@ts-expect-error|@ts-nocheck/gi;
const CONFIG_PATTERN =
  /(^|[\s"'/\\])(eslint\.config[\w.-]*\.[cm]?[jt]s|\.eslintrc[\w.]*|\.eslintignore|biome\.jsonc?)(?=$|[\s"';|&)])/i;
// Docs may mention the directives without adding an exception.
const DOC_PATTERN = /\.(md|mdx|txt)$/i;
// Commands that can write a file. Redirects to /dev/null, $null or another
// stream, and the > of an arrow function, are removed first.
const HARMLESS_REDIRECT_PATTERN =
  /=>|\d?>{1,2}\s*(&\d|\/dev\/null|\$null)/g;
// Rewrites biome.json without naming it in the command.
const CONFIG_COMMAND_PATTERN = /\bbiome\b[^|;&]*\bmigrate\b[^|;&]*--write\b/i;
const WRITE_COMMAND_PATTERN =
  />|\btee\b|\bsed\b[^|;&]*\s-\w*i|\bperl\b[^|;&]*\s-\w*i|\b(Set|Add)-Content\b|\bOut-File\b|\bwriteFile|\bwrite_text\b|\.write\(|\b(cp|mv|rm|Copy-Item|Move-Item|Remove-Item)\b|\bgit\s+(apply|checkout|restore)\b/i;

const PATH_KEYS = ["path", "file_path", "filePath", "notebook_path"];
const OLD_KEYS = ["old_str", "old_string", "oldString"];
const NEW_KEYS = ["new_str", "new_string", "newString", "new_source"];
const CONTENT_KEYS = ["content", "file_text", "fileText"];
const PATCH_KEYS = ["patch", "input", "diff"];

const readStdin = async () => {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
};

const parseJson = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const firstString = (node, keys) => {
  const key = keys.find((name) => typeof node[name] === "string");
  return key === undefined ? undefined : node[key];
};

const countExceptions = (text = "") =>
  (text.match(EXCEPTION_PATTERN) ?? []).length;

const readExisting = (filePath, cwd) => {
  try {
    return fs.readFileSync(path.resolve(cwd, filePath), "utf8");
  } catch {
    return "";
  }
};

const addsException = (before, after) =>
  !after.includes(APPROVAL_TOKEN) &&
  countExceptions(after) > countExceptions(before);

const checkPatch = (patch) => {
  const before = [];
  const after = [];
  let isDoc = false;
  for (const line of patch.split(/\r?\n/)) {
    const header =
      /^(?:\*\*\* (?:Add|Update|Delete) File: |\+\+\+ (?:b\/)?)(.+)$/.exec(line);
    if (header) {
      if (CONFIG_PATTERN.test(header[1])) return "config";
      isDoc = DOC_PATTERN.test(header[1]);
    } else if (!isDoc && line.startsWith("+")) after.push(line);
    else if (!isDoc && line.startsWith("-")) before.push(line);
  }
  return addsException(before.join("\n"), after.join("\n"))
    ? "exception"
    : undefined;
};

const checkCommand = (command) => {
  if (CONFIG_COMMAND_PATTERN.test(command)) return "config";
  const writes = WRITE_COMMAND_PATTERN.test(
    command.replace(HARMLESS_REDIRECT_PATTERN, ""),
  );
  if (!writes) return undefined;
  if (CONFIG_PATTERN.test(command)) return "config";
  return addsException("", command) ? "exception" : undefined;
};

const checkEdit = (node, filePath, cwd) => {
  const oldText = firstString(node, OLD_KEYS);
  const newText = firstString(node, NEW_KEYS);
  const content = firstString(node, CONTENT_KEYS);
  if (newText === undefined && content === undefined && oldText === undefined) {
    return undefined;
  }
  if (CONFIG_PATTERN.test(filePath)) return "config";
  if (DOC_PATTERN.test(filePath)) return undefined;
  const before =
    content === undefined ? (oldText ?? "") : readExisting(filePath, cwd);
  return addsException(before, content ?? newText ?? "")
    ? "exception"
    : undefined;
};

// Multi-edit tools nest their edits, and may name the file only at the top.
const check = (node, cwd, parentPath = "") => {
  if (typeof node === "string") return checkPatch(node);
  if (node === null || typeof node !== "object") return undefined;

  const filePath = firstString(node, PATH_KEYS) ?? parentPath;
  if (typeof node.command === "string") {
    // Some edit tools use "command" for the action name, such as "create".
    const found = checkCommand(node.command);
    if (found) return found;
  }
  const patch = firstString(node, PATCH_KEYS);
  const found =
    checkEdit(node, filePath, cwd) ??
    (patch === undefined ? undefined : checkPatch(patch));
  if (found) return found;

  for (const value of Object.values(node)) {
    if (value === null || typeof value !== "object") continue;
    const nested = check(value, cwd, filePath);
    if (nested) return nested;
  }
  return undefined;
};

const REASONS = {
  config: "This changes lint configuration, which needs the user's approval.",
  exception: "This adds a lint exception, which needs the user's approval.",
};

const main = async () => {
  const data = parseJson(await readStdin());
  if (!data || typeof data !== "object") return {};

  const isClaude = "tool_name" in data;
  const rawInput = isClaude ? data.tool_input : data.toolArgs;
  const input =
    typeof rawInput === "string" ? (parseJson(rawInput) ?? rawInput) : rawInput;
  const found = check(input, data.cwd ?? process.cwd());
  if (!found) return {};

  const decision = {
    permissionDecision: "ask",
    permissionDecisionReason: `${REASONS[found]} See .github/instructions/lint-policy.instructions.md.`,
  };
  return isClaude
    ? { hookSpecificOutput: { hookEventName: "PreToolUse", ...decision } }
    : decision;
};

main()
  .catch(() => ({}))
  .then((output) => {
    process.stdout.write(`${JSON.stringify(output)}\n`);
  });
