import type { JSX } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

type InputHiddenProperties = Omit<
	InputBaseProperties,
	"autocapitalize" | "height" | "pattern" | "src" | "step" | "type" | "width"
> & {
	/**
  Always "password" for this input
  */
	type?: "password";
};

// Remove: 'autocapitalize', 'height', 'pattern', 'src', 'step', 'width'
// Valid: 'value'

const InputHidden = ({
	type = "password",
	...rest
}: InputHiddenProperties): JSX.Element | null => (
	<InputBase type={type} {...rest} />
);
export default InputHidden;
