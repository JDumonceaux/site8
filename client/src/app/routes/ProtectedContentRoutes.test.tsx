import { createRoutesFromElements, matchRoutes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { protectedContentRoutes } from "./ProtectedContentRoutes";

const routes = createRoutesFromElements(protectedContentRoutes);

/**
 * Whether the deepest route matching `path` renders something.
 */
const isPageRendered = (path: string): boolean => {
	const leaf = matchRoutes(routes, path)?.at(-1)?.route;
	return leaf?.element != null || leaf?.Component != null;
};

describe("protectedContentRoutes", () => {
	it.each(["/react", "/aws", "/programming", "/en/programming"])(
		"renders a page at the section root %s",
		(path) => {
			expect(isPageRendered(path)).toBe(true);
		},
	);

	it.each(["/react/hooks", "/aws/lambda", "/travel", "/yachts", "/other"])(
		"still renders a page at %s",
		(path) => {
			expect(isPageRendered(path)).toBe(true);
		},
	);
});
