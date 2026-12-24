// Starts the API for the end-to-end tests on a throwaway copy of the server,
// so the tests never write to server/data or client/public/images.
//
// The server finds its data and images relative to its own source folder, so
// the copy is laid out like the repository:
//   E2E_ROOT/server/{src,data,package.json,tsconfig.json}
//   E2E_ROOT/server/node_modules  -> link to the real server/node_modules
//   E2E_ROOT/client/public/images/<year>/{landscapes,archive}
import { spawn } from "node:child_process";
import {
	cpSync,
	mkdirSync,
	readFileSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";
import { getModulesLink, removeModulesLink } from "./modulesLink.mjs";

const root = process.env.E2E_ROOT;
const port = process.env.PORT;
if (!root || !port) {
	throw new Error(
		"E2E_ROOT and PORT must be set; run the tests with playwright.",
	);
}

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const serverCopy = path.join(root, "server");
const modulesLink = getModulesLink(root);

// Start from a clean copy on every run.
removeModulesLink(root);
rmSync(root, { force: true, recursive: true });

for (const entry of ["src", "data", "package.json", "tsconfig.json"]) {
	cpSync(path.join(repo, "server", entry), path.join(serverCopy, entry), {
		recursive: true,
	});
}
symlinkSync(path.join(repo, "server", "node_modules"), modulesLink, "junction");

// A 1x1 grey PNG, enough for the images page to list and move.
const pngChunk = (type, data) => {
	const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
	const length = Buffer.alloc(4);
	length.writeUInt32BE(data.length);
	const crc = Buffer.alloc(4);
	crc.writeUInt32BE(crc32(body));
	return Buffer.concat([length, body, crc]);
};
const header = Buffer.alloc(13);
header.writeUInt32BE(1, 0); // width
header.writeUInt32BE(1, 4); // height
header.writeUInt8(8, 8); // bit depth
header.writeUInt8(0, 9); // greyscale
// One row: filter byte 0, then one grey pixel.
const pixels = deflateSync(Buffer.from([0, 0x80]));
const PNG = Buffer.concat([
	Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
	pngChunk("IHDR", header),
	pngChunk("IDAT", pixels),
	pngChunk("IEND", Buffer.alloc(0)),
]);
const year = String(new Date().getFullYear());
const imagesDir = path.join(root, "client", "public", "images", year);
mkdirSync(path.join(imagesDir, "landscapes"), { recursive: true });
mkdirSync(path.join(imagesDir, "archive"), { recursive: true });

const imagesFile = path.join(serverCopy, "data", "images.json");
const images = JSON.parse(readFileSync(imagesFile, "utf8"));
let nextId = Math.max(...images.items.map((item) => item.id)) + 1;
for (const [fileName, title] of [
	["e2e_sunrise.png", "E2E sunrise"],
	["e2e_sunset.png", "E2E sunset"],
]) {
	writeFileSync(path.join(imagesDir, "landscapes", fileName), PNG);
	images.items.push({
		description: `${title} over the hills`,
		fileName,
		folder: `${year}/landscapes`,
		id: nextId,
		title,
	});
	nextId += 1;
}
writeFileSync(imagesFile, `${JSON.stringify(images, null, 2)}\n`);

const server = spawn(
	process.execPath,
	[
		path.join(repo, "server", "node_modules", "tsx", "dist", "cli.mjs"),
		"src/server.ts",
	],
	{
		cwd: serverCopy,
		env: {
			...process.env,
			// Development mode allows the client's origin (localhost:3000).
			GEMINI_API_KEY: "AIzaE2ETESTKEYNOTFORGEMINI000000000",
			NODE_ENV: "development",
			PORT: port,
		},
		stdio: "inherit",
	},
);

const stop = () => {
	server.kill();
	removeModulesLink(root);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
process.on("exit", stop);
server.on("exit", (code) => {
	removeModulesLink(root);
	// A server stopped by a signal has no exit code.
	process.exitCode = code === null ? 1 : code;
});
