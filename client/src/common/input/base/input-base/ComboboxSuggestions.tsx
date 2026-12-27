import type { JSX } from "react";
import {
	ComboboxEmpty,
	ComboboxList,
	ComboboxOption,
	ComboboxOptionDetail,
	ComboboxOptionValue,
} from "./InputBaseLayout";
import type { Combobox } from "./useCombobox";

// The top layer keeps scrolling dialogs from clipping the list. Its anchor is
// the whole input row, so the list also spans any adornments.
const showSuggestions = (list: HTMLUListElement | null): void => {
	list?.showPopover({
		source: list.parentElement?.parentElement ?? undefined,
	});
};

type ComboboxSuggestionsProps = {
	readonly combobox: Combobox;
	readonly id: string;
	readonly inputAriaLabel: string | undefined;
	readonly inputLabel: string | undefined;
};

const ComboboxSuggestions = ({
	combobox,
	id,
	inputAriaLabel = "Text",
	inputLabel = inputAriaLabel,
}: ComboboxSuggestionsProps): JSX.Element | null => {
	const {
		activeIndex,
		isOpen,
		listNote,
		options,
		selectOption,
		setActiveIndex,
	} = combobox;

	return isOpen ? (
		<ComboboxList
			aria-label={`${inputLabel} suggestions`}
			id={id}
			popover="manual"
			ref={showSuggestions}
			role="listbox"
		>
			{options.map((option, index) => {
				const { detail, displayValue, key, value } = option;
				const isActive = activeIndex === index;

				return (
					<ComboboxOption
						$isActive={isActive}
						aria-selected={isActive}
						id={`${id}-option-${String(index)}`}
						key={key}
						onClick={() => {
							selectOption(option);
						}}
						onKeyDown={(event) => {
							if (!(event.key === "Enter" || event.key === " ")) {
								return;
							}

							event.preventDefault();
							selectOption(option);
						}}
						onMouseDown={(event) => {
							event.preventDefault();
						}}
						onMouseEnter={() => {
							setActiveIndex(index);
						}}
						onMouseLeave={() => {
							setActiveIndex(null);
						}}
						role="option"
						tabIndex={-1}
					>
						<ComboboxOptionValue>{displayValue ?? value}</ComboboxOptionValue>
						{detail ? (
							<ComboboxOptionDetail>{detail}</ComboboxOptionDetail>
						) : null}
					</ComboboxOption>
				);
			})}
			{listNote ? (
				<ComboboxEmpty aria-disabled={true} role="option">
					{listNote}
				</ComboboxEmpty>
			) : null}
		</ComboboxList>
	) : null;
};

export default ComboboxSuggestions;
