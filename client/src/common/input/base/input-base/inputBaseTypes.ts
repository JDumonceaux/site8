import type { KeyValue } from "@types";
import type { ChangeEvent, JSX, Ref } from "react";
import type { TextFieldVariant } from "../field-wrapper/TextFieldWrapper";

// name stays: forms that read FormData (the auth pages) need it.
export type InputRootProperties = Omit<
	JSX.IntrinsicElements["input"],
	"accessKey" | "autoCorrect" | "id" | "onChange" | "type" | "value"
>;

export type InputDataListOption = KeyValue & {
	readonly detail?: string;
	readonly displayValue?: string;
};

export type InputAddProperties = {
	readonly allowedCharacters?: RegExp;
	readonly dataList?: {
		readonly data?: InputDataListOption[];
		readonly id: string;
		readonly onSelect?: (option: InputDataListOption) => void;
	};
	readonly defaultValue?: number | string;
	readonly inputRef?: Ref<HTMLInputElement>;
	readonly isAlert?: boolean;
	readonly isClearable?: boolean;
	readonly isError?: boolean;
	readonly isPathStyle?: boolean;
	readonly isSearchBar?: boolean;
	readonly labelAlign?: "left" | "right";
	readonly labelPlacement?: "left" | "top";
	readonly labelWidth?: number;
	readonly onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
	readonly readOnlyText?: string;
	readonly type: JSX.IntrinsicElements["input"]["type"];
	readonly value?: number | string;
	readonly variant?: TextFieldVariant;
};
