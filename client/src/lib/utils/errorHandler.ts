/**
 * Centralized error handling and logging utility
 * Consolidates error handling, logging, and user-friendly messaging
 * Can be extended to send errors to external services like Sentry, LogRocket, etc.
 */

type ErrorContext = {
	[key: string]: unknown;
	componentName?: string;
	userId?: string;
};

type ErrorSeverity = "error" | "info" | "warning";

/**
 * Logs errors with context to console and optionally to external service
 */
export const logError = (
	error: unknown,
	context?: ErrorContext,
	severity: ErrorSeverity = "error",
): void => {
	const errorInfo = {
		message: error instanceof Error ? error.message : String(error),
		stack: error instanceof Error ? error.stack : undefined,
		timestamp: new Date().toISOString(),
		url: globalThis.location.href,
		userAgent: navigator.userAgent,
		...context,
	};

	// Log to console
	if (severity === "error") {
		console.error("[Error Logger]", errorInfo);
	} else if (severity === "warning") {
		console.warn("[Error Logger]", errorInfo);
	} else {
		console.info("[Error Logger]", errorInfo);
	}

	// TODO: Send to external error tracking service
	// Example: Sentry.captureException(error, { extra: errorInfo });
};

const getStatus = (error: Error): number | undefined =>
	"status" in error && typeof error.status === "number"
		? error.status
		: undefined;

const getStatusMessage = (status: number): string | undefined => {
	if (status === 401) {
		return "Your session has expired. Please log in again.";
	}
	if (status === 403) {
		return "You do not have permission to perform this action.";
	}
	if (status === 404) {
		return "The requested resource was not found.";
	}
	return status >= 500
		? "A server error occurred. Please try again later."
		: undefined;
};

const getConnectionMessage = (error: Error): string | undefined => {
	if (error.message === "Failed to fetch") {
		return "Could not reach the server. Check that it is running and try again.";
	}
	if (error.name === "NetworkError" || error.message.includes("network")) {
		return "Network connection issue. Please check your internet connection and try again.";
	}
	return error.name === "TimeoutError" || error.message.includes("timeout")
		? "Request timed out. Please try again."
		: undefined;
};

/**
 * Explains an HTTP status, timeout or connection failure; undefined for
 * anything else.
 */
export const getKnownErrorMessage = (error: unknown): string | undefined => {
	if (!(error instanceof Error)) return undefined;
	const status = getStatus(error);
	return status === undefined
		? getConnectionMessage(error)
		: getStatusMessage(status);
};

/**
 * Gets a user-friendly error message from an error object. HTTP errors are
 * recognized by their status, never by digits in the message, which can contain IDs.
 * Other messages are written for developers, so they are never shown.
 */
export const getUserFriendlyErrorMessage = (error: unknown): string =>
	getKnownErrorMessage(error) ??
	"An unexpected error occurred. Please try again or contact support if the problem persists.";
