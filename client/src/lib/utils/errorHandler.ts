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
 * Gets a user-friendly error message from an error object
 */
const FRIENDLY_ERROR_RULES: readonly {
	readonly matches: (error: Error) => boolean;
	readonly message: string;
}[] = [
	{
		matches: (error) =>
			error.name === "NetworkError" || error.message.includes("network"),
		message:
			"Network connection issue. Please check your internet connection and try again.",
	},
	{
		matches: (error) =>
			error.name === "TimeoutError" || error.message.includes("timeout"),
		message: "Request timed out. Please try again.",
	},
	{
		matches: (error) =>
			error.message.includes("401") || error.message.includes("unauthorized"),
		message: "Your session has expired. Please log in again.",
	},
	{
		matches: (error) =>
			error.message.includes("403") || error.message.includes("forbidden"),
		message: "You do not have permission to perform this action.",
	},
	{
		matches: (error) =>
			error.message.includes("404") || error.message.includes("not found"),
		message: "The requested resource was not found.",
	},
	{
		matches: (error) =>
			error.message.includes("500") || error.message.includes("server"),
		message:
			"A server error occurred. Our team has been notified. Please try again later.",
	},
];

export const getUserFriendlyErrorMessage = (error: unknown): string => {
	if (error instanceof Error) {
		// Check for specific error types
		const rule = FRIENDLY_ERROR_RULES.find(({ matches }) => matches(error));
		if (rule) {
			return rule.message;
		}

		// Return the error message if it looks user-friendly (no technical jargon)
		if (
			error.message.length < 100 &&
			!error.message.includes("undefined") &&
			!error.message.includes("null")
		) {
			return error.message;
		}
	}

	// Generic fallback
	return "An unexpected error occurred. Please try again or contact support if the problem persists.";
};

/**
 * Wraps async functions with error handling
 */
export const withErrorHandling = <T, Args extends unknown[]>(
	fn: (...args: Args) => Promise<T>,
	context?: ErrorContext,
) => {
	return async (...args: Args): Promise<T> => {
		try {
			return await fn(...args);
		} catch (error) {
			logError(error, context);
			throw error;
		}
	};
};

/**
 * Handle standard errors and return error message
 * @deprecated Use getUserFriendlyErrorMessage instead
 */
export const httpErrorHandler = (error: unknown): null | string => {
	// Handle standard errors; fall back to a generic message for anything else
	return error instanceof Error ? error.message : "Unknown error ...";
};

/**
 * Handle query errors from Response objects.
 * Returns null if the response is ok, or an error message string otherwise.
 */
export const handleQueryError = (res: Response): null | string => {
	if (res.ok) {
		return null;
	}

	switch (res.status) {
		case 401: {
			return "Please login.";
		}
		case 404: {
			return "Error: Resource not found (404)";
		}
		case 408: {
			return "Error: Request timeout";
		}
		case 500: {
			return `Error: ${res.statusText}`;
		}
		default: {
			return `Unknown error ${res.status}`;
		}
	}
};
