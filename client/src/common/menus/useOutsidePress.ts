import { type RefObject, useEffect, useEffectEvent } from "react";

/**
Calls `onPress` when the pointer is pressed outside the element, while enabled.
*/
export const useOutsidePress = (
	ref: RefObject<HTMLElement | null>,
	isEnabled: boolean,
	onPress: () => void,
): void => {
	const handlePress = useEffectEvent(onPress);

	useEffect(() => {
		if (!isEnabled) return undefined;
		const handlePointerDown = (event: PointerEvent): void => {
			if (event.target instanceof Node && !ref.current?.contains(event.target))
				handlePress();
		};
		document.addEventListener("pointerdown", handlePointerDown);
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
		};
	}, [isEnabled, ref]);
};
