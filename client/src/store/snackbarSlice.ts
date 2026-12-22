import type { Snackbar } from "@common/snackbar/useSnackbar";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type SnackbarState = {
	data: null | Snackbar;
};

/**
Initial state: nothing showing.
*/
const initialState: SnackbarState = {
	data: null,
};

/**
Manages the global snackbar (toast) notification.
*/
const snackbarSlice = createSlice({
	initialState,
	name: "snackbar",
	reducers: {
		/**
		 * Set or clear the snackbar.
		 * @param _state Current slice state, replaced in full
		 * @param action Payload is null to hide, or a Snackbar to show
		 */
		setSnackbar: (_state, action: PayloadAction<null | Snackbar>) => ({
			data: action.payload,
		}),
	},
});

const { setSnackbar } = snackbarSlice.actions;

/**
Convenience action creator to show a snackbar
*/
export const showSnackbar = (snackbar: Snackbar) => setSnackbar(snackbar);

/**
Convenience action creator to hide the snackbar
*/
export const hideSnackbar = () => setSnackbar(null);

export default snackbarSlice.reducer;
