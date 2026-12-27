type ClearableField = {
	readonly hasValue: boolean;
	readonly isClearable: boolean | undefined;
	readonly isDisabled: boolean | undefined;
	readonly isReadOnly: boolean | undefined;
};

/**
Whether the field has a value to clear and lets the user change it.
*/
export const canClear = ({
	hasValue,
	isClearable = false,
	isDisabled = false,
	isReadOnly = false,
}: ClearableField): boolean =>
	isClearable && hasValue && !isDisabled && !isReadOnly;
