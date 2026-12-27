import {
	type ChangeEvent,
	type InputHTMLAttributes,
	type JSX,
	type Ref,
	useImperativeHandle,
	useLayoutEffect,
	useRef,
} from "react";
import styled from "styled-components";
import FooterRow from "../base/footer-row/FooterRow";
import type { InputBaseProps } from "../base/input-base/InputBase";
import { selectionTargetStyles } from "../base/selection-control/selectionTargetStyles";
import { useSelectionField } from "../base/selection-control/useSelectionField";

type InputCheckboxProps = Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"name" | "onChange" | "readOnly" | "type"
> &
	Pick<
		InputBaseProps,
		"compact" | "errors" | "isError" | "isRequired" | "messages"
	> & {
		fieldName: string;
		/**
		A mixed selection; activating it selects the checkbox.
		*/
		indeterminate?: boolean;
		inputRef?: Ref<HTMLInputElement>;
		label: string;
		labelAlign?: "left" | "right";
		labelPlacement?: "left" | "right";
		labelWidth?: number;
		lineId: string;
		onChange: (
			lineId: string,
			fieldName: string,
			event: ChangeEvent<HTMLInputElement>,
		) => void;
		type?: "checkbox";
	};

const InputCheckbox = ({
	compact,
	disabled = false,
	errors,
	fieldName,
	id,
	indeterminate = false,
	inputRef,
	isError = false,
	isRequired = false,
	label,
	labelAlign = "left",
	labelPlacement = "right",
	labelWidth,
	lineId,
	messages,
	onChange,
	required = false,
	type = "checkbox",
	...rest
}: InputCheckboxProps): JSX.Element => {
	const checkboxRef = useRef<HTMLInputElement>(null);
	const wasIndeterminateRef = useRef(indeterminate);
	useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
		inputRef,
		() => checkboxRef.current,
		[],
	);
	// Runs after every render: a click clears the browser's mixed state, which
	// must come back when the parent keeps the checkbox indeterminate.
	useLayoutEffect(() => {
		const checkbox = checkboxRef.current;
		if (checkbox === null) return;
		checkbox.indeterminate = indeterminate;
		wasIndeterminateRef.current = indeterminate;
	});
	const { feedback, fieldMessages, inputId, isInvalid, isRequiredField } =
		useSelectionField({
			"aria-describedby": rest["aria-describedby"],
			"aria-invalid": rest["aria-invalid"],
			compact,
			errors,
			id,
			isError,
			isRequired,
			messages,
			required,
		});
	const text = label ? (
		<LabelText $labelAlign={labelAlign}>
			{label}
			{isRequiredField ? " *" : ""}
		</LabelText>
	) : null;

	return (
		<Wrapper $labelPlacement={labelPlacement}>
			<CheckboxLabel
				$isInvalid={isInvalid}
				$labelPlacement={labelPlacement}
				$labelWidth={labelWidth}
				htmlFor={inputId}
			>
				{labelPlacement === "left" ? text : null}
				<Target>
					<input
						{...rest}
						aria-describedby={feedback.describedBy}
						aria-invalid={isInvalid || rest["aria-invalid"]}
						disabled={disabled}
						id={inputId}
						name={fieldName}
						onChange={(event) => {
							const { currentTarget } = event;
							if (wasIndeterminateRef.current) currentTarget.checked = true;
							wasIndeterminateRef.current = false;
							onChange(lineId, fieldName, event);
						}}
						ref={checkboxRef}
						required={isRequiredField}
						type={type}
					/>
					<Box aria-hidden="true" />
				</Target>
				{labelPlacement === "right" ? text : null}
			</CheckboxLabel>
			{feedback.message ? (
				<FooterRow
					compact={compact}
					disabled={disabled}
					errors={errors}
					messageId={feedback.messageId}
					messages={fieldMessages}
				/>
			) : null}
		</Wrapper>
	);
};
export default InputCheckbox;

const Wrapper = styled.div<{ $labelPlacement: "left" | "right" }>`
	display: inline-flex;
	flex-direction: column;
	width: ${({ $labelPlacement }) => ($labelPlacement === "left" ? "100%" : "auto")};
`;

const LabelText = styled.span<{ $labelAlign: "left" | "right" }>`
	min-width: 0;
	font-size: var(--md-sys-typescale-body-medium-size);
	line-height: 1.25rem;
	text-align: ${({ $labelAlign }) => $labelAlign};
	overflow-wrap: anywhere;
`;

