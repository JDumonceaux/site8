import { CloseIcon } from "@common/icons";
import Menu from "@common/menus/Menu";
import { type JSX, type ReactNode, useState } from "react";
import { type ButtonMenuOption, toMenuEntries } from "./buttonMenuItems";
import FloatingActionButton from "./FloatingActionButton";

type FabMenuProps = {
	readonly disabled?: boolean;
	readonly icon: ReactNode;
	readonly items: readonly ButtonMenuOption[];
	readonly label: string;
};

const FabMenu = ({
	disabled,
	icon,
	items,
	label,
}: FabMenuProps): JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);
	if (disabled && isOpen) {
		setIsOpen(false);
	}
	return (
		<Menu
			align="end"
			isOpen={isOpen && !disabled}
			items={toMenuEntries(items)}
			label={label}
			onClose={() => {
				setIsOpen(false);
			}}
			placement="top"
			renderTrigger={(triggerProps) => (
				<FloatingActionButton
					aria-label={label}
					disabled={disabled}
					onClick={() => {
						setIsOpen((open) => !open);
					}}
					{...triggerProps}
				>
					{isOpen ? <CloseIcon isAriaHidden={true} /> : icon}
				</FloatingActionButton>
			)}
		/>
	);
};

export default FabMenu;
