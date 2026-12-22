import useGetId from "@hooks/useGetId";
import type { InputHTMLAttributes } from "react";
import {
	getFieldFeedback,
	withRequiredHint,
} from "../footer-row/fieldFeedback";
import type { InputBaseProps } from "../input-base/InputBase";

type SelectionFieldOptions = Pick<
	InputBaseProps,
	"compact" | "errors" | "isError" | "isRequired" | "messages"
> &
	Pick<
		InputHTMLAttributes<HTMLInputElement>,
		"aria-describedby" | "aria-invalid" | "id" | "required"
	>;

/**
Resolves the ID, required state and validation feedback of a checkbox or radio.
*/
export const useSelectionField = ({
	"aria-describedby": ariaDescribedBy,
	"aria-invalid": ariaInvalid,
	compact,
	errors,
	id,
	isError = false,
	isRequired = false,
	messages,
	required = false,
}: SelectionFieldOptions) => {
	const inputId = useGetId(id);
	const isRequiredField = required || isRequired;
	const fieldMessages = withRequiredHint(messages, isRequiredField);
	const feedback = getFieldFeedback(
		{ compact, errors, messages: fieldMessages },
		inputId,
		ariaDescribedBy,
	);
	const isInvalid =
		isError ||
		feedback.hasError ||
		ariaInvalid === true ||
		ariaInvalid === "true";

	return { feedback, fieldMessages, inputId, isInvalid, isRequiredField };
};
