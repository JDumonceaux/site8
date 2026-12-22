import { SNACKBAR_DEFAULT_DURATION } from "@lib/utils/constants";
import { act, renderHook } from "@testing-library/react";
import type { JSX, ReactNode } from "react";
import { Provider } from "react-redux";
import { beforeEach, describe, expect, it } from "vitest";
import { hideSnackbar } from "../../store/snackbarSlice";
import { store } from "../../store/store";
import useSnackbar from "./useSnackbar";

const Wrapper = ({
	children,
}: {
	readonly children: ReactNode;
}): JSX.Element => <Provider store={store}>{children}</Provider>;

const getMessage = () => store.getState().snackbar.data;

beforeEach(() => {
	store.dispatch(hideSnackbar());
});

describe("useSnackbar", () => {
	it.each([
		["setErrorMessage", "error"],
		["setMessage", "info"],
		["setSuccessMessage", "success"],
	] as const)("%s opens a closable %s message", (method, variant) => {
		const { result } = renderHook(() => useSnackbar(), { wrapper: Wrapper });
		expect(getMessage()).toBeNull();
		act(() => {
			result.current[method]("Saved");
		});
		expect(getMessage()).toEqual({
			contents: "Saved",
			isOpen: true,
			openDurationMs: SNACKBAR_DEFAULT_DURATION,
			showCloseButton: true,
			variant,
		});
		act(() => {
			result.current[method]("Saved", 50);
		});
		expect(getMessage()?.openDurationMs).toBe(50);
	});

	it("clears the message on close", () => {
		const { result } = renderHook(() => useSnackbar(), { wrapper: Wrapper });
		act(() => {
			result.current.setMessage("Saved");
		});
		act(() => {
			result.current.closeSnackbar();
		});
		expect(getMessage()).toBeNull();
	});

	it("keeps its functions stable between renders", () => {
		const { rerender, result } = renderHook(() => useSnackbar(), {
			wrapper: Wrapper,
		});
		const before = result.current;
		rerender();
		expect(before).toMatchObject(result.current);
	});

	it("doesn't re-render the sender when a message opens or closes", () => {
		let renderCount = 0;
		const { result } = renderHook(
			() => {
				renderCount += 1;
				return useSnackbar();
			},
			{ wrapper: Wrapper },
		);
		const initialCount = renderCount;
		act(() => {
			result.current.setMessage("Saved");
		});
		expect(getMessage()?.contents).toBe("Saved");
		act(() => {
			result.current.closeSnackbar();
		});
		expect(getMessage()).toBeNull();
		expect(renderCount).toBe(initialCount);
	});
});
