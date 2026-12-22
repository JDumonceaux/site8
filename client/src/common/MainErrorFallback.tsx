import Button from "@common/button/Button";
import { getUserFriendlyErrorMessage, logError } from "@lib/utils/errorHandler";
import { type JSX, useEffect } from "react";
import type { FallbackProps } from "react-error-boundary";

import styled from "styled-components";

type MainErrorFallbackProps = {
	/**
  Optional error message to display
  */
	message?: string;
	/**
  Optional retry handler (defaults to full page reload)
  */
	onRetry?: () => void;
} & FallbackProps;

const MainErrorFallback = ({
	error,
	message,
	onRetry,
	resetErrorBoundary,
}: MainErrorFallbackProps): JSX.Element => {
	// Log error when component mounts
	useEffect(() => {
		logError(error, { componentName: "MainErrorFallback" });
	}, [error]);

	const userMessage = message ?? getUserFriendlyErrorMessage(error);

	const handleRetry = (): void => {
		if (onRetry) {
			onRetry();
		} else {
			globalThis.location.reload();
		}
		// Clear the error state so the UI can retry
		resetErrorBoundary();
	};

	return (
		<Container
			aria-describedby={message ? "error-message" : undefined}
			aria-labelledby="error-title"
			role="alertdialog"
		>
			<Title id="error-title">Oops! Something went wrong.</Title>
			<Message id="error-message">{userMessage}</Message>
			<HelpText>
				If this problem persists, please try refreshing the page or contact
				support.
			</HelpText>
			<Button onClick={handleRetry} size="sm" type="button" variant="primary">
				Retry
			</Button>
		</Container>
	);
};
export default MainErrorFallback;

/*
-- styled components --
*/
const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100dvh;
  padding: 1rem;
  background-color: var(--md-sys-color-error-container);
  color: var(--md-sys-color-on-error-container);
`;

const Title = styled.div`
  margin: 0 0 0.5rem;
`;

const Message = styled.div`
  margin: 0 0 1rem;
  text-align: center;
  max-width: 28rem;
`;

const HelpText = styled.div`
  margin: 0 0 1.5rem;
  text-align: center;
  max-width: 28rem;
  opacity: 0.8;
`;
