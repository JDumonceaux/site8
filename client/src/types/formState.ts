import type { FieldErrors } from "./fieldErrors";

export type FormState<T> = {
	fieldData: T;
	fields?: Record<string, FieldErrors>;
	message?: string;
};
