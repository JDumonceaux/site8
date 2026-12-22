import type { JSX, ReactNode } from "react";
import { useFormStatus } from "react-dom";

import Button from "./Button";
import type { Variant } from "./buttonVariants";

type SubmitButtonProps = {
	readonly children?: ReactNode;
	readonly id?: string;
	readonly isDisabled?: boolean;
	readonly loadingText?: string;
	readonly variant?: Variant;
};

/**
A form's submit button. It is disabled, and shows the loading text, while the
form's action is pending.
*/
const SubmitButton = ({
	children = "Submit",
	id,
	isDisabled = false,
	loadingText = "Processing",
	variant = "primary",
}: SubmitButtonProps): JSX.Element => {
	const { pending } = useFormStatus();

	return (
		<Button
			aria-busy={pending}
			disabled={isDisabled || pending}
			id={id}
			type="submit"
			variant={variant}
		>
			{pending ? loadingText : children}
		</Button>
	);
};

export default SubmitButton;
