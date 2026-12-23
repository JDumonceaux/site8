import Button from "@common/button/Button";
import type { JSX } from "react";
import type { FallbackProps } from "react-error-boundary";

import styled from "styled-components";

const getErrorDetail = (error: unknown): string => {
	if (!import.meta.env.DEV) {
		return "Please try again or refresh the page.";
	}

	if (error instanceof Error) {
		return error.message;
	}

	return String(error);
};

const FeatureErrorFallback = ({
	error,
	resetErrorBoundary,
}: FallbackProps): JSX.Element => {
	return (
		<Container aria-live="assertive" role="alert">
			<Title>Something went wrong</Title>
			<Message>{getErrorDetail(error)}</Message>
			<RetryButton onClick={resetErrorBoundary} type="button" variant="filled">
				Try again
			</RetryButton>
		</Container>
	);
};

FeatureErrorFallback.displayName = "FeatureErrorFallback";
export default FeatureErrorFallback;

const Container = styled.div`
  margin: 2rem auto;
  padding: 1rem;
  max-width: 36rem;
  background: var(--md-sys-color-error-container);
  color: var(--md-sys-color-on-error-container);
  border-radius: var(--md-sys-shape-corner-extra-small);
`;

const Title = styled.p`
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
  font-weight: var(--font-weight-semibold);
`;

const Message = styled.p`
  margin: 0;
  font-size: 0.95rem;
  white-space: pre-wrap;
  word-break: break-word;
`;

const RetryButton = styled(Button)`
  margin-top: 1rem;
`;
