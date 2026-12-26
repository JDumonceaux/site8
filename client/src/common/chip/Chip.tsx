import { highContrastContainer } from "@common/highContrastContainer";
import { CloseIcon } from "@common/icons";
import type { HTMLAttributes, JSX, KeyboardEvent, ReactNode } from "react";
import styled from "styled-components";
import { removeChip } from "./removeChip";

type ChipAppearance = "elevated" | "outlined";

type ChipBaseProps = {
	readonly appearance?: ChipAppearance;
	readonly className?: string;
	readonly disabled?: boolean;
	readonly label: string;
};

type InputChipProps = ChipBaseProps & {
	readonly avatar?: ReactNode;
	readonly removeLabel?: string;
} & (
		| {
				readonly onRemove: () => void;
				readonly onSelectedChange?: never;
				readonly selected?: never;
		  }
		| {
				readonly onRemove?: () => void;
				readonly onSelectedChange: (isSelected: boolean) => void;
				readonly selected: boolean;
		  }
	);

type ChipSetProps = HTMLAttributes<HTMLFieldSetElement> & {
	readonly "aria-label": string;
};

export const InputChip = ({
	appearance = "outlined",
	avatar,
	className,
	disabled = false,
	label,
	onRemove,
	onSelectedChange,
	removeLabel,
	selected = false,
}: InputChipProps): JSX.Element => {
	const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>): void => {
		if (
			!(
				!disabled &&
				onRemove &&
				(event.key === "Delete" || event.key === "Backspace")
			)
		) {
			return;
		}

		event.preventDefault();
		// Focus moves to the next chip, so a held key would remove that one too.
		if (!event.repeat) {
			removeChip(event.currentTarget, onRemove);
		}
	};
	const content = (
		<>
			{avatar ? <Avatar aria-hidden="true">{avatar}</Avatar> : null}
			<Label title={label}>{label}</Label>
		</>
	);
	return (
		<Root
			$appearance={appearance}
			$disabled={disabled}
			$rounded={selected || Boolean(avatar)}
			$selected={selected}
			className={className}
			data-chip=""
			onKeyDown={handleKeyDown}
		>
			{onSelectedChange ? (
				<PrimaryAction
					aria-pressed={selected}
					data-chip-primary=""
					disabled={disabled}
					onClick={() => {
						onSelectedChange(!selected);
					}}
					type="button"
				>
					{content}
				</PrimaryAction>
			) : (
				<StaticLabel>{content}</StaticLabel>
			)}
			{onRemove ? (
				<SecondaryAction
					aria-label={removeLabel ?? `Remove ${label}`}
					data-chip-primary={onSelectedChange ? undefined : ""}
					disabled={disabled}
					onClick={(event) => {
						removeChip(event.currentTarget.closest("[data-chip]"), onRemove);
					}}
					onKeyDown={(event) => {
						if (event.key === "Enter" && event.repeat) {
							event.preventDefault();
						}
					}}
					type="button"
				>
					<Icon aria-hidden="true">
						<CloseIcon isAriaHidden={true} />
					</Icon>
				</SecondaryAction>
			) : null}
		</Root>
	);
};

export const ChipSet = ({
	children,
	onKeyDown,
	...rest
}: ChipSetProps): JSX.Element => {
	const handleKeyDown = (event: KeyboardEvent<HTMLFieldSetElement>): void => {
		onKeyDown?.(event);
		if (
			event.defaultPrevented ||
			(event.key !== "ArrowLeft" && event.key !== "ArrowRight")
		)
			return;
		const actions = Array.from(
			event.currentTarget.querySelectorAll<HTMLButtonElement>(
				"[data-chip-primary]:not(:disabled)",
			),
		);
		const { activeElement } = document;
		const currentChip = activeElement?.closest("[data-chip]");
		const index = actions.findIndex(
			(action) => action.closest("[data-chip]") === currentChip,
		);
		if (index === -1 || actions.length === 0) return;
		const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
		const step = (event.key === "ArrowRight") === isRtl ? -1 : 1;
		event.preventDefault();
		actions[(index + step + actions.length) % actions.length]?.focus();
	};
	return (
		<SetRoot {...rest} onKeyDown={handleKeyDown}>
			{children}
		</SetRoot>
	);
};

