import { safeParse, type ValidationIssues } from "@lib/utils/schemaHelper";
import { type BaseIssue, type BaseSchema, flatten } from "valibot";

const formatValidationErrors = (
	issues: ValidationIssues,
): Record<string, string> => {
	const flattened = flatten(issues);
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
	type SimpleFormState = {
		errors?: Record<string, string>;
		isError?: boolean;
		message?: string;
	};

	return async (
		_prevState: unknown,
		formData: FormData,
	): Promise<SimpleFormState> => {
		const data = Object.fromEntries(formData);

		const result = safeParse<TOutput>(schema, data);
		if (!result.success || !result.data) {
			return {
				errors: result.error ? formatValidationErrors(result.error) : {},
				isError: true,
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
				isError: true,
				message: error instanceof Error ? error.message : "Operation failed",
			};
		}
	};
};
