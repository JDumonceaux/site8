import { describe, expect, it } from "vitest";
import { parseCssPixels } from "./parseCssPixels";

describe("parseCssPixels", () => {
	it.each([
		["12px", 12],
		["12.5px", 12.5],
		["-4px", -4],
		["0px", 0],
		["16", 16],
		[" 8px ", 8],
	])("parses %j as %d", (value, expected) => {
		expect(parseCssPixels(value)).toBe(expected);
	});

	it.each(["auto", "normal", "", "px"])("returns NaN for %j", (value) => {
		expect(parseCssPixels(value)).toBeNaN();
	});
});
