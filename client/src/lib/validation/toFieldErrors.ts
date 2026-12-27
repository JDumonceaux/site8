import type { FieldError } from "@types";

/**
Turns a field's error text into the list the inputs show.
*/
export const toFieldErrors = (
	error: string | undefined,
): FieldError[] | undefined => {
	return error ? [{ message: error }] : undefined;
};
