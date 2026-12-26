import type { FieldError } from "@types";

export type FieldMessages = {
	readonly error?: string;
	readonly info?: string;
	readonly warning?: string;
};

type FeedbackProps = {
	readonly compact?: boolean;
	readonly errors?: FieldError[];
	readonly isShowCounter?: boolean;
	readonly messages?: FieldMessages;
};

type FieldFeedback = {
	readonly counterId: string | undefined;
	readonly describedBy: string | undefined;
	readonly hasError: boolean;
	readonly message: string | undefined;
	readonly messageId: string | undefined;
	readonly tone: "error" | "info" | "warning";
};

/**
Falls back when the value is missing or empty, like `value || fallback`.
*/
const orNonEmpty = (
	value: string | undefined,
	fallback: string | undefined,
): string | undefined =>
	value === undefined || value === "" ? fallback : value;

/**
Adds the "* Required" hint to a required field that has no info message.
*/
export const withRequiredHint = (
	messages: FieldMessages | undefined,
	isRequired: boolean,
): FieldMessages => ({
	...messages,
	info: messages?.info ?? (isRequired ? "* Required" : undefined),
});

const getTone = (
	error: string | undefined,
	warning: string | undefined,
): FieldFeedback["tone"] => {
	if (error) return "error";
	return warning ? "warning" : "info";
};

export const getFieldFeedback = (
	{ compact, errors, isShowCounter, messages }: FeedbackProps,
	id?: string,
	description?: string,
): FieldFeedback => {
	const error = orNonEmpty(errors?.[0]?.message, messages?.error);
	const warning = error ? undefined : messages?.warning;
	const message = orNonEmpty(orNonEmpty(error, warning), messages?.info);
	const messageId = !compact && message && id ? `${id}-message` : undefined;
	const counterId =
		!compact && isShowCounter && id ? `${id}-counter` : undefined;

	return {
		counterId,
		describedBy:
			[description, messageId, counterId].filter(Boolean).join(" ") ||
			undefined,
		hasError: Boolean(error),
		message,
		messageId,
		tone: getTone(error, warning),
	};
};
