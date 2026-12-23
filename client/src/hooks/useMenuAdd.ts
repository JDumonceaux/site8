import { REQUIRED_FIELD, ServiceUrl } from "@lib/utils/constants";
import {
	getFieldErrors as getErrors,
	safeParse,
} from "@lib/utils/schemaHelper";
import type { ActionResult, MenuAdd } from "@types";
import { type ChangeEvent, useActionState, useState } from "react";
import type { BaseIssue } from "valibot";
import * as v from "valibot";
import { useApiRequest } from "./api/useApiRequest";

// Validation schema
const pageSchema = v.object({
	name: v.pipe(v.string(), v.minLength(1, REQUIRED_FIELD)),
	parent: v.pipe(v.string(), v.minLength(1, REQUIRED_FIELD)),
	seq: v.pipe(v.string(), v.minLength(1, REQUIRED_FIELD)),
	sortby: v.pipe(v.string(), v.minLength(1, REQUIRED_FIELD)),
	type: v.pipe(v.string(), v.minLength(1, REQUIRED_FIELD)),
});

type FormType = v.InferOutput<typeof pageSchema>;

// Default form values
const initialFormValues: FormType = {
	name: "",
	parent: "",
	seq: "0",
	sortby: "name",
	type: "menu",
};

const useMenuAdd = () => {
	type FormKeys = keyof FormType;

	const { error, isLoading, putData } = useApiRequest<MenuAdd>();

	const [formValues, setFormValues] = useState(initialFormValues);
	const [errors, setErrors] = useState<BaseIssue<unknown>[] | null>(null);
	const [isSaved, setIsSaved] = useState(true);

	const setFieldValue = (fieldName: FormKeys, value: string): void => {
		setFormValues((prev) => ({ ...prev, [fieldName]: value }));
	};

	const getFieldValue = (fieldName: FormKeys): string => formValues[fieldName];

	const getFieldErrors = (fieldName: FormKeys) => getErrors(errors, fieldName);

	const hasError = (fieldName: FormKeys): boolean =>
		getFieldErrors(fieldName) != null;

	const isFormValid = (): boolean => {
		const result = safeParse(pageSchema, formValues);
		setErrors(result.error ?? null);
		return result.success;
	};

	const getUpdates = (): MenuAdd => ({
		id: 0,
		name: formValues.name,
		parentItems: [
			{
				// eslint-disable-next-line unicorn/prefer-number-coercion -- parseInt keeps lenient form parsing ("" -> NaN, "12abc" -> 12); Number() would change results
				id: Number.parseInt(formValues.parent, 10),
				// eslint-disable-next-line unicorn/prefer-number-coercion -- parseInt keeps lenient form parsing ("" -> NaN, "12abc" -> 12); Number() would change results
				seq: Number.parseInt(formValues.seq, 10),
				sortby: formValues.sortby,
			},
		],
		to: formValues.name.toLowerCase().replaceAll(" ", "-"),
		type: formValues.type,
	});

	const isSubmitSuccessful = async (): Promise<boolean> => {
		const data = getUpdates();
		const result = await putData(ServiceUrl.ENDPOINT_MENUS, data);
		setIsSaved(result != null);
		return result != null;
	};

	// Action function for useActionState
	const submitAction = async (
		_prevState: ActionResult,
		_formData: FormData,
	): Promise<ActionResult> => {
		try {
			// Validate form
			const validationResult = safeParse(pageSchema, formValues);
			if (!validationResult.success) {
				setErrors(validationResult.error ?? null);
				return {
					message: "Validation failed. Please check the form fields.",
					success: false,
				};
			}

			const data = getUpdates();
			const result = await putData(ServiceUrl.ENDPOINT_MENUS, data);

			if (result == null) {
				setIsSaved(false);
				return {
					message: "Failed to add menu",
					success: false,
				};
			}

			setIsSaved(true);
			return {
				message: "Menu added successfully",
				success: true,
			};
		} catch (error_: unknown) {
			setIsSaved(false);
			const errorMessage =
				error_ instanceof Error
					? `Error adding menu: ${error_.message}`
					: "An unexpected error occurred";
			return {
				message: errorMessage,
				success: false,
			};
		}
	};

	const [actionState, formAction, isPending] = useActionState<
		ActionResult,
		FormData
	>(submitAction, {});

	const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
		const { name, value } = e.target;
		setFieldValue(name as FormKeys, value);
	};

	const getStandardInputTextAttributes = (fieldName: FormKeys) => ({
		errorText: getFieldErrors(fieldName),
		hasError: hasError(fieldName),
		id: fieldName,
		value: getFieldValue(fieldName),
	});

	const clearForm = (): void => {
		setFormValues(initialFormValues);
	};

	return {
		actionState,
		clearForm,
		error,
		formAction,
		formValues,
		getFieldValue,
		getStandardInputTextAttributes,
		handleInputChange,
		isLoading,
		isPending,
		isSaved,
		pageSchema,
		setFieldValue,
		setFormValues,
		submitForm: isSubmitSuccessful,
		validateForm: isFormValid,
	};
};

export default useMenuAdd;
