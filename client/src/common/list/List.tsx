import { highContrastContainer } from "@common/highContrastContainer";
import type { FieldWrapperProps as FieldWrapperProperties } from "@common/input/base/field-wrapper/FieldWrapper";
import LabelRow from "@common/input/base/label-row/LabelRow";
import {
	type Active,
	type Announcements,
	type CollisionDetection,
	closestCenter,
	DndContext,
	type DndContextProps,
	type DragEndEvent,
	type DragOverEvent,
	type DragStartEvent,
	KeyboardSensor,
	type Over,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	hasSortableData,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type JSX, type ReactNode, type RefObject, useId } from "react";

import styled, { css } from "styled-components";

type ListProperties<T> = {
	/**
	48px rows rather than 56px.
	*/
	readonly compact?: boolean;
	readonly disableMinHeight?: boolean;
	readonly emptyMessage: string;
	readonly endAdornment?: (item: T, isSelected: boolean) => ReactNode;
	readonly getItemKey: (item: T) => number | string;
	readonly isSortable?: boolean;
	readonly itemRef?: RefObject<Map<number | string, HTMLLIElement>>;
	readonly items: readonly T[];
	readonly label?: string;
	readonly labelAlign?: "left" | "right";
	readonly labelPlacement?: "left" | "top";
	readonly labelProps?: NonNullable<FieldWrapperProperties["labelProps"]>;
	readonly labelWidth?: number;
	readonly onSelect: (item: T) => void;
	readonly renderItem: (item: T, isSelected: boolean) => ReactNode;
	readonly selectedItemKey: null | number | string;
	readonly sortableOptions?: ListSortableOptions<T>;
};

export type ListSortableOptions<T> = {
	readonly collisionDetection?: CollisionDetection;
	/**
	Defaults to "Drag to reorder" and the item's text.
	*/
	readonly getDragHandleLabel?: (item: T) => string;
	readonly onDragEnd?: (event: DragEndEvent) => void;
	readonly onDragOver?: (event: DragOverEvent) => void;
	readonly onDragStart?: (event: DragStartEvent) => void;
	readonly sensors?: DndContextProps["sensors"];
};

type ListItemProperties<T> = Pick<
	ListProperties<T>,
	| "compact"
	| "endAdornment"
	| "getItemKey"
	| "itemRef"
	| "onSelect"
	| "renderItem"
	| "selectedItemKey"
>;

type ListRowsProperties<T> = ListItemProperties<T> &
	Pick<ListProperties<T>, "items" | "label" | "sortableOptions"> & {
		readonly isSortable: boolean;
	};

type SortableListItemProperties<T> = ListItemProperties<T> &
	Pick<ListSortableOptions<T>, "getDragHandleLabel"> & {
		readonly item: T;
	};

/**
The item's text, since its key is often a database ID.
*/
const getItemName = ({ data }: Active): string => {
	const selectId: unknown = data.current?.selectId;
	const button =
		typeof selectId === "string"
			? document.querySelector(`#${globalThis.CSS.escape(selectId)}`)
			: null;
	const name = button?.textContent.trim();
	return name === undefined || name === "" ? "The item" : name;
};

const getPosition = (entry: Active | Over): string => {
	if (!hasSortableData(entry)) return "";
	const { index, items } = entry.data.current.sortable;
	return ` at position ${index + 1} of ${items.length}`;
};

const announcements: Announcements = {
	onDragCancel: ({ active }) =>
		`Reordering canceled. ${getItemName(active)} was put back.`,
	onDragEnd: ({ active, over }) =>
		`Dropped ${getItemName(active)}${over ? getPosition(over) : ""}.`,
	onDragOver: ({ active, over }) =>
		over
			? `${getItemName(active)} is${getPosition(over)}.`
			: `${getItemName(active)} is outside the list.`,
	onDragStart: ({ active }) =>
		`Picked up ${getItemName(active)}${getPosition(active)}.`,
};

