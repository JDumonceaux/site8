import type { JSX } from "react";
import styled from "styled-components";

type VirtualSpacerRowProps = {
	readonly columnCount: number;
	readonly height: number;
	readonly label: string;
};

/**
Stands in for the rows a virtualized table leaves out above or below the window.
*/
const VirtualSpacerRow = ({
	columnCount,
	height,
	label,
}: VirtualSpacerRowProps): JSX.Element => (
	<SpacerRow aria-hidden="true">
		<SpacerCell $height={height} aria-label={label} colSpan={columnCount} />
	</SpacerRow>
);

export default VirtualSpacerRow;

const SpacerRow = styled.tr`
	&& {
		border: 0;
	}

	&& td {
		padding: 0;
		border: 0;
	}
`;

const SpacerCell = styled.td<{ readonly $height: number }>`
	height: ${({ $height }) => $height}px;
`;
