import type { Test, TestCode } from "@site8/shared";
import { useCallback } from "react";
import { CODE_TYPE_SUGGESTIONS } from "../codeTypeSuggestions";
import { getCodeToSave, parseTags, withCodeIds } from "../utils";

type TestItemValidationData = {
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
	const handleSave = useCallback(() => {
		const formData: TestItemValidationData = {
			comments: comments.trim() || undefined,
			groupId: selectedGroupId,
			name,
			tags: tags.trim() || undefined,
		};

		if (!validate(formData)) {
			return;
		}

		const code = getCodeToSave(item?.code, codeItems, normalizeCodeType);

		const itemToSave: Test = item
			? {
					...item,
					code,
					comments: comments.trim() || undefined,
					name,
					tags: parseTags(tags),
				}
			: {
					code,
					comments: comments.trim() || undefined,
					id: 0,
					name,
					tags: parseTags(tags),
				};

		onSave(itemToSave, selectedGroupId);
	}, [
		codeItems,
		comments,
		item,
		name,
		onSave,
		selectedGroupId,
		tags,
		validate,
	]);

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
		if (!item) return;

		const copiedItem: Test = {
			...item,
			...(item.code && { code: withCodeIds(item.code) }),
			id: 0,
		};

		onSave(copiedItem, selectedGroupId);
	}, [item, onSave, selectedGroupId]);

	return {
		handleCancel,
		handleCopy,
		handleDelete,
		handleSave,
	};
};
