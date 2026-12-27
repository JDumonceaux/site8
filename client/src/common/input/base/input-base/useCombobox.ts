import { type JSX, type KeyboardEvent, useLayoutEffect, useState } from "react";
import type { InputDataListOption } from "./inputBaseTypes";

// Drawing thousands of options makes every keystroke slow.
const MAX_SHOWN_OPTIONS = 100;

const getListNote = (matchCount: number): string => {
	if (matchCount === 0) return "No matches";
	return matchCount > MAX_SHOWN_OPTIONS
		? `Showing the first ${MAX_SHOWN_OPTIONS}. Keep typing to narrow the list.`
		: "";
};

const getMatchingOptions = (
	options: readonly InputDataListOption[],
	inputValue: string,
): readonly InputDataListOption[] => {
	const searchValue = inputValue.trim().toLowerCase();
	return searchValue === ""
		? options
		: options.filter(({ value }) => value.toLowerCase().includes(searchValue));
};

/**
The option an arrow key moves to, wrapping around at both ends.
*/
const getNextIndex = (
	key: "ArrowDown" | "ArrowUp",
	previous: null | number,
	count: number,
): null | number => {
	if (count === 0) return null;
	if (key === "ArrowDown")
		return previous === null ? 0 : (previous + 1) % count;
	return previous === null ? count - 1 : (previous - 1 + count) % count;
};

type ComboboxOptions = {
	readonly data: readonly InputDataListOption[] | undefined;
	readonly inputValue: string;
	readonly isEnabled: boolean;
	readonly listboxId: string;
	readonly onSelect: (option: InputDataListOption) => void;
};

export type Combobox = {
	readonly activeIndex: null | number;
	readonly activeOptionId: string | undefined;
	readonly close: () => void;
	readonly handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
	/**
	Attributes that tie the input to its list, while there is one.
	*/
	readonly inputProps: Pick<
		JSX.IntrinsicElements["input"],
		"aria-autocomplete" | "aria-controls" | "aria-expanded"
	>;
	readonly isOpen: boolean;
	readonly listNote: string;
	readonly open: () => void;
	readonly options: readonly InputDataListOption[];
	readonly selectOption: (option: InputDataListOption) => void;
	readonly setActiveIndex: (index: null | number) => void;
};

/**
The suggestion list of a text input: which options match, which one is active
and how the keyboard moves through them.
*/
export const useCombobox = ({
	data = [],
	inputValue,
	isEnabled,
	listboxId,
	onSelect,
}: ComboboxOptions): Combobox => {
	const [isListOpen, setIsListOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState<null | number>(null);
	const isOpen = isEnabled && isListOpen;
	const matchingOptions = isEnabled ? getMatchingOptions(data, inputValue) : [];
	const options = matchingOptions.slice(0, MAX_SHOWN_OPTIONS);

	const close = (): void => {
		setIsListOpen(false);
		setActiveIndex(null);
	};

	const open = (): void => {
		if (!isEnabled) return;
		setIsListOpen(true);
		setActiveIndex(null);
	};

	const selectOption = (option: InputDataListOption): void => {
		onSelect(option);
		close();
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
		if (!isEnabled) return;

		switch (event.key) {
			case "ArrowDown":
			case "ArrowUp": {
				const { key } = event;
				event.preventDefault();
				setIsListOpen(true);
				setActiveIndex((previous) =>
					getNextIndex(key, previous, options.length),
				);

				break;
			}
			case "Enter": {
				if (!isOpen || activeIndex === null || activeIndex >= options.length) {
					break;
				}

				event.preventDefault();
				selectOption(options[activeIndex]);

				break;
			}
			case "Escape": {
				if (isOpen) {
					event.preventDefault();
					event.stopPropagation();
				}
				close();

				break;
			}
			// No default
		}
	};

	useLayoutEffect(() => {
		if (!isOpen || activeIndex === null) return;
		const optionId = `${listboxId}-option-${String(activeIndex)}`;
		document
			.querySelector(`#${CSS.escape(optionId)}`)
			?.scrollIntoView({ block: "nearest" });
	}, [activeIndex, isOpen, listboxId]);

	return {
		activeIndex,
		activeOptionId:
			isOpen && activeIndex !== null && Object.hasOwn(options, activeIndex)
				? `${listboxId}-option-${String(activeIndex)}`
				: undefined,
		close,
		handleKeyDown,
		inputProps: isEnabled
			? {
					"aria-autocomplete": "list",
					"aria-controls": listboxId,
					"aria-expanded": isOpen,
				}
			: {},
		isOpen,
		listNote: getListNote(matchingOptions.length),
		open,
		options,
		selectOption,
		setActiveIndex,
	};
};
