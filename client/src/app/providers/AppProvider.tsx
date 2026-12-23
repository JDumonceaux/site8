import MainErrorFallback from "@common/error-boundary/FeatureErrorFallback";
import Snackbar from "@common/snackbar/Snackbar";
import { logError } from "@lib/utils/errorHandler";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useCallback } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { createQueryClient } from "./queryClient";
import ReduxProvider from "./ReduxProvider";

type AppProviderProps = {
	children: React.ReactNode;
};

/**
 * Singleton QueryClient — created outside the component to guarantee a stable
 * reference across re-renders and React StrictMode double-invocations.
 */
const queryClient = createQueryClient();

/**
 * Main application provider that wraps the app with all necessary context providers.
 * Includes error boundaries, loading states, React Query, and Redux setup.
 */
const AppProvider = ({ children }: AppProviderProps) => {
	const handleError = useCallback(
		(error: unknown, errorInfo: { componentStack?: null | string }) => {
			logError(error, {
				componentName: "AppProvider",
				componentStack: errorInfo.componentStack,
			});
		},
		[],
	);

	const handleReset = useCallback(() => {
		// Optional: Clear any application state on error reset
		// This could include clearing localStorage, resetting Redux, etc.
		globalThis.location.reload();
	}, []);

	return (
		<ErrorBoundary
			FallbackComponent={MainErrorFallback}
			onError={handleError}
			onReset={handleReset}
		>
			<ReduxProvider>
				<QueryClientProvider client={queryClient}>
					{children}
					<Snackbar />
					{import.meta.env.DEV ? (
						<ReactQueryDevtools buttonPosition="bottom-left" />
					) : null}
				</QueryClientProvider>
			</ReduxProvider>
		</ErrorBoundary>
	);
};

export default AppProvider;
