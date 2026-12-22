import Button from "@common/button/Button";
import type { JSX, ReactNode } from "react";
import Dialog from "./Dialog";
import type { Variant } from "./dialogVariants";

export type ConfirmationDialogProps = {
	readonly children: ReactNode;
	readonly confirmingLabel: string;
	readonly confirmLabel?: string;
	/**
	Defaults to disabled while confirming.
	*/
	readonly isConfirmDisabled?: boolean;
	readonly isConfirming: boolean;
	/**
	Prevents dismissal, for actions that must finish before the dialog closes.
	*/
	readonly isLocked?: boolean;
	readonly isOpen: boolean;
	readonly label: string;
	readonly onClose: () => void;
	readonly onConfirm: () => void;
	readonly variant?: Variant;
};

const ConfirmationDialog = ({
	children,
	confirmingLabel,
	confirmLabel = "Confirm",
	isConfirming,
	isConfirmDisabled = isConfirming,
	isLocked = false,
	isOpen,
	label,
	onClose,
	onConfirm,
	variant = "warning",
}: ConfirmationDialogProps): JSX.Element => (
	<Dialog
		buttons={
			<>
				<Button
					disabled={isLocked}
					onClick={onClose}
					size="sm"
					type="button"
					variant="secondary"
				>
					Cancel
				</Button>
				<Button
					disabled={isConfirmDisabled}
					onClick={onConfirm}
					size="sm"
					type="button"
					variant="primary"
				>
					{isConfirming ? confirmingLabel : confirmLabel}
				</Button>
			</>
		}
		closeButtonProps={{ disabled: isLocked }}
		contentProps={{ "aria-describedby": undefined }}
		isOpen={isOpen}
		label={label}
		onOpenChange={(open) => {
			if (!open && !isLocked) onClose();
		}}
		size="sm"
		variant={variant}
	>
		{children}
	</Dialog>
);

export default ConfirmationDialog;
