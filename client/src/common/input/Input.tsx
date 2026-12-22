import type { JSX } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "./base/input-base/InputBase";
import InputCheckbox from "./input-checkbox/InputCheckbox";
import InputDate from "./input-date/InputDate";
import InputEmail from "./input-email/InputEmail";
import InputFile from "./input-file/InputFile";
import InputHidden from "./input-hidden/InputHidden";
import InputImage from "./input-image/InputImage";
import InputNumber from "./input-number/InputNumber";
import InputPassword from "./input-password/InputPassword";
import InputRadio from "./input-radio/InputRadio";
import InputSearch from "./input-search/InputSearch";
import InputSelect from "./input-select/InputSelect";
import InputText from "./input-text/InputText";
import TextArea from "./text-area/TextArea";

type InputComponent = ((
	properties: InputBaseProperties,
) => JSX.Element | null) & {
	Checkbox: typeof InputCheckbox;
	Date: typeof InputDate;
	Email: typeof InputEmail;
	File: typeof InputFile;
	Hidden: typeof InputHidden;
	Image: typeof InputImage;
	Number: typeof InputNumber;
	Password: typeof InputPassword;
	Radio: typeof InputRadio;
	Search: typeof InputSearch;
	Select: typeof InputSelect;
	Text: typeof InputText;
	TextArea: typeof TextArea;
};

const Input: InputComponent = (
	properties: InputBaseProperties,
): JSX.Element | null => <InputBase {...properties} />;

Input.Checkbox = InputCheckbox;
Input.Date = InputDate;
Input.Email = InputEmail;
Input.File = InputFile;
Input.Hidden = InputHidden;
Input.Image = InputImage;
Input.Number = InputNumber;
Input.Password = InputPassword;
Input.Radio = InputRadio;
Input.Search = InputSearch;
Input.Select = InputSelect;
Input.Text = InputText;
Input.TextArea = TextArea;

export default Input;
