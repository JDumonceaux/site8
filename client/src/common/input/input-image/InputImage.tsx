import type { JSX } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

type InputImageProperties = Omit<
	InputBaseProperties,
	"autocapitalize" | "pattern" | "required" | "step" | "type" | "value"
> & {
	readonly type?: "image";
};

// Remove: 'autocapitalize', 'pattern', 'required', 'step', 'value'

// alt - image - alt attribute for the image type. Required for accessibility
// height - image - Vertical dimension of the image type
// src - image - Address of the image type
// width - image - Horizontal dimension (width) of the image type

const InputImage = ({
	type = "image",
	...rest
}: InputImageProperties): JSX.Element | null => (
	<InputBase type={type} {...rest} />
);
export default InputImage;
