import { save } from "@store/appSlice";
import type { AppDispatch, RootState } from "@store/store";
import type { AppSettings } from "@types";
import { useDispatch, useSelector } from "react-redux";

const initialState: AppSettings = {
	showAll: false,
	showPages: false,
	showUnmatched: false,
};

const selectAppSettingsData = (state: RootState) => state.appSettings.data;

export type UseAppSettingsReturn = {
	data: AppSettings | null | undefined;
	reset: () => void;
	setShowAll: (isShowingAll: boolean) => void;
	setShowPages: (isShowingPages: boolean) => void;
	setShowUnmatched: (isShowingUnmatched: boolean) => void;
	showAll: boolean | undefined;
	showPages: boolean | undefined;
	showUnmatched: boolean | undefined;
};

const useAppSettings = (): UseAppSettingsReturn => {
	const dispatch = useDispatch<AppDispatch>();
	const data = useSelector(selectAppSettingsData);

	const saveSettings = (updates: AppSettings) => {
		dispatch(save(updates));
	};

	const setShowAll = (isShowingAll: boolean) => {
		saveSettings({ ...initialState, ...data, showAll: isShowingAll });
	};

	const setShowPages = (isShowingPages: boolean) => {
		saveSettings({ ...initialState, ...data, showPages: isShowingPages });
	};

	const setShowUnmatched = (isShowingUnmatched: boolean) => {
		saveSettings({
			...initialState,
			...data,
			showUnmatched: isShowingUnmatched,
		});
	};

	const reset = () => {
		saveSettings(initialState);
	};

	return {
		data,
		reset,
		setShowAll,
		setShowPages,
		setShowUnmatched,
		showAll: data?.showAll ?? initialState.showAll,
		showPages: data?.showPages ?? initialState.showPages,
		showUnmatched: data?.showUnmatched ?? initialState.showUnmatched,
	};
};

export default useAppSettings;
