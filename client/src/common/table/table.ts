import { SortArrowIcon } from "@common/icons";
import type { SortDirection } from "@types";
import {
	type ComponentPropsWithoutRef,
	type ComponentPropsWithRef,
	createElement,
	type KeyboardEvent,
	type MouseEvent,
	type ReactElement,
	type ReactNode,
} from "react";

import styled from "styled-components";

type TableProps = {
	readonly children: ReactNode;
	readonly compact?: boolean;
	readonly scrollerProps?: ComponentPropsWithRef<"div">;
	readonly showRowDividers?: boolean;
} & ComponentPropsWithRef<"table">;

type TableCellProps = {
	readonly $align?: "center" | "left" | "right";
	readonly $maxWidth?: string;
	readonly $truncate?: boolean;
	readonly $width?: string;
};

const TABLE_ICON_CELL_WIDTH = "24px";

const TH = styled.th<TableCellProps>`
  ${({ $maxWidth }) => ($maxWidth ? `max-width: ${$maxWidth};` : "")}
  ${({ $width }) => ($width ? `width: ${$width};` : "")}
  text-align: ${({ $align = "left" }) => $align};
  ${({ $truncate }) =>
		$truncate
			? `
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      `
			: ""}
`;

const TD = styled.td<TableCellProps>`
  ${({ $maxWidth }) => ($maxWidth ? `max-width: ${$maxWidth};` : "")}
  ${({ $width }) => ($width ? `width: ${$width};` : "")}
  text-align: ${({ $align = "left" }) => $align};
  ${({ $truncate }) =>
		$truncate
			? `
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      `
			: ""}
`;

const TDIcon = styled(TD)`
  && {
    padding: 8px 5px;
  }
  width: ${TABLE_ICON_CELL_WIDTH};
  text-align: center;
`;

const TDNw = styled(TD)`
  white-space: nowrap;
`;

const TDWithVariants = Object.assign(TD, {
	Icon: TDIcon,
	Nw: TDNw,
});

const SortableHeaderBase = styled(TH)`
  white-space: nowrap;

  & button > svg {
    margin-left: 0.25rem;
    vertical-align: middle;
  }
`;

type SortableHeaderProps = {
	readonly children: ReactNode;
	readonly onClick: () => void;
	readonly sortDirection?: SortDirection;
} & Omit<ComponentPropsWithoutRef<"th">, "aria-sort" | "onClick">;

const SortableHeaderButton = styled.button`
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  padding: 0;
  text-align: inherit;
  user-select: none;
`;

const getAriaSort = (
	sortDirection?: SortDirection,
): "ascending" | "descending" | "none" => {
	if (sortDirection === undefined) {
		return "none";
	}

	return sortDirection === "asc" ? "ascending" : "descending";
};

const SortableHeader = ({
	children,
	onClick,
	sortDirection,
	...props
}: SortableHeaderProps): ReactElement => {
	return createElement(
		SortableHeaderBase,
		{
			...props,
			"aria-sort": getAriaSort(sortDirection),
			onClick: (event: MouseEvent<HTMLTableCellElement>): void => {
				if (event.target === event.currentTarget) {
					onClick();
				}
			},
		},
		createElement(
			SortableHeaderButton,
			{ onClick, type: "button" },
			children,
			sortDirection === undefined
				? null
				: createElement(SortArrowIcon, { direction: sortDirection }),
		),
	);
};

type SelectableRowProps = {
	readonly children: ReactNode;
	readonly onClick: () => void;
} & ComponentPropsWithRef<"tr">;

const SelectableRow = ({
	children,
	onClick,
	tabIndex = 0,
	...props
}: SelectableRowProps): ReactElement => {
	const handleKeyDown = (e: KeyboardEvent<HTMLTableRowElement>): void => {
		// Keys pressed on a control inside the row belong to that control.
		if (e.target !== e.currentTarget || !(e.key === "Enter" || e.key === " ")) {
			return;
		}

		e.preventDefault();
		onClick();
	};
	return createElement(
		"tr",
		{
			...props,
			"data-selectable": "",
			onClick,
			onKeyDown: handleKeyDown,
			tabIndex,
		},
		children,
	);
};

const Table = Object.assign(
	({
		children,
		compact = false,
		scrollerProps,
		showRowDividers = true,
		...props
	}: TableProps): ReactElement => {
		return createElement(
			TableScroller,
			scrollerProps,
			createElement(
				StyledTable,
				{ ...props, $compact: compact, $showRowDividers: showRowDividers },
				children,
			),
		);
	},
	{
		SelectableRow,
		SortableHeader,
		TD: TDWithVariants,
		TH,
	},
);

export default Table;

const TableScroller = styled.div`
	width: 100%;
	overflow-x: auto;
	/* Paper can't scroll, so print every row. Overrides the inline sizes pages set. */
	@media print {
		max-height: none !important;
		overflow: visible !important;
	}
`;

const StyledTable = styled.table<{
	readonly $compact: boolean;
	readonly $showRowDividers: boolean;
}>`
  width: 100%;
  border-collapse: collapse;
  min-width: 20px;
  box-shadow: var(--md-sys-elevation-level-1);
  font-size: var(--md-sys-typescale-body-medium-size);
  font-weight: var(--md-sys-typescale-body-medium-weight);
  line-height: var(--md-sys-typescale-body-medium-line-height);
  letter-spacing: var(--md-sys-typescale-body-medium-tracking);

  thead th {
    color: var(--md-sys-color-on-surface-variant);
    background-color: var(--md-sys-color-surface);
    border-bottom: 1px solid var(--md-sys-color-outline-variant);
  }

  thead tr {
    text-align: left;
  }

  th {
    box-sizing: border-box;
    height: ${({ $compact }) => ($compact ? "40px" : "56px")};
    padding: ${({ $compact }) => ($compact ? "8px 10px" : "12px 10px")};
    font-weight: var(--md-sys-typescale-label-large-weight);
  }

  td {
    padding: ${({ $compact }) => ($compact ? "8px 10px" : "12px 10px")};
  }

  tbody tr {
    border-bottom: ${({ $showRowDividers }) =>
			$showRowDividers
				? "1px solid var(--md-sys-color-outline-variant)"
				: "none"};
  }

  tbody tr[aria-selected='true'],
  tbody tr.selected {
    background-color: var(--md-sys-color-surface-container-high);
  }

  tbody tr[tabindex='0'] {
    cursor: pointer;
  }

  /* An image, so a selected row keeps its color underneath. */
  tbody tr[data-selectable]:hover {
    background-image: linear-gradient(
      color-mix(in srgb, currentColor 8%, transparent),
      color-mix(in srgb, currentColor 8%, transparent)
    );
  }

  @media (forced-colors: active) {
    tbody tr:is([aria-selected='true'], .selected):not(:focus-visible) {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;
