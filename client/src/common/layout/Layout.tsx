import AppBar from "@common/appbar/AppBar";
import Avatar from "@common/avatar/Avatar";
import {
	createContext,
	type JSX,
	type ReactNode,
	Suspense,
	use,
	useState,
	ViewTransition,
} from "react";
import { createPortal } from "react-dom";
import { ErrorBoundary } from "react-error-boundary";
import { Outlet, useLocation } from "react-router-dom";
import styled from "styled-components";
import Content from "./Content";
import Footer from "./Footer";
import Main from "./Main";
import MainNavigationRail from "./MainNavigationRail";
import PageHeader from "./PageHeader";
import PageTitle from "./PageTitle";

type LayoutProperties = {
	readonly children?: ReactNode;
	readonly hasAvatar?: boolean;
};

type LayoutComponent = {
	Content: typeof Content;
	Footer: typeof Footer;
	Main: typeof Main;
	PageHeader: typeof PageHeader;
	PageTitle: typeof PageTitle;
} & ((properties: LayoutProperties) => JSX.Element);

type ErrorFallbackProperties = {
	readonly error: unknown;
	readonly resetErrorBoundary: () => void;
};

const AppBarActionsContext = createContext<HTMLDivElement | null>(null);

export const AppBarActions = ({
	children,
}: {
	readonly children: ReactNode;
}): ReactNode => {
	const target = use(AppBarActionsContext);
	return target ? createPortal(children, target) : null;
};

const LoadingFallback = (): JSX.Element => (
	<Output aria-busy="true" aria-live="polite">
		Loading…
	</Output>
);

const ErrorFallback = ({
	error,
	resetErrorBoundary,
}: ErrorFallbackProperties): JSX.Element => {
	const message = String(
		error && typeof error === "object" && "message" in error
			? (error as { message?: string }).message
			: error,
	);

	return (
		<ErrorContainer aria-live="assertive" role="alert">
			<ErrorTitle>Something went wrong</ErrorTitle>
			<ErrorMessage>{message}</ErrorMessage>
			<RetryButton onClick={resetErrorBoundary} type="button">
				Try again
			</RetryButton>
		</ErrorContainer>
	);
};

const Layout: LayoutComponent = ({
	children,
	hasAvatar = false,
}: LayoutProperties): JSX.Element => {
	const [isNavigationOpen, setIsNavigationOpen] = useState(false);
	const [appBarActionsTarget, setAppBarActionsTarget] =
		useState<HTMLDivElement | null>(null);
	const { key: locationKey } = useLocation();
	const avatarElement = hasAvatar ? (
		<Avatar alt="User avatar" id="avatar" src="/avatar.jpg">
			JD
		</Avatar>
	) : undefined;

	return (
		<AppShell $navigationOpen={isNavigationOpen}>
			<AppBar
				actions={<div ref={setAppBarActionsTarget} />}
				avatar={avatarElement}
				onNavigationOpenChange={setIsNavigationOpen}
				variant="small"
			/>
			<MainNavigationRail isDrawerOpen={isNavigationOpen} />
			<Layout.Main as="div" id="main-content" tabIndex={-1}>
				{/* Inside the shell, so a page crash keeps the app bar; navigating away clears it. */}
				<ErrorBoundary
					FallbackComponent={ErrorFallback}
					resetKeys={[locationKey]}
				>
					<AppBarActionsContext value={appBarActionsTarget}>
						<ViewTransition>
							<Suspense fallback={<LoadingFallback />}>
								{children ?? <Outlet />}
							</Suspense>
						</ViewTransition>
					</AppBarActionsContext>
				</ErrorBoundary>
			</Layout.Main>
		</AppShell>
	);
};

Layout.Content = Content;
Layout.Footer = Footer;
Layout.Main = Main;
Layout.PageHeader = PageHeader;
Layout.PageTitle = PageTitle;

export default Layout;

// The first column holds the navigation rail, or the open drawer in its place.
const AppShell = styled.div<{ readonly $navigationOpen: boolean }>`
	@media screen and (min-width: 840px) {
		display: grid;
		grid-template-columns: 96px minmax(0, 1fr);
		> header { grid-column: 1 / -1; }
		> #main-content { width: 100%; min-width: 0; }
	}

	@media screen and (min-width: 1200px) {
		${({ $navigationOpen }) =>
			$navigationOpen &&
			`
			grid-template-columns: 360px minmax(0, 1fr);
		`}
	}
`;

const Output = styled.output`
  display: block;
  padding: 1rem;
`;

const ErrorContainer = styled.div`
  margin: 2rem auto;
  padding: 1rem;
  max-width: 600px;
  background: var(--md-sys-color-error-container);
  color: var(--md-sys-color-on-error-container);
  border-radius: var(--border-radius-md);
`;

const ErrorTitle = styled.div`
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-lg);
  margin: 0 0 0.5rem 0;
`;

const ErrorMessage = styled.pre`
  margin: 0 0 1rem 0;
  padding: 0.5rem;
  background: var(--md-sys-color-error-container);
  border-radius: var(--border-radius-md);
  overflow-x: auto;
  font-size: var(--font-size-sm);
  white-space: pre-wrap;
  overflow-wrap: break-word;
`;

const RetryButton = styled.button`
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: var(--border-radius-md);
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  cursor: pointer;
`;
