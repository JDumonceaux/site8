import { describe, expect, it } from "vitest";

import { isGeminiPermissionError } from "./geminiErrors.js";

// Messages as the @google/genai ApiError reports them.
const INVALID_KEY =
	'{"error":{"code":400,"message":"API key not valid. Please pass a valid API key.","status":"INVALID_ARGUMENT","details":[{"reason":"API_KEY_INVALID"}]}}';
const DENIED =
	'{"error":{"code":403,"message":"Permission denied","status":"PERMISSION_DENIED"}}';
const OVERLOADED =
	'{"error":{"code":503,"message":"The model is overloaded.","status":"UNAVAILABLE"}}';

describe("isGeminiPermissionError", () => {
	it.each([
		["an invalid key", INVALID_KEY, true],
		["a denied key", DENIED, true],
		["an overloaded model", OVERLOADED, false],
	])("treats %s as a key problem or not", (_label, message, expected) => {
		expect(isGeminiPermissionError(new Error(message))).toBe(expected);
	});
});
