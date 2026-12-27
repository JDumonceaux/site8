import { getKnownErrorMessage } from "@lib/utils/errorHandler";
import * as v from "valibot";
import { ApiError } from "./types";

const ErrorBodySchema = v.object({
	error: v.pipe(v.string(), v.trim(), v.nonEmpty()),
});

/**
The server's own explanation of a request it refused. Only 4xx explanations are
written for users: a 500 can carry internal details, such as SQL errors.
*/
export const getServerReason = (
	status: number,
	body: unknown,
): string | undefined => {
	if (status < 400 || status >= 500) return undefined;
	const result = v.safeParse(ErrorBodySchema, body);
	return result.success ? result.output.error : undefined;
};

/**
Adds the server's reason to a failure message, or the hint when it gave none.
*/
export const withServerReason = (
	message: string,
	error: unknown,
	hint?: string,
): string => {
	const reason =
		error instanceof ApiError
			? getServerReason(error.status, error.body)
			: undefined;
	const detail = reason ?? hint;
	return detail === undefined ? message : `${message} ${detail}`;
};

/**
Explains why something could not be loaded: the server's reason, otherwise a
timeout, a connection failure or a server error.
*/
export const describeLoadError = (
	message: string,
	error: unknown,
	hint?: string,
): string =>
	withServerReason(message, error, getKnownErrorMessage(error) ?? hint);

/**
Explains on its own why a request failed: the server's reason, otherwise a
timeout, a connection failure or a server error, otherwise the error's message.
*/
export const describeRequestError = (error: unknown): string => {
	const reason =
		error instanceof ApiError
			? getServerReason(error.status, error.body)
			: undefined;
	if (reason !== undefined) return reason;
	return (
		getKnownErrorMessage(error) ??
		(error instanceof Error ? error.message : String(error))
	);
};

/**
The same failure, with a message that can be shown to the user.
*/
export const toReadableError = (error: unknown): Error =>
	new Error(describeRequestError(error), { cause: error });
