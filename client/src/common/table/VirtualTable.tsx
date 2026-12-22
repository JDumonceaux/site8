import { useVirtualizer } from "@tanstack/react-virtual";
import {
	type ComponentPropsWithRef,
	type JSX,
	type ReactNode,
	useLayoutEffect,
	useMemo,
	useRef,
} from "react";
import styled from "styled-components";
import scrolledHeaderShadow from "./scrolledHeaderShadow";
import Table from "./table";
import VirtualSpacerRow from "./VirtualSpacerRow";

const ROW_OVERSCAN = 5;

type VirtualTableProps<TRow> = {
	/**
	One width in pixels for each column, or null to share the remaining space.
	*/
	readonly columnWidths: readonly (null | number)[];
	readonly estimatedRowHeight: number;
	readonly getRowId: (row: TRow) => number;
	/**
	The header cells, in column order.
	*/
	readonly header: ReactNode;
	readonly label: string;
	/**
	Identifies the sort and filters. A new value scrolls back to the top; new
	rows alone, such as after saving an edit, do not.
	*/
	readonly listKey: string;
	readonly maxHeight?: string;
	readonly minWidth: number;
	readonly renderCells: (row: TRow) => ReactNode;
	readonly rows: readonly TRow[];
	readonly selectedIds: ReadonlySet<number>;
};

/**
A selectable table for long lists that renders only the rows near the visible
area. It scrolls in its own region under a sticky header.
*/
const VirtualTable = <TRow,>({
	columnWidths,
	estimatedRowHeight,
	getRowId,
	header,
	label,
	listKey,
	maxHeight = "70dvh",
	minWidth,
	renderCells,
	rows,
	selectedIds,
}: VirtualTableProps<TRow>): JSX.Element => {
	const scrollerRef = useRef<HTMLDivElement>(null);
	const scrollerProps = useMemo<ComponentPropsWithRef<"div">>(
		() => ({
			"aria-label": `${label} scroll area`,
			ref: scrollerRef,
			role: "region",
			style: { maxHeight, overflow: "auto" },
			tabIndex: 0,
		}),
		[label, maxHeight],
	);

	const virtualizer = useVirtualizer({
		count: rows.length,
		estimateSize: () => estimatedRowHeight,
		getItemKey: (index) => {
			const row = rows.at(index);
			return row === undefined ? index : getRowId(row);
		},
		getScrollElement: () => scrollerRef.current,
		overscan: ROW_OVERSCAN,
	});
	const virtualRows = virtualizer.getVirtualItems();
	const paddingTop = virtualRows[0]?.start ?? 0;
	const paddingBottom = Math.max(
		0,
		virtualizer.getTotalSize() - (virtualRows.at(-1)?.end ?? 0),
	);

	const previousListKeyRef = useRef(listKey);
	useLayoutEffect(() => {
		if (previousListKeyRef.current === listKey) return;
		previousListKeyRef.current = listKey;
		if (scrollerRef.current) {
			scrollerRef.current.scrollTop = 0;
		}
	}, [listKey]);

	return (
		<StickyHeaderTable
			$minWidth={minWidth}
			aria-label={label}
			aria-rowcount={rows.length + 1}
			scrollerProps={scrollerProps}
		>
			<colgroup>
				{columnWidths.map((width, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: Columns have no identity beyond their position.
					<Column $width={width} key={index} />
				))}
			</colgroup>
			<thead>
				<tr aria-rowindex={1}>{header}</tr>
			</thead>
			<tbody>
				<VirtualSpacerRow
					columnCount={columnWidths.length}
					height={paddingTop}
					label="Top spacer"
				/>
				{virtualRows.map((virtualRow) => {
					const row = rows.at(virtualRow.index);
					if (row === undefined) return null;

					return (
						<tr
							aria-rowindex={virtualRow.index + 2}
							aria-selected={selectedIds.has(getRowId(row))}
							data-index={virtualRow.index}
							key={virtualRow.key}
							ref={virtualizer.measureElement}
						>
							{renderCells(row)}
						</tr>
					);
				})}
				<VirtualSpacerRow
					columnCount={columnWidths.length}
					height={paddingBottom}
					label="Bottom spacer"
				/>
			</tbody>
		</StickyHeaderTable>
	);
};

export default VirtualTable;

const Column = styled.col<{ readonly $width: null | number }>`
  width: ${({ $width }) => ($width === null ? "auto" : `${$width}px`)};
`;

const StickyHeaderTable = styled(Table)<{ readonly $minWidth: number }>`
  table-layout: fixed;
  min-width: ${({ $minWidth }) => $minWidth}px;

  thead {
    position: sticky;
    top: 0;
    z-index: 1;
    ${scrolledHeaderShadow}
  }

  td {
    overflow-wrap: anywhere;
  }
`;
