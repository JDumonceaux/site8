import Message from "@common/messages/Message";
import { TestList, TestsContainer } from "@feature/tests/testsPage.styles";
import type { Test } from "@site8/shared";
import type { JSX } from "react";
import TestItem from "./TestItem";

type TestsListProps = {
	readonly error?: Error | null;
	/**
	Explains why tests without a known group can't be edited
	*/
	readonly hasGroupsError?: boolean;
	readonly itemGroupIdMap: ReadonlyMap<number, number>;
	readonly items: readonly Test[];
	readonly onEditItem: (item: Test, groupId: number) => void;
};

const TestsList = ({
	error,
	hasGroupsError = false,
	itemGroupIdMap,
	items,
	onEditItem,
}: TestsListProps): JSX.Element => {
	if (items.length === 0) {
		return (
			<TestsContainer>
				{error ? "Failed to fetch" : "No tests match the current filters."}
			</TestsContainer>
		);
	}

	return (
		<TestsContainer>
			{hasGroupsError ? (
				<Message
					text="Some tests can’t be edited because their groups could not be loaded. Reload the page to try again."
					tone="error"
				/>
			) : null}
			<TestList>
				{items.map((item) => (
					<TestItem
						groupId={itemGroupIdMap.get(item.id)}
						item={item}
						key={item.id}
						onEdit={onEditItem}
					/>
				))}
			</TestList>
		</TestsContainer>
	);
};

export default TestsList;
