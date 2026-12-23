import { safeParse } from "@lib/utils/schemaHelper";
import { type BaseIssue, type BaseSchema, flatten } from "valibot";

export type SimpleFormState = {
	errors?: Record<string, string>;
	message?: string;
};

export const formatValidationErrors = (
	issues: BaseIssue<unknown>[],
): Record<string, string> => {
	if (issues.length === 0) return {};

	const flattened = flatten(
		issues as [BaseIssue<unknown>, ...BaseIssue<unknown>[]],
	);
	const result: Record<string, string> = {};
	const entries = Object.entries(flattened.nested ?? {});
	for (const [key, value] of entries) {
		if (!value || value.length === 0) continue;
		const [firstError] = value;
		result[key] = firstError;
	}
	return result;
};

export const createFormAction = <TInput, TOutput>(
	schema: BaseSchema<TInput, TOutput, BaseIssue<unknown>>,
	authFn: (data: TOutput) => Promise<void>,
	successMessage = "Success",
) => {
	return async (
		_prevState: unknown,
		formData: FormData,
	): Promise<SimpleFormState> => {
		const data = Object.fromEntries(formData);

		const result = safeParse<TOutput>(schema, data);
		if (!result.success || !result.data) {
			return {
				errors: result.error ? formatValidationErrors(result.error) : {},
				message: "Validation failed",
			};
		}

		try {
			await authFn(result.data);
			return {
				message: successMessage,
			};
		} catch (error) {
			return {
				message: error instanceof Error ? error.message : "Operation failed",
			};
		}
	};
};