const getChipBackground = (
	appearance: ChipAppearance,
	isSelected: boolean,
): string => {
	if (isSelected) return "var(--md-sys-color-secondary-container)";
	return appearance === "elevated"
		? "var(--md-sys-color-surface-container-low)"
		: "transparent";
};

const SetRoot = styled.fieldset`
	display: flex;
	min-width: 0;
	margin: 0;
	padding: 0;
	border: 0;
	flex-wrap: wrap;
	gap: 8px;
`;

const Root = styled.span<{
	$appearance: ChipAppearance;
	$disabled: boolean;
	$rounded: boolean;
	$selected: boolean;
}>`
	position: relative;
	isolation: isolate;
	display: inline-flex;
	align-items: center;
	box-sizing: border-box;
	max-width: 100%;
	min-width: 48px;
	height: max(48px, 3rem);
	border-radius: ${({ $rounded }) => ($rounded ? "var(--md-sys-shape-corner-full)" : "var(--md-sys-shape-corner-medium)")};
	color: ${({ $selected }) => ($selected ? "var(--md-sys-color-on-secondary-container)" : "var(--md-sys-color-on-surface-variant)")};
	font-size: var(--md-sys-typescale-label-large-size);
	font-weight: var(--md-sys-typescale-label-large-weight);
	line-height: var(--md-sys-typescale-label-large-line-height);
	letter-spacing: var(--md-sys-typescale-label-large-tracking);
	opacity: ${({ $disabled }) => ($disabled ? 0.38 : 1)};
	${({ $selected }) => $selected && highContrastContainer("secondary")}

	&::before {
		position: absolute;
		z-index: -1;
		inset: 8px 0;
		border: 1px solid ${({ $appearance, $selected }) =>
			$selected || $appearance === "elevated"
				? "transparent"
				: "var(--md-sys-color-outline-variant)"};
		border-radius: inherit;
		background: ${({ $appearance, $selected }) => getChipBackground($appearance, $selected)};
		box-shadow: ${({ $appearance }) =>
			$appearance === "elevated" ? "var(--md-sys-elevation-level-1)" : "none"};
		content: "";
		pointer-events: none;
	}
	@media (forced-colors: active) {
		forced-color-adjust: none;
		color: ${({ $disabled }) => ($disabled ? "GrayText" : "ButtonText")};
		opacity: 1;
		&::before {
			border-color: ${({ $disabled }) => ($disabled ? "GrayText" : "ButtonText")};
			background: Canvas;
			box-shadow: none;
		}
		${({ $disabled, $selected }) =>
			!$disabled &&
			$selected &&
			`
				color: HighlightText;
				&::before {
					border-color: Highlight;
					background: Highlight;
				}
			`}
	}
`;

const Action = styled.button`
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	min-width: 48px;
	height: 100%;
	padding: 0;
	border: 0;
	border-radius: inherit;
	background: none;
	color: inherit;
	font: inherit;
	cursor: pointer;
	&::after {
		position: absolute;
		inset: 8px 0;
		border-radius: inherit;
		background: currentColor;
		content: "";
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}
	&:hover:not(:disabled)::after { opacity: 0.08; }
	&:active:not(:disabled)::after { opacity: 0.1; }
	&:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -4px; }
	&:disabled { cursor: not-allowed; }
	@media (prefers-reduced-motion: reduce) { &::after { transition: none; } }
	@media (forced-colors: active) { &:focus-visible { outline-color: Highlight; } }
`;

const PrimaryAction = styled(Action)`
	flex: 1 1 auto;
	gap: 8px;
	min-width: 48px;
	padding-inline: 12px;
`;

const SecondaryAction = styled(Action)`
	flex: 0 0 48px;
`;

const StaticLabel = styled.span`
	display: inline-flex;
	flex: 1 1 auto;
	align-items: center;
	gap: 8px;
	min-width: 0;
	padding-inline: 12px;
`;

const Label = styled.span`
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
`;

const Icon = styled.span`
	display: inline-flex;
	flex: 0 0 18px;
	align-items: center;
	justify-content: center;
	width: 18px;
	height: 18px;
	& > svg { width: 18px; height: 18px; }
`;

const Avatar = styled.span`
	display: inline-flex;
	flex: 0 0 1.5rem;
	width: 1.5rem;
	height: 1.5rem;
	overflow: hidden;
	border-radius: 50%;
	& > img { width: 100%; height: 100%; object-fit: cover; }
`;
