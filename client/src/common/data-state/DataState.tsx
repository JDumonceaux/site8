import Button from "@common/button/Button";
import Fallback from "@common/fallback/Fallback";
import { describeLoadError } from "@lib/api";
import type { ReactNode } from "react";

import styled from "styled-components";

type DataStateProps = {
	readonly children?: ReactNode;
	readonly emptyMessage?: ReactNode;
	/**
	The failure; its reason is added to the error message.
	*/
	readonly error?: unknown;
	readonly errorMessage?: string;
	readonly isEmpty?: boolean;
	readonly isError?: boolean;
	readonly isLoading?: boolean;
	readonly loadingLines?: number;
	/**
	When provided, the error state shows a Retry button that calls it.
	*/
	readonly onRetry?: () => void;
};

const DataState = ({
	children,
	emptyMessage = "No data",
	error,
	errorMessage = "Failed to load data.",
	isEmpty = false,
	isError = false,
	isLoading = false,
	loadingLines = 8,
	onRetry,
}: DataStateProps): ReactNode => {
	if (isLoading) {
		return <Fallback numberOfLines={loadingLines} />;
	}

	if (isError) {
		return (
			<StateMessage $isError={true} role="alert">
				{describeLoadError(errorMessage, error)}
				{onRetry ? (
					<RetryRow>
						<Button onClick={onRetry} size="sm" type="button" variant="ghost">
							Retry
						</Button>
					</RetryRow>
				) : null}
			</StateMessage>
		);
	}

	return isEmpty ? <StateMessage>{emptyMessage}</StateMessage> : children;
};

export default DataState;

const StateMessage = styled.div<{ readonly $isError?: boolean }>`
  color: ${({ $isError }) => ($isError ? "var(--md-sys-color-error)" : "var(--md-sys-color-on-surface-variant)")};
  font-size: var(--md-sys-typescale-body-large-size);
  line-height: var(--md-sys-typescale-body-large-line-height);
  padding: 2rem 1.5rem;
`;

const RetryRow = styled.div`
  margin-top: 1rem;
`;
