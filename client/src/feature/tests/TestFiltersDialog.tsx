import Button from "@common/button/Button";
import InputSelect from "@common/input/input-select/InputSelect";
import SideSheet from "@common/side-sheet/SideSheet";
import Switch from "@common/switch/Switch";
import type { ListItem } from "@types";
import type { JSX } from "react";
import styled from "styled-components";

export type TestFiltersDialogProps = {
	/**
	All available tags for filtering
	*/
	allTags: readonly string[];
	/**
	Whether grouped view is enabled
	*/
	isGrouped: boolean;
	/**
	Whether the dialog is open
	*/
	isOpen: boolean;
	/**
	Callback when dialog should close
	*/
	onClose: () => void;
	/**
	Current section filter value
	*/
	sectionFilter: string;
	/**
	All available section names for filtering
	*/
	sectionNames: readonly string[];
	/**
	Callback to update isGrouped state
	*/
	setIsGrouped: (isGroupedView: boolean) => void;
	/**
	Callback to update section filter
	*/
	setSectionFilter: (section: string) => void;
	/**
	Callback to update tag filter
	*/
	setTagFilter: (tag: string) => void;
	/**
	Current tag filter value
	*/
	tagFilter: string;
};

/**
 * Dialog component for managing test list filters.
 * Allows users to toggle grouped view and filter by section and tags.
 */
const TestFiltersDialog = ({
	allTags,
	isGrouped,
	isOpen,
	onClose,
	sectionFilter,
	sectionNames,
	setIsGrouped,
	setSectionFilter,
	setTagFilter,
	tagFilter,
}: TestFiltersDialogProps): JSX.Element => {
	const sectionOptions: ListItem[] = [
		{ display: "All sections", key: "all", value: "all" },
		...sectionNames.map((name) => ({ display: name, key: name, value: name })),
	];
	const tagOptions: ListItem[] = [
		{ display: "All tags", key: "all", value: "all" },
		...allTags.map((tag) => ({ display: tag, key: tag, value: tag })),
	];

	const handleClearAll = (): void => {
		setSectionFilter("all");
		setTagFilter("all");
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
			title="Filters"
		>
			<Switch
				checked={isGrouped}
				id="tests-grouped"
				label="Group by section"
				onCheckedChange={setIsGrouped}
			/>
			<FilterGroup>
				<InputSelect
					dataList={sectionOptions}
					disabled={!isGrouped}
					id="section-filter"
					label="Section"
					onChange={(event) => {
						setSectionFilter(event.target.value);
					}}
					value={sectionFilter}
				/>
			</FilterGroup>
			<FilterGroup>
				<InputSelect
					dataList={tagOptions}
					disabled={!isGrouped}
					id="tag-filter"
					label="Tag"
					onChange={(event) => {
						setTagFilter(event.target.value);
					}}
					value={tagFilter}
				/>
			</FilterGroup>
		</SideSheet>
	);
};

export default TestFiltersDialog;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 16px;
`;
