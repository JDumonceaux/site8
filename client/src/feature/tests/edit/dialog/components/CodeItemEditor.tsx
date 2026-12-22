import IconButton from "@common/button/icon-button/IconButton";
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from "@common/icons";
import Input from "@common/input/Input";
import { FORM_CONSTANTS } from "@lib/utils/constants";
import type { TestCode } from "@site8/shared";
import { type JSX, useMemo } from "react";
import styled from "styled-components";
import { CODE_TYPE_SUGGESTIONS } from "../code-type-suggestions";

type CodeItemEditorProps = {
	readonly code: TestCode;
	readonly index: number;
	readonly isFirst: boolean;
	readonly isLast: boolean;
	readonly onDelete: (id: number) => void;
	readonly onMoveDown: (index: number) => void;
	readonly onMoveUp: (index: number) => void;
	readonly onUpdate: (id: number, field: keyof TestCode, value: string) => void;
};

const CodeItemEditor = ({
	code,
	index,
	isFirst,
	isLast,
	onDelete,
	onMoveDown,
	onMoveUp,
	onUpdate,
}: CodeItemEditorProps): JSX.Element => {
	const dataList = useMemo(
		() => ({ data: CODE_TYPE_SUGGESTIONS, id: `type-suggestions-${code.id}` }),
		[code.id],
	);

	return (
		<CodeItem>
			<CodeHeader>
				<CodeLabel>Code block {index + 1}</CodeLabel>
				<CodeActions>
					<IconButton
						aria-label={`Move code block ${index + 1} up`}
						disabled={isFirst}
						onClick={() => {
							onMoveUp(index);
						}}
					>
						<ArrowUpIcon isAriaHidden={true} isFocusable={false} />
					</IconButton>
					<IconButton
						aria-label={`Move code block ${index + 1} down`}
						disabled={isLast}
						onClick={() => {
							onMoveDown(index);
						}}
					>
						<ArrowDownIcon isAriaHidden={true} isFocusable={false} />
					</IconButton>
					<IconButton
						aria-label={`Delete code block ${index + 1}`}
						onClick={() => {
							onDelete(code.id);
						}}
					>
						<TrashIcon isAriaHidden={true} isFocusable={false} />
					</IconButton>
				</CodeActions>
			</CodeHeader>
			<CodeFields>
				<SmallFormField>
					<Input.Text
						dataList={dataList}
						id={`type-${code.id}`}
						label="Type"
						onChange={(e) => {
							onUpdate(code.id, "type", e.target.value);
						}}
						placeholder="e.g. javascript, typescript"
						value={code.type}
					/>
				</SmallFormField>
				<SmallFormField>
					<Input.TextArea
						id={`content-${code.id}`}
						label="Content"
						onChange={(e) => {
							onUpdate(code.id, "content", e.target.value);
						}}
						placeholder="Enter code here..."
						rows={FORM_CONSTANTS.CODE_CONTENT_ROWS}
						value={code.content}
					/>
				</SmallFormField>
			</CodeFields>
		</CodeItem>
	);
};

export default CodeItemEditor;

const CodeItem = styled.div`
  padding: 8px 16px 16px;
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-medium);
  background: var(--md-sys-color-surface-container);
`;

const CodeHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const CodeLabel = styled.div`
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-title-small-size);
  font-weight: var(--md-sys-typescale-title-small-weight);
`;

const CodeActions = styled.div`
  display: flex;
  gap: 4px;
`;

const CodeFields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SmallFormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
