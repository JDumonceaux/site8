import {
	type BaseIssue,
	type BaseSchema,
	safeParse as valibotSafeParse,
} from "valibot";

/**
The issues of a failed parse, of which there is always at least one.
*/
export type ValidationIssues = [BaseIssue<unknown>, ...BaseIssue<unknown>[]];

type SafeParseProps<T> = {
	data: null | T;
	error: null | ValidationIssues;
	success: boolean;
};

/**
 * Safely parses input data using the provided valibot schema.
 *
 * @template T - The type inferred from the schema.
 * @param schema - The valibot schema used for validation.
 * @param inputData - The input data to validate.
 * @returns An object containing the parsed data, any validation error, and a success flag.
 */
export const safeParse = <T>(
	schema: BaseSchema<unknown, T, BaseIssue<unknown>>,
	inputData: unknown,
): SafeParseProps<T> => {
	const result = valibotSafeParse(schema, inputData);
	if (result.success) {
		return {
			data: result.output,
			error: null,
			success: true,
		};
	}

	return {
		data: null,
		error: result.issues,
		success: false,
	};
};

/**
 * Finds the first error message for a field in a Valibot issues array.
 *
 * @param errors - The array of `BaseIssue` from a failed `safeParse`, or null
 * @param fieldName - The field key to filter errors for
 * @returns the message, or undefined when the field is valid
 */
export const getFieldError = (
	errors: BaseIssue<unknown>[] | null,
	fieldName: string,
): string | undefined =>
	errors?.find((issue) => {
		const first = issue.path?.[0];
		return (
			typeof first === "object" && "key" in first && first.key === fieldName
		);
	})?.message;
