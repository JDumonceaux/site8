import { SNACKBAR_DEFAULT_DURATION } from "@lib/utils/constants";
import { hideSnackbar, showSnackbar } from "@store/snackbarSlice";
import { useAppDispatch } from "@store/store";

export const SnackbarVariants = {
	ERROR: "error",
	INFO: "info",
	SUCCESS: "success",
	WARNING: "warning",
} as const satisfies Record<string, string>;

type SnackbarVariant = (typeof SnackbarVariants)[keyof typeof SnackbarVariants];

export type Snackbar = {
	contents: null | React.ReactNode;
	isOpen: boolean;
	openDurationMs?: number;
	showCloseButton?: boolean;
	variant?: SnackbarVariant;
};

type UseSnackbarReturn = {
	closeSnackbar: () => void;
	setErrorMessage: (contents: Snackbar["contents"], duration?: number) => void;
	setMessage: (contents: Snackbar["contents"], duration?: number) => void;
	setSuccessMessage: (
		contents: Snackbar["contents"],
		duration?: number,
	) => void;
};

/**
Functions to show and close the snackbar. It doesn't return the current message,
so a component that sends one doesn't re-render when it opens or closes.
*/
const useSnackbar = (): UseSnackbarReturn => {
	const dispatch = useAppDispatch();

	const show = (
		variant: SnackbarVariant,
		contents: Snackbar["contents"],
		openDurationMs = SNACKBAR_DEFAULT_DURATION,
	) => {
		dispatch(
			showSnackbar({
				contents,
				isOpen: true,
				openDurationMs,
				showCloseButton: true,
				variant,
			}),
		);
	};

	const setErrorMessage: UseSnackbarReturn["setErrorMessage"] = (
		contents,
		duration,
	) => {
		show(SnackbarVariants.ERROR, contents, duration);
	};

	const setMessage: UseSnackbarReturn["setMessage"] = (contents, duration) => {
		show(SnackbarVariants.INFO, contents, duration);
	};

	const setSuccessMessage: UseSnackbarReturn["setSuccessMessage"] = (
		contents,
		duration,
	) => {
		show(SnackbarVariants.SUCCESS, contents, duration);
	};

	const closeSnackbar = () => {
		dispatch(hideSnackbar());
	};

	return {
		closeSnackbar,
		setErrorMessage,
		setMessage,
		setSuccessMessage,
	};
};

export default useSnackbar;
