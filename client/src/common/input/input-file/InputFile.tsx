import type { JSX } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

type InputFileProperties = Omit<
	InputBaseProperties,
	"autocapitalize" | "height" | "pattern" | "src" | "step" | "type" | "width"
> & {
	/**
  Always "file" for this input
  */
	type?: "file";
};

// Remove: 'autocapitalize', 'height', 'pattern', 'src', 'step', 'width'
// Valid: 'value'

// accept - file - Hint for expected file type in file upload controls
// capture - file - Media capture input method in file upload controls
//           microphone, video, or camera
// multiple - email, file - Boolean. Whether to allow multiple values

const InputFile = (properties: InputFileProperties): JSX.Element | null => {
	const { type = "file", ...rest } = properties;
	return <InputBase type={type} {...rest} />;
};
export default InputFile;