const CheckboxLabel = styled.label<{
	$isInvalid: boolean;
	$labelPlacement: "left" | "right";
	$labelWidth?: number;
}>`
	--checkbox-selected: ${({ $isInvalid }) =>
		$isInvalid ? "var(--md-sys-color-error)" : "var(--md-sys-color-primary)"};
	--checkbox-icon: ${({ $isInvalid }) =>
		$isInvalid
			? "var(--md-sys-color-on-error)"
			: "var(--md-sys-color-on-primary)"};
	--checkbox-outline: ${({ $isInvalid }) =>
		$isInvalid
			? "var(--md-sys-color-error)"
			: "var(--md-sys-color-on-surface-variant)"};
	--checkbox-layer: ${({ $isInvalid }) =>
		$isInvalid
			? "var(--md-sys-color-error)"
			: "var(--md-sys-color-on-surface)"};
	display: ${({ $labelPlacement }) => ($labelPlacement === "left" ? "grid" : "inline-flex")};
	grid-template-columns: ${({ $labelWidth }) =>
		$labelWidth === undefined
			? "max-content minmax(48px, 1fr)"
			: `${$labelWidth}px minmax(48px, 1fr)`};
	align-items: center;
	width: ${({ $labelPlacement }) => ($labelPlacement === "left" ? "100%" : "auto")};
	min-height: 48px;
	color: var(--md-sys-color-on-surface);
	font-family: inherit;
	cursor: pointer;

	&:has(input:checked, input:indeterminate) {
		--checkbox-layer: var(--checkbox-selected);
	}

	&:has(input:disabled) {
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
		cursor: not-allowed;
	}
`;

const Target = styled.span`
	${selectionTargetStyles}
	&::before { background: var(--checkbox-layer); }

	label:hover &:not(:has(input:disabled))::before {
		opacity: 0.08;
		transform: scale(1);
	}

	&:has(input:focus-visible):not(:has(input:disabled))::before {
		opacity: 0.1;
		transform: scale(1);
	}

	label:active &:not(:has(input:disabled))::before {
		opacity: 0.1;
		transform: scale(1);
		background: var(--checkbox-selected);
		animation: checkbox-press 225ms var(--md-sys-motion-easing-standard);
	}

	label:active &:has(input:checked, input:indeterminate):not(:has(input:disabled))::before {
		background: var(--md-sys-color-on-surface);
	}

	label:has(input[aria-invalid="true"]):active &::before {
		background: var(--md-sys-color-error);
	}

	&:has(input:focus-visible) {
		outline: 3px solid var(--md-sys-color-secondary);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		&::before { transition: none; animation: none; }
	}

	@keyframes checkbox-press {
		from { transform: scale(0.4); }
		to { transform: scale(1); }
	}

	@media (forced-colors: active) {
		&::before { display: none; }
		&:has(input:focus-visible) { outline-color: Highlight; }
	}
`;

const Box = styled.span`
	position: relative;
	box-sizing: border-box;
	width: 18px;
	height: 18px;
	border: 2px solid var(--checkbox-outline);
	border-radius: 2px;
	transition: background-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		border-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);

	&::before {
		position: absolute;
		inset: 0;
		background: var(--checkbox-icon);
		clip-path: polygon(14% 44%, 0 59%, 40% 100%, 100% 20%, 84% 6%, 37% 62%);
		content: "";
		transform: scale(0);
		transition: transform var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}

	label:hover input:not(:disabled) + &,
	input:focus-visible + & {
		border-color: var(--checkbox-layer);
	}

	input:checked + &, input:indeterminate + & {
		border-color: var(--checkbox-selected);
		background: var(--checkbox-selected);
	}

	input:checked + &::before, input:indeterminate + &::before {
		transform: scale(1);
	}

	input:indeterminate + &::before {
		clip-path: inset(42% 7%);
	}

	input:disabled + & {
		border-color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
	}

	input:disabled:checked + &, input:disabled:indeterminate + & {
		border-color: transparent;
		background: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
	}

	input:disabled + &::before {
		background: var(--md-sys-color-surface);
	}

	@media (prefers-reduced-motion: reduce) {
		&, &::before { transition: none; }
	}

	@media (forced-colors: active) {
		forced-color-adjust: none;
		border-color: CanvasText;
		label:hover input:not(:disabled) + &, input:focus-visible + & {
			border-color: CanvasText;
		}
		input:checked + &, input:indeterminate + & {
			border-color: Highlight;
			background: Highlight;
		}
		&::before { background: HighlightText; }
		input:disabled + & { border-color: GrayText; }
		input:disabled:checked + &, input:disabled:indeterminate + & {
			background: GrayText;
		}
		input:disabled + &::before { background: Canvas; }
	}
`;
