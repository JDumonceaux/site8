import { useState } from "react";

type UseDialogReturn = {
	/**
  close the dialog
  */
	close: () => void;
	/**
  `true` when the dialog is open
  */
	isOpen: boolean;
	/**
  open the dialog
  */
	open: () => void;
	/**
  toggle open/closed
  */
	toggle: () => void;
};

/**
 * Manages boolean "open" state for a dialog (or any toggleable UI).
 *
 * @param isInitiallyOpen  whether the dialog should start open (default `false`)
 */
export const useDialog = (isInitiallyOpen = false): UseDialogReturn => {
	const [isOpen, setIsOpen] = useState(isInitiallyOpen);

	const open = () => {
		setIsOpen(true);
	};

	const close = () => {
		setIsOpen(false);
	};

	const toggle = () => {
		setIsOpen((previous) => !previous);
	};

	return { close, isOpen, open, toggle };
};
