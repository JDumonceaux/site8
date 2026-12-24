import { removeModulesLink } from "./modulesLink.mjs";

// Playwright force-stops the API on Windows, so startApi.mjs cannot clean up
// after itself. The copied data stays for inspection until the next run.
export default function teardown() {
	if (process.env.E2E_ROOT) removeModulesLink(process.env.E2E_ROOT);
}
