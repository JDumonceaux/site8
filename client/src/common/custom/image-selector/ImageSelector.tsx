import useAppSettings from "@app/useAppSettings";
import Switch from "@common/switch/Switch";
import useUnmatchedImages from "@hooks/useUnmatchedImages";
import type { ImageFile } from "@site8/shared";
import {
	type JSX,
	type KeyboardEvent,
	type MouseEvent,
	useCallback,
	useDeferredValue,
	useMemo,
	useState,
} from "react";
import styled from "styled-components";

export type ImageSelectorProps = {
	onSelectImage: (image: ImageFile | undefined) => void;
};

const ImageSelector = ({ onSelectImage }: ImageSelectorProps): JSX.Element => {
	const { setShowUnmatched, showUnmatched } = useAppSettings();
	const { data } = useUnmatchedImages();
	const [selectedItem, setSelectedItem] = useState<ImageFile | undefined>();

	const handleShowAll = useCallback((): void => {
		setSelectedItem(undefined);
	}, []);

	const handleShowUnmatched = useCallback(
		(isChecked: boolean): void => {
			setShowUnmatched(isChecked);
		},
		[setShowUnmatched],
	);

	const handleSelect = useCallback(
		(e: MouseEvent<HTMLButtonElement>): void => {
			e.preventDefault();
			const id = Number(e.currentTarget.id);
			const item = data?.find((x: ImageFile) => x.id === id);
			setSelectedItem(item);
			onSelectImage(item);
		},
		[data, onSelectImage],
	);

	const handleKeyboardSelect = useCallback(
		(e: KeyboardEvent<HTMLButtonElement>): void => {
			if (e.key !== "Enter") {
				return;
			}

			e.preventDefault();
			const id = Number(e.currentTarget.id);
			const item = data?.find((x: ImageFile) => x.id === id);
			setSelectedItem(item);
			onSelectImage(item);
		},
		[data, onSelectImage],
	);

	const filteredData = useMemo(() => {
		if (!data) {
			return [];
		}
		return selectedItem
			? data.filter((x: ImageFile) => x.id === selectedItem.id)
			: data;
	}, [data, selectedItem]);

	const itemCount = useDeferredValue(filteredData.length);

	return (
		<>
			<Controls>
				<button onClick={handleShowAll} type="button">
					Show All
				</button>
				<Switch
					{...(showUnmatched !== undefined && { checked: showUnmatched })}
					id="showUnmatched"
					label={showUnmatched ? "Hide Unmatched" : "Show Unmatched"}
					onCheckedChange={handleShowUnmatched}
				/>
				<Count>{itemCount}</Count>
			</Controls>
			<Grid>
				{filteredData.map((item) => (
					<ImageButton
						$selected={selectedItem?.id === item.id}
						id={String(item.id)}
						key={item.id}
						onClick={handleSelect}
						onKeyDown={handleKeyboardSelect}
						type="button"
					>
						<img alt={item.title ?? item.fileName} src={item.src} />
					</ImageButton>
				))}
			</Grid>
		</>
	);
};

ImageSelector.displayName = "ImageSelector";
export default ImageSelector;

/*
-- styles --
*/

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  button {
    font-size: 0.875rem;
  }
`;

const Count = styled.div`
  font-size: 0.875rem;
  font-weight: bold;
`;

const Grid = styled.div`
  display: grid;
  /* Using auto-fit for responsive columns */
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 0.5rem;
`;

const ImageButton = styled.button<{ $selected: boolean }>`
  padding: 0;
  border: ${({ $selected }) =>
		$selected
			? "2px solid var(--md-sys-color-primary)"
			: "1px solid var(--md-sys-color-outline-variant)"};
  border-radius: var(--md-sys-shape-corner-extra-small);
  overflow: hidden;
  background: transparent;
  cursor: pointer;

  img {
    display: block;
    width: 100%;
    height: auto;
  }

  &:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: 2px;
  }
`;
