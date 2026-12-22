import type { JSX } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

// Remove: 'autocapitalize', 'height', 'multiple', 'pattern', 'src', 'width'
// Valid: 'value'
type InputDateProps = Omit<
	InputBaseProperties,
	| "autocapitalize"
	| "height"
	| "multiple"
	| "pattern"
	| "src"
	| "type"
	| "width"
> & {
	/**
  Supported HTML5 date/time input types
  */
	type?: "date" | "datetime-local" | "month" | "time" | "week";
};

/**
Date/time input wrapper
*/
const InputDate = ({ type = "date", ...rest }: InputDateProps): JSX.Element => {
	return <InputBase type={type} {...rest} />;
};
export default InputDate;
