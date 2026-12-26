import { useCallback } from "react";

import type { AuthState } from "./useAuthState";

type UseAuthAsyncReturn = {
	/**
	 * Execute an async auth operation with automatic state management.
	 * A failure is stored in authState and rethrown, so callers never report
	 * success for it.
	 */
	executeAuthOperation: <T>(operation: () => Promise<T>) => Promise<T>;
};

/**
 * Specialized async operation hook for authentication flows
 * Manages loading state and error handling via authState.
 */
export const useAuthAsync = (authState: AuthState): UseAuthAsyncReturn => {
	const { clearError, handleError, setIsLoading } = authState;

	const executeAuthOperation = useCallback(
		async <T>(operation: () => Promise<T>): Promise<T> => {
			clearError();
			setIsLoading(true);
			try {
				return await operation();
			} catch (error) {
				handleError(error);
				throw error;
			} finally {
				setIsLoading(false);
			}
		},
		[clearError, handleError, setIsLoading],
	);

	return {
		executeAuthOperation,
	};
};
