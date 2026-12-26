import { ApiError, type ApiMethod } from "./types";

// Sending these twice can create two records, so they are only resent on request.
const NOT_SAFE_TO_RESEND = new Set<ApiMethod>(["PATCH", "POST"]);

export const getRetryCount = (
	method: ApiMethod,
	requested: number | undefined,
	configured: number,
): number => requested ?? (NOT_SAFE_TO_RESEND.has(method) ? 0 : configured);

// Not 429: the server's limit lasts minutes, so a quick resend cannot succeed.
const RETRYABLE_STATUS_CODES = new Set([408, 502, 503, 504]);

export const delay = async (ms: number): Promise<void> => {
	// eslint-disable-next-line promise/avoid-new -- setTimeout requires new Promise; no scheduler API available
	await new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
};

export const shouldRetry = (error: unknown): boolean => {
	return error instanceof ApiError
		? RETRYABLE_STATUS_CODES.has(error.status)
		: error instanceof TypeError;
};
