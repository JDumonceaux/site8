import type { JSX } from "react";

import styled, { keyframes } from "styled-components";

type FallbackProps = {
	numberOfLines?: number;
};

const getShimmerWidth = (index: number): number => {
	if (index % 3 === 2) return 60;
	return index % 2 === 0 ? 100 : 85;
};

const Fallback = ({ numberOfLines = 5 }: FallbackProps): JSX.Element => {
	const shimmerLineNumbers = Array.from(
		{ length: numberOfLines },
		(_, lineNumber) => lineNumber + 1,
	);

	return (
		<Container>
			<Status>Loading…</Status>
			{shimmerLineNumbers.map((lineNumber) => (
				<ShimmerLine
					$width={getShimmerWidth(lineNumber - 1)}
					key={`line-${lineNumber}`}
				/>
			))}
		</Container>
	);
};

export default Fallback;

// --------------------------------------------------------------------------------
// Styled Components
// --------------------------------------------------------------------------------

const shimmer = keyframes`
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 0;
`;

// An output element is announced as a status.
const Status = styled.output`
  display: block;
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-large-size);
  line-height: var(--md-sys-typescale-body-large-line-height);
`;

const ShimmerLine = styled.div<{ $width: number }>`
  height: 1rem;
  width: ${({ $width }) => $width}%;
  border-radius: 4px;
  background: linear-gradient(
    90deg,
    var(--md-sys-color-surface) 25%,
    var(--md-sys-color-outline-variant) 50%,
    var(--md-sys-color-surface) 75%
  );
  background-size: 800px 100%;
  animation: ${shimmer} 1.4s infinite linear;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