const SortableListItem = <T,>({
	compact = false,
	endAdornment,
	getDragHandleLabel,
	getItemKey,
	item,
	itemRef,
	onSelect,
	renderItem,
	selectedItemKey,
}: SortableListItemProperties<T>): JSX.Element => {
	const itemKey = getItemKey(item);
	const handleId = useId();
	const selectId = useId();
	const dragHandleLabel = getDragHandleLabel?.(item);
	const {
		attributes,
		isDragging,
		listeners,
		setNodeRef,
		transform,
		transition,
	} = useSortable({ data: { selectId }, id: itemKey });
	const isSelected = selectedItemKey !== null && itemKey === selectedItemKey;
	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	return (
		<ListItem
			$compact={compact}
			$isDragging={isDragging}
			$isSelected={isSelected}
			key={String(itemKey)}
			ref={(element) => {
				setNodeRef(element);

				if (itemRef === undefined) {
					return;
				}

				if (element === null) {
					itemRef.current.delete(itemKey);

					return;
				}

				itemRef.current.set(itemKey, element);
			}}
			style={style}
		>
			<DragHandle
				aria-label={dragHandleLabel ?? "Drag to reorder"}
				aria-labelledby={
					dragHandleLabel === undefined ? `${handleId} ${selectId}` : undefined
				}
				id={handleId}
				onClick={(event) => {
					event.stopPropagation();
				}}
				type="button"
				{...attributes}
				{...listeners}
			>
				<span aria-hidden="true">⋮⋮</span>
			</DragHandle>
			<SelectButton
				aria-pressed={isSelected}
				id={selectId}
				onClick={() => {
					onSelect(item);
				}}
				type="button"
			>
				{renderItem(item, isSelected)}
			</SelectButton>
			{endAdornment?.(item, isSelected)}
		</ListItem>
	);
};

const ListRows = <T,>({
	compact = false,
	endAdornment,
	getItemKey,
	isSortable,
	itemRef,
	items,
	label,
	onSelect,
	renderItem,
	selectedItemKey,
	sortableOptions,
}: ListRowsProperties<T>): JSX.Element => {
	if (!isSortable) {
		return (
			<ListElement aria-label={label}>
				{items.map((item) => {
					const itemKey = getItemKey(item);
					const isSelected =
						selectedItemKey !== null && itemKey === selectedItemKey;

					return (
						<ListItem
							$compact={compact}
							$isDragging={false}
							$isSelected={isSelected}
							key={String(itemKey)}
							ref={(element) => {
								if (itemRef === undefined) {
									return;
								}

								if (element === null) {
									itemRef.current.delete(itemKey);
									return;
								}

								itemRef.current.set(itemKey, element);
							}}
						>
							<SelectButton
								aria-pressed={isSelected}
								onClick={() => {
									onSelect(item);
								}}
								type="button"
							>
								{renderItem(item, isSelected)}
							</SelectButton>
							{endAdornment?.(item, isSelected)}
						</ListItem>
					);
				})}
			</ListElement>
		);
	}

	return (
		<DndContext
			accessibility={{ announcements }}
			collisionDetection={sortableOptions?.collisionDetection ?? closestCenter}
			onDragEnd={sortableOptions?.onDragEnd}
			onDragOver={sortableOptions?.onDragOver}
			onDragStart={sortableOptions?.onDragStart}
			sensors={sortableOptions?.sensors}
		>
			<SortableContext
				items={items.map((item) => getItemKey(item))}
				strategy={verticalListSortingStrategy}
			>
				<ListElement aria-label={label}>
					{items.map((item) => (
						<SortableListItem
							compact={compact}
							endAdornment={endAdornment}
							getDragHandleLabel={sortableOptions?.getDragHandleLabel}
							getItemKey={getItemKey}
							item={item}
							itemRef={itemRef}
							key={String(getItemKey(item))}
							onSelect={onSelect}
							renderItem={renderItem}
							selectedItemKey={selectedItemKey}
						/>
					))}
				</ListElement>
			</SortableContext>
		</DndContext>
	);
};

const List = <T,>({
	compact,
	disableMinHeight = false,
	emptyMessage,
	endAdornment,
	getItemKey,
	isSortable = false,
	itemRef,
	items,
	label,
	labelAlign,
	labelPlacement = "top",
	labelProps,
	labelWidth,
	onSelect,
	renderItem,
	selectedItemKey,
	sortableOptions,
}: ListProperties<T>): JSX.Element => {
	const defaultSensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 4 },
		}),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);
	const resolvedSortableOptions = {
		...sortableOptions,
		sensors: sortableOptions?.sensors ?? defaultSensors,
	};
	return (
		<ListWrapper $horizontal={labelPlacement === "left"}>
			{label === undefined && labelProps === undefined ? null : (
				<LabelContainer
					$horizontal={labelPlacement === "left"}
					$labelWidth={labelWidth}
				>
					<LabelRow label={label} textAlign={labelAlign} {...labelProps} />
				</LabelContainer>
			)}
			<Container $disableMinHeight={disableMinHeight}>
				{items.length === 0 ? (
					<EmptyState>{emptyMessage}</EmptyState>
				) : (
					<ListRows
						compact={compact}
						endAdornment={endAdornment}
						getItemKey={getItemKey}
						isSortable={isSortable}
						itemRef={itemRef}
						items={items}
						label={label}
						onSelect={onSelect}
						renderItem={renderItem}
						selectedItemKey={selectedItemKey}
						sortableOptions={resolvedSortableOptions}
					/>
				)}
			</Container>
		</ListWrapper>
	);
};

