import Message from "@common/messages/Message";
import type { JSX } from "react";

type FormMessageProps = {
	readonly isError?: boolean;
	readonly text?: string;
};

/**
The result of submitting a form, announced to screen readers.
*/
const FormMessage = ({
	isError = false,
	text,
}: FormMessageProps): JSX.Element | null => {
	if (!text) return null;

	return isError ? (
		<div role="alert">
			<Message text={text} tone="error" />
		</div>
	) : (
		<output>
			<Message text={text} />
		</output>
	);
};

export default FormMessage;
