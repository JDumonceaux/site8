import { ChevronRightIcon } from "@common/icons";
import Menu from "@common/menus/Menu";
import { type JSX, useState } from "react";
import styled from "styled-components";
import Button, { type ButtonProps } from "./Button";
import { type ButtonMenuOption, toMenuEntries } from "./buttonMenuItems";
import IconButton from "./icon-button/IconButton";

type SplitButtonProps = Omit<ButtonProps, "variant"> & {
	readonly items: readonly ButtonMenuOption[];
	readonly menuLabel: string;
	readonly variant?: "elevated" | "filled" | "outlined" | "tonal";
};

const SplitButton = ({
	children,
	disabled,
	items,
	menuLabel,
	size = "sm",
	variant = "filled",
	...rest
}: SplitButtonProps): JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);
	if (disabled && isOpen) {
		setIsOpen(false);
	}
	return (
		<Root>
			<PrimaryButton
				{...rest}
				disabled={disabled}
				size={size}
				variant={variant}
			>
				{children}
			</PrimaryButton>
			<Menu
				isOpen={isOpen && !disabled}
				items={toMenuEntries(items)}
				label={menuLabel}
				onClose={() => {
					setIsOpen(false);
				}}
				renderTrigger={(triggerProps) => (
					<TrailingButton
						$elevated={variant === "elevated"}
						aria-label={menuLabel}
						disabled={disabled}
						onClick={() => {
							setIsOpen((open) => !open);
						}}
						size={size}
						variant={variant === "elevated" ? "tonal" : variant}
						width="narrow"
						{...triggerProps}
					>
						<ChevronRightIcon isAriaHidden={true} isFocusable={false} />
					</TrailingButton>
				)}
			/>
		</Root>
	);
};

export default SplitButton;

const Root = styled.div`
	display: inline-flex;
	align-items: center;
	gap: 2px;
`;

const PrimaryButton = styled(Button)`
	border-start-end-radius: var(--md-sys-shape-corner-extra-small);
	border-end-end-radius: var(--md-sys-shape-corner-extra-small);
`;

const TrailingButton = styled(IconButton)<{ $elevated: boolean }>`
	border-start-start-radius: var(--md-sys-shape-corner-extra-small);
	border-end-start-radius: var(--md-sys-shape-corner-extra-small);
	&::before { inset-inline-start: 0; }
	${({ $elevated }) =>
		$elevated &&
		`
		background: var(--md-sys-color-surface-container-low);
		color: var(--md-sys-color-primary);
		box-shadow: var(--md-sys-elevation-level-1);
	`}
	svg { transform: rotate(90deg); }
`;