export default List;

const ListWrapper = styled.div<{ readonly $horizontal: boolean }>`
  display: flex;
  flex-direction: ${({ $horizontal }) => ($horizontal ? "row" : "column")};
  gap: ${({ $horizontal }) => ($horizontal ? "12px" : "0")};
  width: 100%;
  min-width: 0;
  min-height: 0;
`;

const LabelContainer = styled.div<{
	readonly $horizontal: boolean;
	readonly $labelWidth?: number;
}>`
  flex-shrink: 0;
  width: ${({ $horizontal, $labelWidth }) =>
		$horizontal && $labelWidth !== undefined ? `${$labelWidth}px` : "auto"};
  padding: ${({ $horizontal }) => ($horizontal ? "16px 0 0" : "8px 16px")};
`;

const Container = styled.section<{ readonly $disableMinHeight: boolean }>`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: ${({ $disableMinHeight }) => ($disableMinHeight ? "auto" : "0")};
  gap: 0.25rem;
`;

const EmptyState = styled.div`
  margin: 0;
  padding: 0;
`;

const ListElement = styled.ul`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  background: var(--md-sys-color-surface);
`;

const getListItemBackground = ({
	$isDragging,
	$isSelected,
}: {
	readonly $isDragging: boolean;
	readonly $isSelected: boolean;
}): string => {
	const unselectedBackground = $isDragging
		? "var(--md-sys-color-surface-container-high)"
		: "transparent";
	return $isSelected
		? "var(--md-sys-color-primary-container)"
		: unselectedBackground;
};

const ListItem = styled.li<{
	readonly $compact: boolean;
	readonly $isDragging: boolean;
	readonly $isSelected: boolean;
}>`
  --list-item-height: ${({ $compact }) => ($compact ? "48px" : "56px")};
  --list-item-focus-color: ${({ $isSelected }) =>
		$isSelected
			? "var(--md-sys-color-on-primary-container)"
			: "var(--md-sys-color-secondary)"};
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: var(--list-item-height);
  padding-inline: 16px;
  background: ${getListItemBackground};
  box-shadow: inset 0 -1px 0 var(--md-sys-color-outline-variant);
  color: ${({ $isSelected }) =>
		$isSelected
			? "var(--md-sys-color-on-primary-container)"
			: "var(--md-sys-color-on-surface)"};

  ${({ $isSelected }) =>
		$isSelected &&
		css`
    ${highContrastContainer("primary")}
    @media (prefers-contrast: more) {
      --md-sys-color-primary: var(--md-sys-color-on-primary-container);
    }
  `}

  &:last-child {
    box-shadow: none;
  }

  /* The drag library sets its transition inline. */
  @media (prefers-reduced-motion: reduce) {
    transition: none !important;
  }

  @media (forced-colors: active) {
    outline: ${({ $isSelected }) => ($isSelected ? "2px solid Highlight" : "none")};
    outline-offset: -2px;
  }
`;

const SelectButton = styled.button`
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  align-self: stretch;
  min-width: 0;
  min-height: var(--list-item-height);
  padding-block: calc((var(--list-item-height) - 1.5rem) / 2 - 4px);
  padding-inline: 0;
  border: 0;
  color: inherit;
  font: inherit;
  font-size: 1rem;
  line-height: 1.5rem;
  text-align: start;
  background: transparent;
  cursor: pointer;

  &:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }

  &:active {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }

  &:focus-visible {
    outline: 3px solid var(--list-item-focus-color);
    outline-offset: -3px;
  }
`;

const DragHandle = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: var(--md-sys-shape-corner-extra-small);
  background: transparent;
  color: inherit;
  cursor: grab;
  touch-action: none;

  &:hover {
    background: var(--md-sys-color-surface-container-high);
  }

  &:focus-visible {
    outline: 3px solid var(--list-item-focus-color);
    outline-offset: -3px;
  }
`;
