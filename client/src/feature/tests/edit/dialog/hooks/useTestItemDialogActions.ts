import { parseTags } from "@lib/utils/tags";
import type { Test, TestCode } from "@site8/shared";
import { useCallback } from "react";
import { CODE_TYPE_SUGGESTIONS } from "../codeTypeSuggestions";
import { getCodeToSave, withCodeIds } from "../utils";

export type TestItemValidationData = {
	comments?: string;
	groupId: number;
	name: string;
	tags?: string;
};

type UseTestItemDialogActionsArgs = {
	readonly clearErrors: () => void;
	readonly codeItems: readonly TestCode[];
	readonly comments: string;
	readonly item: null | Test;
	readonly name: string;
	readonly onClose: () => void;
	readonly onDelete?: (itemId: number) => void;
	readonly onSave: (updatedItem: Test, groupId: number) => void;
	readonly selectedGroupId: number;
	readonly tags: string;
	readonly validate: (data: TestItemValidationData) => boolean;
};

type UseTestItemDialogActionsResult = {
	readonly handleCancel: () => void;
	readonly handleCopy: () => void;
	readonly handleDelete: () => void;
	readonly handleSave: () => void;
};

const normalizeCodeType = (codeType: string): string => {
	const matchedSuggestion = CODE_TYPE_SUGGESTIONS.find(
		(suggestion) => suggestion.value.toLowerCase() === codeType.toLowerCase(),
	);

	return matchedSuggestion?.value ?? codeType;
};

export const useTestItemDialogActions = ({
	clearErrors,
	codeItems,
	comments,
	item,
	name,
	onClose,
	onDelete,
	onSave,
	selectedGroupId,
	tags,
	validate,
}: UseTestItemDialogActionsArgs): UseTestItemDialogActionsResult => {
	/**
	 * The test as the form shows it, or undefined when it is not valid.
	 */
	const getValidTest = useCallback((): Test | undefined => {
		const formData: TestItemValidationData = {
			comments: comments.trim() || undefined,
			groupId: selectedGroupId,
			name,
			tags: tags.trim() || undefined,
		};

		if (!validate(formData)) return undefined;

		return {
			...(item ?? { id: 0 }),
			code: getCodeToSave(item?.code, codeItems, normalizeCodeType),
			comments: formData.comments,
			name,
			tags: parseTags(tags),
		};
	}, [codeItems, comments, item, name, selectedGroupId, tags, validate]);

	const handleSave = useCallback(() => {
		const test = getValidTest();
		if (test) onSave(test, selectedGroupId);
	}, [getValidTest, onSave, selectedGroupId]);

	const handleCancel = useCallback(() => {
		clearErrors();
		onClose();
	}, [clearErrors, onClose]);

	const handleDelete = useCallback(() => {
		if (
			!item ||
			!onDelete ||
			// eslint-disable-next-line no-alert -- native confirm is the intended delete prompt; swapping in ConfirmationDialog would change the UI flow
			!globalThis.confirm(
				`Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
			)
		) {
			return;
		}

		onDelete(item.id);
	}, [item, onDelete]);

	const handleCopy = useCallback(() => {
		const test = getValidTest();
		if (!test) return;

		onSave(
			{ ...test, ...(test.code && { code: withCodeIds(test.code) }), id: 0 },
			selectedGroupId,
		);
	}, [getValidTest, onSave, selectedGroupId]);

	return {
		handleCancel,
		handleCopy,
		handleDelete,
		handleSave,
	};
};
