import IconButton from "@common/button/icon-button/IconButton";
import { ChevronRightIcon, EditIcon } from "@common/icons";
import {
	ExpandButton,
	ExpandChevron,
	MetaItem,
	TestItem as StyledTestItem,
	Tag,
	TagsContainer,
	TestComments,
	TestItemHeader,
	TestItemName,
	TestMeta,
} from "@feature/tests/testsPage.styles";
import type { Test } from "@site8/shared";
import { type JSX, useState } from "react";
import styled from "styled-components";
import CodeBlock from "./CodeBlock";

type TestItemProps = {
	/**
	Unknown until the groups load; the test can't be edited or moved before then,
	because saving sends its group.
	*/
	readonly groupId?: number;
	readonly item: Test;
	readonly onEdit: (item: Test, groupId: number) => void;
};

const TestItem = ({ groupId, item, onEdit }: TestItemProps): JSX.Element => {
	const [isExpanded, setIsExpanded] = useState(false);

	const toggleExpanded = (): void => {
		setIsExpanded((prev) => !prev);
	};

	const handleEdit = (): void => {
		if (groupId !== undefined) onEdit(item, groupId);
	};

	const handleDragStart = (event: React.DragEvent<HTMLLIElement>): void => {
		const { dataTransfer } = event;
		dataTransfer.setData(
			"application/json",
			JSON.stringify({ currentGroupId: groupId, itemId: item.id }),
		);
		dataTransfer.effectAllowed = "move";
	};

	return (
		<StyledTestItem
			draggable={groupId !== undefined}
			onDragStart={handleDragStart}
		>
			<TestItemHeader>
				<ExpandButton
					aria-expanded={isExpanded}
					onClick={toggleExpanded}
					type="button"
				>
					<ExpandChevron $isExpanded={isExpanded}>
						<ChevronRightIcon isAriaHidden={true} isFocusable={false} />
					</ExpandChevron>
					<TestItemName>{item.name}</TestItemName>
				</ExpandButton>
				{item.tags && item.tags.length > 0 ? (
					<TagsContainer aria-label="Tags">
						{item.tags.map((tag: string) => (
							<Tag key={tag}>{tag}</Tag>
						))}
					</TagsContainer>
				) : null}
				<IconButton
					aria-label={`Edit ${item.name}`}
					disabled={groupId === undefined}
					onClick={handleEdit}
				>
					<EditIcon isAriaHidden={true} />
				</IconButton>
			</TestItemHeader>
			{isExpanded ? (
				<ExpandedBody>
					{item.code != null && item.code.length > 0
						? item.code.map((codeBlock) => (
								<CodeBlock
									code={codeBlock.content}
									key={codeBlock.id}
									type={codeBlock.type}
								/>
							))
						: null}
					{item.comments ? <TestComments>{item.comments}</TestComments> : null}
					<TestMeta>
						<MetaItem>ID: {item.id}</MetaItem>
					</TestMeta>
				</ExpandedBody>
			) : null}
		</StyledTestItem>
	);
};

export default TestItem;

const ExpandedBody = styled.div`
  padding: 0 12px 8px;
`;
