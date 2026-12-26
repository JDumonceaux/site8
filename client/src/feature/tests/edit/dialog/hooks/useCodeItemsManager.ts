import { FORM_CONSTANTS } from "@lib/utils/constants";
import type { TestCode } from "@site8/shared";
import { useCallback, useState } from "react";
import { withCodeIds } from "../utils";

type UseCodeItemsManagerResult = {
	readonly codeItems: TestCode[];
	readonly handleAddCode: () => void;
	readonly handleDeleteCode: (id: number) => void;
	readonly handleMoveCodeDown: (index: number) => void;
	readonly handleMoveCodeUp: (index: number) => void;
	readonly handleUpdateCode: (
		id: number,
		field: keyof TestCode,
		value: string,
	) => void;
	readonly resetCodeItems: (nextCodeItems?: readonly TestCode[]) => void;
};

export const useCodeItemsManager = (
	initialCode: readonly TestCode[] = [],
): UseCodeItemsManagerResult => {
	const [codeItems, setCodeItems] = useState(() => withCodeIds(initialCode));

	const handleAddCode = useCallback(() => {
		setCodeItems((current) => {
			const maxId = current.reduce((max, code) => Math.max(max, code.id), 0);

			return [
				...current,
				{
					content: "",
					id: maxId + 1,
					type: FORM_CONSTANTS.DEFAULT_CODE_TYPE,
				},
			];
		});
	}, []);

	const handleDeleteCode = useCallback((id: number) => {
		setCodeItems((current) => current.filter((code) => code.id !== id));
	}, []);

	const handleMoveCodeUp = useCallback((index: number) => {
		setCodeItems((current) =>
			index < 1 || index >= current.length
				? current
				: current
						.with(index - 1, current[index])
						.with(index, current[index - 1]),
		);
	}, []);

	const handleMoveCodeDown = useCallback((index: number) => {
		setCodeItems((current) =>
			index < 0 || index >= current.length - 1
				? current
				: current
						.with(index, current[index + 1])
						.with(index + 1, current[index]),
		);
	}, []);

	const handleUpdateCode = useCallback(
		(id: number, field: keyof TestCode, value: string) => {
			setCodeItems((current) =>
				current.map((code) =>
					code.id === id ? { ...code, [field]: value } : code,
				),
			);
		},
		[],
	);

	const resetCodeItems = useCallback(
		(nextCodeItems: readonly TestCode[] = []) => {
			setCodeItems(withCodeIds(nextCodeItems));
		},
		[],
	);

	return {
		codeItems,
		handleAddCode,
		handleDeleteCode,
		handleMoveCodeDown,
		handleMoveCodeUp,
		handleUpdateCode,
		resetCodeItems,
	};
};
