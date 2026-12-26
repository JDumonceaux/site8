import IconButton from "@common/button/icon-button/IconButton";
import { AddIcon } from "@common/icons";
import Input from "@common/input/Input";
import { SectionHeading } from "@common/typography/Typography";
import type { TestCode, TestGroup } from "@site8/shared";
import type { FieldError } from "@types";
import type { JSX } from "react";
import styled from "styled-components";
import type { TestItemValidationData } from "../hooks/useTestItemDialogActions";
import {
	EmptyMessage,
	FormField,
	LabelRow,
} from "../testItemEditDialog.styles";
import CodeItemEditor from "./CodeItemEditor";

type FormErrors = Partial<Record<keyof TestItemValidationData, string>>;

type TestItemFormFieldsProps = {
	readonly availableGroups: readonly TestGroup[];
	readonly codeItems: readonly TestCode[];
	readonly comments: string;
	readonly errors: FormErrors;
	readonly name: string;
	readonly onAddCode: () => void;
	readonly onCommentsChange: (value: string) => void;
	readonly onDeleteCode: (id: number) => void;
	readonly onGroupChange: (value: string) => void;
	readonly onMoveCodeDown: (index: number) => void;
	readonly onMoveCodeUp: (index: number) => void;
	readonly onNameBlur: () => void;
	readonly onNameChange: (value: string) => void;
	readonly onTagsChange: (value: string) => void;
	readonly onUpdateCode: (
		id: number,
		field: keyof TestCode,
		value: string,
	) => void;
	readonly selectedGroupId: number;
	readonly tags: string;
};

const toFieldErrors = (error: string | undefined): FieldError[] | undefined => {
	return error ? [{ message: error }] : undefined;
};

const TestItemFormFields = ({
	availableGroups,
	codeItems,
	comments,
	errors,
	name,
	onAddCode,
	onCommentsChange,
	onDeleteCode,
	onGroupChange,
	onMoveCodeDown,
	onMoveCodeUp,
	onNameBlur,
	onNameChange,
	onTagsChange,
	onUpdateCode,
	selectedGroupId,
	tags,
}: TestItemFormFieldsProps): JSX.Element => {
	return (
		<>
			<Input.Text
				errors={toFieldErrors(errors.name)}
				id="name"
				isRequired={true}
				label="Name"
				onBlur={onNameBlur}
				onChange={(e) => {
					onNameChange(e.target.value);
				}}
				value={name}
			/>
			<Input.Select
				dataList={availableGroups.map((group) => ({
					display: `${group.sectionName ?? "Unknown Section"}- ${group.name}- ${group.id}`,
					key: String(group.id),
					value: String(group.id),
				}))}
				errors={toFieldErrors(errors.groupId)}
				id="group"
				isRequired={true}
				label="Group"
				onChange={(e) => {
					onGroupChange(e.target.value);
				}}
				value={String(selectedGroupId)}
			/>
			<Input.Text
				errors={toFieldErrors(errors.tags)}
				id="tags"
				label="Tags (comma-separated)"
				onChange={(e) => {
					onTagsChange(e.target.value);
				}}
				placeholder="e.g. ai, react, nodejs"
				value={tags}
			/>
			<FormField>
				<LabelRow>
					<CodeItemsTitle id="code-items-title">Code items</CodeItemsTitle>
					<IconButton aria-label="Add code item" onClick={onAddCode}>
						<AddIcon />
					</IconButton>
				</LabelRow>
				{codeItems.length === 0 ? (
					<EmptyMessage>
						No code items yet. Select Add code item to create one.
					</EmptyMessage>
				) : (
					codeItems.map((code, index) => (
						<CodeItemEditor
							code={code}
							index={index}
							isFirst={index === 0}
							isLast={index === codeItems.length - 1}
							key={code.id}
							onDelete={onDeleteCode}
							onMoveDown={onMoveCodeDown}
							onMoveUp={onMoveCodeUp}
							onUpdate={onUpdateCode}
						/>
					))
				)}
			</FormField>
			<Input.TextArea
				errors={toFieldErrors(errors.comments)}
				id="comments"
				label="Comments"
				onChange={(e) => {
					onCommentsChange(e.target.value);
				}}
				rows={4}
				value={comments}
			/>
		</>
	);
};

export default TestItemFormFields;

const CodeItemsTitle = styled(SectionHeading)`
  margin: 0;
`;
