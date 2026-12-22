import { SearchIcon } from "@common/icons";
import useGetId from "@hooks/useGetId";
import type { JSX, KeyboardEvent } from "react";
import styled from "styled-components";
import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

// Remove: 'height', 'src', 'step', 'width'
// Valid: pattern, value

type InputSearchProps = Omit<
	InputBaseProperties,
	| "height"
	| "labelAlign"
	| "labelPlacement"
	| "labelWidth"
	| "src"
	| "step"
	| "type"
	| "width"
> & {
	readonly onSearch?: () => void;
	readonly type?: "text";
};

/**
Text input optimized for search usage
*/
const InputSearch = ({
	disabled = false,
	endAdornment,
	id,
	onKeyDown,
	onSearch,
	startAdornment,
	startAdornmentProps,
	type = "text",
	...rest
}: InputSearchProps): JSX.Element | null => {
	const currentId = useGetId(id);
	const startAdornmentId = startAdornmentProps?.id ?? `${currentId}-prefix`;
	const describedBy = [
		rest["aria-describedby"],
		typeof startAdornment === "string" ? startAdornmentId : undefined,
	]
		.filter(Boolean)
		.join(" ");
	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
		if (onSearch && event.key === "Enter") {
			event.preventDefault();
			onSearch();
		}

		onKeyDown?.(event);
	};

	return (
		<InputBase
			{...rest}
			aria-describedby={describedBy || undefined}
			aria-label={
				rest["aria-label"] ??
				(rest.label || rest["aria-labelledby"] ? undefined : "Search")
			}
			disabled={disabled}
			endAdornment={endAdornment}
			id={currentId}
			isSearchBar={true}
			onKeyDown={handleKeyDown}
			startAdornment={
				<>
					{onSearch ? (
						<SearchButton
							aria-label="Find record"
							disabled={disabled}
							onClick={onSearch}
							type="button"
						>
							<SearchIcon isAriaHidden={true} />
						</SearchButton>
					) : (
						<SearchAdornment aria-hidden={true}>
							<SearchIcon isAriaHidden={true} />
						</SearchAdornment>
					)}
					{startAdornment}
				</>
			}
			startAdornmentProps={{
				...startAdornmentProps,
				id: startAdornmentId,
				style: { marginInlineStart: 4, ...startAdornmentProps?.style },
			}}
			type={type}
		/>
	);
};
export default InputSearch;

const SearchButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  padding: 0;
  background-color: transparent;
  color: var(--md-sys-color-on-surface);
  border: none;
  border-radius: 50%;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent);
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

const SearchAdornment = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
`;
