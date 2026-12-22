import { useRef } from "react";

const OPEN_POPUP_SELECTOR =
	'[role="menu"], [aria-expanded="true"]:is([role="combobox"], [aria-haspopup])';

const FOCUSABLE_SELECTOR =
	':is(a[href], button, input, select, textarea, [tabindex="0"]):not(:disabled)';

type DialogFocusHandlers = {
	readonly onCloseAutoFocus: (event: Event) => void;
	readonly onEscapeKeyDown: (event: KeyboardEvent) => void;
	readonly onInteractOutside: (event: Event) => void;
	readonly onOpenAutoFocus: (event: Event) => void;
};

/**
The field to focus when the first thing that takes focus is help inside its
label, such as the required marker, whose tooltip would open over the field.
*/
const getFieldBehindLabelHelp = (
	container: EventTarget | null,
): HTMLElement | null => {
	if (!(container instanceof HTMLElement)) return null;
	const first = container.querySelector(FOCUSABLE_SELECTOR);
	const field = first?.closest("label")?.control ?? null;
	return field === first || field?.matches(":disabled") ? null : field;
};

/**
Focus and Escape handling shared by the Radix-based overlays. Closing returns
focus to the element that had it before opening. Escape is left to an open menu
or suggestion list first: Radix sees the key before the popup does, so without
this it would close the whole overlay. Using the snackbar, which shows above the
overlay, does not close it either.
*/
export const useDialogFocus = (): DialogFocusHandlers => {
	const previousFocusRef = useRef<HTMLElement | null>(null);

	return {
		onCloseAutoFocus: (event) => {
			if (!previousFocusRef.current?.isConnected) {
				return;
			}

			event.preventDefault();
			previousFocusRef.current.focus();
		},
		onEscapeKeyDown: (event) => {
			const { activeElement } = document;
			if (activeElement?.closest(OPEN_POPUP_SELECTOR)) {
				event.preventDefault();
			}
		},
		onInteractOutside: (event) => {
			if (
				event.target instanceof Element &&
				event.target.closest("[data-snackbar]")
			) {
				event.preventDefault();
			}
		},
		onOpenAutoFocus: (event) => {
			previousFocusRef.current =
				document.activeElement instanceof HTMLElement
					? document.activeElement
					: null;

			const field = getFieldBehindLabelHelp(event.currentTarget);
			if (!field) return;
			event.preventDefault();
			field.focus();
		},
	};
};
