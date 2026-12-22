import Button from "@common/button/Button";
import InputSelect from "@common/input/input-select/InputSelect";
import SideSheet from "@common/side-sheet/SideSheet";
import type { ListItem } from "@types";
import { type JSX, useMemo } from "react";
import styled from "styled-components";
import type { MatchedFilter } from "./useImages";

export type ImageFiltersDialogProps = {
	readonly availableFolders: readonly string[];
	readonly folderFilter: string;
	readonly isOpen: boolean;
	readonly matchedFilter: MatchedFilter;
	readonly onClose: () => void;
	readonly setFolderFilter: (folder: string) => void;
	readonly setMatchedFilter: (filter: MatchedFilter) => void;
};

const MATCHED_OPTIONS: ListItem[] = [
	{ display: "All", key: "all", value: "all" },
	{ display: "Matched only", key: "matchedOnly", value: "matchedOnly" },
	{ display: "Unmatched only", key: "unmatchedOnly", value: "unmatchedOnly" },
];

const ImageFiltersDialog = ({
	availableFolders,
	folderFilter,
	isOpen,
	matchedFilter,
	onClose,
	setFolderFilter,
	setMatchedFilter,
}: ImageFiltersDialogProps): JSX.Element => {
	const folderOptions = useMemo<ListItem[]>(
		() => [
			{ display: "All folders", key: "", value: "" },
			...availableFolders.map((folder) => ({
				display: folder,
				key: folder,
				value: folder,
			})),
		],
		[availableFolders],
	);

	const handleClearAll = (): void => {
		setMatchedFilter("all");
		setFolderFilter("");
	};

	return (
		<SideSheet
			applyText="Done"
			footerStart={
				<Button onClick={handleClearAll} variant="text">
					Clear all
				</Button>
			}
			isOpen={isOpen}
			onApply={onClose}
			onClose={onClose}
			title="Image filters"
		>
			<FilterGroup>
				<InputSelect
					dataList={MATCHED_OPTIONS}
					label="Status"
					onChange={(event) => {
						setMatchedFilter(event.target.value as MatchedFilter);
					}}
					value={matchedFilter}
				/>
			</FilterGroup>
			<FilterGroup>
				<InputSelect
					dataList={folderOptions}
					label="Folder"
					onChange={(event) => {
						setFolderFilter(event.target.value);
					}}
					value={folderFilter}
				/>
			</FilterGroup>
		</SideSheet>
	);
};

export default ImageFiltersDialog;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 16px;
`;
