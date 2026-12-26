import useSnackbar from "@common/snackbar/useSnackbar";

/**
Returns a function that copies text and says in the snackbar whether it worked.
It doesn't ask for the "clipboard-write" permission first, because Firefox and
Safari reject that query.
*/
export const useCopyToClipboard = (): ((text: string) => Promise<void>) => {
	const { setErrorMessage, setMessage } = useSnackbar();

	return async (text) => {
		try {
			await navigator.clipboard.writeText(text);
			setMessage("Copied to clipboard");
		} catch {
			setErrorMessage("Failed to copy");
		}
	};
};
