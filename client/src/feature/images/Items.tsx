import IconButton from "@common/button/icon-button/IconButton";
import { CheckIcon, EditIcon } from "@common/icons";
import { SectionHeading } from "@common/typography/Typography";
import { ENDPOINT_IMAGE_THUMBNAIL } from "@lib/utils/constants";
import type { ImageItem } from "@types";
import { type DragEvent, type JSX, memo, type SyntheticEvent } from "react";
import styled from "styled-components";
import { IMAGE_DRAG_TYPE } from "./imageDrag";

type ItemsProps = {
	readonly items?: readonly ImageItem[];
	readonly onCardDragStart: (src: string) => void;
	readonly onCardEdit: (image: ImageItem) => void;
	readonly onCardSelect: (src: string) => void;
	readonly selectedSrcs: ReadonlySet<string>;
};

const capitalizePart = (value: string): string => {
	return value
		.split(" ")
		.filter(Boolean)
		.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
		.join(" ");
};

const formatFolderLabel = (folderPath: string): string => {
	return folderPath
		.split("/")
		.filter(Boolean)
		.map((part) => capitalizePart(part.replaceAll(/[-_]/gu, " ")))
		.join(" / ");
};

type ImageCardProps = Pick<
	ItemsProps,
	"onCardDragStart" | "onCardEdit" | "onCardSelect"
> & {
	readonly isSelected: boolean;
	readonly item: ImageItem;
};

// Memoized so that selecting one image does not render every card again.
const ImageCard = memo(
	({
		isSelected,
		item,
		onCardDragStart,
		onCardEdit,
		onCardSelect,
	}: ImageCardProps): JSX.Element => (
		<Card
			$selected={isSelected}
			draggable={true}
			onDragStart={(event: DragEvent<HTMLElement>) => {
				const { dataTransfer } = event;
				dataTransfer.effectAllowed = "move";
				dataTransfer.setData(IMAGE_DRAG_TYPE, item.src);
				onCardDragStart(item.src);
			}}
		>
			<SelectButton
				aria-label={`Select ${item.title}`}
				aria-pressed={isSelected}
				onClick={() => {
					onCardSelect(item.src);
				}}
				type="button"
			>
				<ImageElement
					alt=""
					loading="lazy"
					onError={(event: SyntheticEvent<HTMLImageElement>) => {
						// The server could not make a small version. If the original fails
						// too, stop there.
						const { currentTarget } = event;
						if (currentTarget.getAttribute("src") !== item.src) {
							currentTarget.setAttribute("src", item.src);
						}
					}}
					src={ENDPOINT_IMAGE_THUMBNAIL(item.src)}
				/>
				{isSelected ? (
					<SelectedMark>
						<CheckIcon isAriaHidden={true} isFocusable={false} />
					</SelectedMark>
				) : null}
			</SelectButton>
			<CardFooter>
				<CardText>
					<CardTitle>{item.title}</CardTitle>
					{item.isMatched ? <MatchLabel>Matched</MatchLabel> : null}
				</CardText>
				<IconButton
					aria-label={`Edit ${item.title}`}
					onClick={() => {
						onCardEdit(item);
					}}
				>
					<EditIcon />
				</IconButton>
			</CardFooter>
		</Card>
	),
);

ImageCard.displayName = "ImageCard";

const Items = memo(
	({
		items,
		onCardDragStart,
		onCardEdit,
		onCardSelect,
		selectedSrcs,
	}: ItemsProps): JSX.Element | null => {
		if (!items || items.length === 0) {
			return null;
		}

		const groupedItems = Map.groupBy(items, (item) =>
			item.currentFolder ? formatFolderLabel(item.currentFolder) : "Root",
		);

		return (
			<Container>
				{[...groupedItems].map(([folder, folderItems]) => (
					<FolderSection key={folder}>
						<FolderHeading>{folder}</FolderHeading>
						<Grid>
							{folderItems.map((item) => (
								<ImageCard
									isSelected={selectedSrcs.has(item.src)}
									item={item}
									key={item.src}
									onCardDragStart={onCardDragStart}
									onCardEdit={onCardEdit}
									onCardSelect={onCardSelect}
								/>
							))}
						</Grid>
					</FolderSection>
				))}
			</Container>
		);
	},
);

Items.displayName = "Items";

export default Items;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const FolderSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FolderHeading = styled(SectionHeading)`
  margin: 0;
`;

const Grid = styled.div`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
`;

// The browser skips the cards that are off screen, about 240px high each.
const Card = styled.article<{ $selected: boolean }>`
  content-visibility: auto;
  contain-intrinsic-size: auto 240px;
  overflow: hidden;
  border: 1px solid
    ${({ $selected }) =>
			$selected
				? "var(--md-sys-color-primary)"
				: "var(--md-sys-color-outline-variant)"};
  border-radius: var(--md-sys-shape-corner-medium);
  background: ${({ $selected }) =>
		$selected
			? "var(--md-sys-color-secondary-container)"
			: "var(--md-sys-color-surface-container-low)"};
  outline: ${({ $selected }) =>
		$selected ? "1px solid var(--md-sys-color-primary)" : "none"};
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  @media (forced-colors: active) {
    outline-color: Highlight;
  }
`;

const SelectButton = styled.button`
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: none;
  cursor: inherit;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: currentColor;
    opacity: 0;
    pointer-events: none;
  }

  &:hover::after {
    opacity: 0.08;
  }

  &:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: -3px;
  }
`;

const ImageElement = styled.img`
  display: block;
  width: 100%;
  height: 180px;
  object-fit: cover;
`;

const SelectedMark = styled.span`
  position: absolute;
  top: 8px;
  left: 8px;
  display: inline-flex;
  padding: 2px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
`;

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 4px 4px 12px;
`;

const CardText = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const CardTitle = styled.div`
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-title-small-size);
  font-weight: var(--md-sys-typescale-title-small-weight);
  line-height: var(--md-sys-typescale-title-small-line-height);
  overflow-wrap: anywhere;
`;

const MatchLabel = styled.span`
  color: var(--md-sys-color-tertiary);
  font-size: var(--md-sys-typescale-label-small-size);
  font-weight: 500;
`;
