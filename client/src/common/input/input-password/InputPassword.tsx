import IconButton from "@common/button/icon-button/IconButton";
import { IconVisibility, IconVisibilityOff } from "@common/icons";
import { type JSX, useState } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

type Properties = {
	readonly autoComplete?: "current-password" | "new-password" | "off";
	readonly type?: "password";
} & Omit<
	InputBaseProperties,
	| "autoComplete"
	| "height"
	| "labelAlign"
	| "labelPlacement"
	| "labelWidth"
	| "max"
	| "min"
	| "mozactionhint"
	| "src"
	| "step"
	| "type"
	| "width"
>;

/**
A password field with a button that shows or hides the value.
*/
const InputPassword = ({
	autoComplete = "current-password",
	endAdornment,
	...rest
}: Properties): JSX.Element | null => {
	const [isVisible, setIsVisible] = useState(false);

	return (
		<InputBase
			autoComplete={autoComplete}
			type={isVisible ? "text" : "password"}
			{...rest}
			endAdornment={
				<>
					<IconButton
						aria-label={isVisible ? "Hide password" : "Show password"}
						aria-pressed={isVisible}
						onClick={() => {
							setIsVisible((visible) => !visible);
						}}
						size="xs"
					>
						{isVisible ? (
							<IconVisibilityOff isAriaHidden={true} />
						) : (
							<IconVisibility isAriaHidden={true} />
						)}
					</IconButton>
					{endAdornment}
				</>
			}
		/>
	);
};
export default InputPassword;
