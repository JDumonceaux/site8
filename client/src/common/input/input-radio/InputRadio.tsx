import type { InputHTMLAttributes, JSX, ReactNode, Ref } from "react";
import styled from "styled-components";
import FooterRow from "../base/footer-row/FooterRow";
import type { InputBaseProps } from "../base/input-base/InputBase";
import { selectionTargetStyles } from "../base/selection-control/selectionTargetStyles";
import { useSelectionField } from "../base/selection-control/useSelectionField";

export type InputRadioProps = Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"type"
> &
	Pick<
		InputBaseProps,
		"compact" | "errors" | "isError" | "isRequired" | "messages"
	> & {
		readonly inputRef?: Ref<HTMLInputElement>;
		readonly label?: ReactNode;
		readonly type?: "radio";
	};

const InputRadio = ({
	compact,
	disabled = false,
	errors,
	id,
	inputRef,
	isError = false,
	isRequired = false,
	label,
	messages,
	required = false,
	type = "radio",
	...rest
}: InputRadioProps): JSX.Element => {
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
	const control = (
		<Target>
			<input
				{...rest}
				aria-describedby={feedback.describedBy}
				aria-invalid={isInvalid || rest["aria-invalid"]}
				disabled={disabled}
				id={inputId}
				ref={inputRef}
				required={isRequiredField}
				type={type}
			/>
			<Icon aria-hidden="true" />
		</Target>
	);
	const hasLabel =
		label !== undefined && label !== null && typeof label !== "boolean";
	return (
		<Wrapper>
			{hasLabel ? (
				<RadioLabel htmlFor={inputId}>
					{control}
					<LabelText>
						{label}
						{isRequiredField ? " *" : ""}
					</LabelText>
				</RadioLabel>
			) : (
				control
			)}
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
export default InputRadio;

const Wrapper = styled.div`
	display: inline-flex;
	flex-direction: column;
	max-width: 100%;
`;

const RadioLabel = styled.label`
	display: inline-flex;
	align-items: center;
	width: 100%;
	min-height: 48px;
	color: var(--md-sys-color-on-surface);
	font-family: inherit;
	cursor: pointer;

	&:has(input:disabled) {
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
		cursor: not-allowed;
	}
`;

const LabelText = styled.span`
	min-width: 0;
	font-size: var(--md-sys-typescale-body-medium-size);
	line-height: 1.25rem;
	overflow-wrap: anywhere;
`;

const Target = styled.span`
	${selectionTargetStyles}
	cursor: pointer;

	&:has(input:disabled) { cursor: not-allowed; }

	&::before { background: var(--md-sys-color-on-surface); }
	&:has(input:checked)::before { background: var(--md-sys-color-primary); }

	&:hover:not(:has(input:disabled))::before,
	label:hover &:not(:has(input:disabled))::before {
		opacity: 0.08;
		transform: scale(1);
	}
	&:has(input:focus-visible):not(:has(input:disabled))::before {
		opacity: 0.1;
		transform: scale(1);
	}
	&:active:not(:has(input:disabled))::before,
	label:active &:not(:has(input:disabled))::before {
		background: var(--md-sys-color-primary);
		opacity: 0.1;
		transform: scale(1);
		animation: radio-press 225ms var(--md-sys-motion-easing-standard);
	}
	&:active:has(input:checked):not(:has(input:disabled))::before,
	label:active &:has(input:checked):not(:has(input:disabled))::before {
		background: var(--md-sys-color-on-surface);
	}
	&:has(input:focus-visible) {
		outline: 3px solid var(--md-sys-color-secondary);
		outline-offset: 2px;
	}
	@keyframes radio-press {
		from { transform: scale(0.4); }
		to { transform: scale(1); }
	}
	@media (prefers-reduced-motion: reduce) {
		&::before { transition: none; animation: none; }
	}
	@media (forced-colors: active) {
		&::before { display: none; }
		&:has(input:focus-visible) { outline-color: Highlight; }
	}
`;

const Icon = styled.span`
	position: relative;
	box-sizing: border-box;
	width: 20px;
	height: 20px;
	border: 2px solid currentColor;
	border-radius: 50%;
	color: var(--md-sys-color-on-surface-variant);
	transition: color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);

	&::before {
		position: absolute;
		inset: 3px;
		border-radius: 50%;
		background: currentColor;
		content: "";
		transform: scale(0);
		transition: transform var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}
	input:checked + & { color: var(--md-sys-color-primary); }
	input:checked + &::before { transform: scale(1); }
	label:hover input:not(:checked):not(:disabled) + &,
	input:hover:not(:checked):not(:disabled) + &,
	input:focus-visible:not(:checked):not(:disabled) + &,
	input:active:not(:checked):not(:disabled) + & {
		color: var(--md-sys-color-on-surface);
	}
	input:disabled + & {
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
	}
	@media (prefers-reduced-motion: reduce) {
		&, &::before { transition: none; }
	}
	@media (forced-colors: active) {
		forced-color-adjust: none;
		color: CanvasText;
		label:hover input:not(:checked):not(:disabled) + &,
		input:hover:not(:checked):not(:disabled) + &,
		input:focus-visible:not(:checked):not(:disabled) + &,
		input:active:not(:checked):not(:disabled) + & { color: CanvasText; }
		input:checked + & { color: Highlight; }
		input:disabled + & { color: GrayText; }
	}
`;
