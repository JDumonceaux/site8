export const GEMINI_PERMISSION_ERROR_MESSAGE =
	"Gemini API rejected the request. Update GEMINI_API_KEY with a valid key.";

export const isGeminiPermissionError = (error: unknown): boolean => {
	if (!(error instanceof Error)) {
		return false;
	}

	const { message } = error;
	return (
		message.includes("PERMISSION_DENIED") ||
		// Gemini answers an invalid key with 400 INVALID_ARGUMENT, not 403.
		message.includes("API_KEY_INVALID") ||
		message.includes('"code":403') ||
		message.includes("API key was reported as leaked")
	);
};
