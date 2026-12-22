import ErrorBoundary from "@common/error-boundary/ErrorBoundary";
import Fallback from "@common/fallback/Fallback";
import MainErrorFallback from "@common/MainErrorFallback";
import { logError } from "@lib/utils/errorHandler";
import { type JSX, memo, type ReactNode, Suspense, useCallback } from "react";
import { Outlet } from "react-router-dom";

type BaseLayoutProps = {
	/**
	Optional header component to render above main content
	*/
	readonly header?: ReactNode;
	/**
	Optional initializer component (e.g., AppInitializer)
	*/
	readonly initializer?: ReactNode;
};

/**
 * Route layout without the app shell, for full-page screens such as the home
 * page. Each page renders its own `Layout.Main`.
 */
const BaseLayout = ({ header, initializer }: BaseLayoutProps): JSX.Element => {
	const handleError = useCallback(
		(error: unknown, info: { componentStack?: null | string }) => {
			logError(error, {
				componentName: "BaseLayout",
				componentStack: info.componentStack,
			});
		},
		[],
	);

	return (
		<ErrorBoundary FallbackComponent={MainErrorFallback} onError={handleError}>
			{initializer}
			{header}
			<Suspense fallback={<Fallback />}>
				<Outlet />
			</Suspense>
		</ErrorBoundary>
	);
};

BaseLayout.displayName = "BaseLayout";
export default memo(BaseLayout);
