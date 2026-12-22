const FOCUSABLE_SELECTOR =
	'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
Disabled and hidden controls ignore `focus()`, so check that it worked.
*/
const didFocus = (element: HTMLElement | null): boolean => {
	element?.focus();
	return element?.matches(":focus") ?? false;
};

/**
Everything before the chip in the document, nearest first.
*/
const getPrecedingElements = (chip: Element): Element[] => {
	const preceding: Element[] = [];
	for (let node: Element | null = chip; node; node = node.parentElement) {
		let sibling = node.previousElementSibling;
		while (sibling) {
			preceding.push(sibling);
			sibling = sibling.previousElementSibling;
		}
	}
	return preceding;
};

const focusNearest = (
	followingChips: readonly Element[],
	preceding: readonly Element[],
): void => {
	for (const next of followingChips) {
		if (didFocus(next.querySelector<HTMLElement>("[data-chip-primary]"))) {
			return;
		}
	}
	for (const element of preceding) {
		const controls = [
			element,
			...element.querySelectorAll(FOCUSABLE_SELECTOR),
		].filter(
			(control): control is HTMLElement =>
				control instanceof HTMLElement && control.matches(FOCUSABLE_SELECTOR),
		);
		if (controls.toReversed().some((control) => didFocus(control))) return;
	}
};

/**
Calls `onRemove`. If that removes a chip holding focus, focus moves to the next
chip, or else to the nearest control before it, so keyboard users keep their place.
*/
export const removeChip = (
	chip: Element | null,
	onRemove: () => void,
): void => {
	if (!chip?.contains(document.activeElement)) {
		onRemove();
		return;
	}

	// Read the surroundings first: they can't be found from a detached chip.
	const preceding = getPrecedingElements(chip);
	const followingChips: Element[] = [];
	let sibling = chip.nextElementSibling;
	while (sibling) {
		if (sibling.matches("[data-chip]")) followingChips.push(sibling);
		sibling = sibling.nextElementSibling;
	}

	onRemove();
	// React commits the removal after this event; a timeout runs after that.
	setTimeout(() => {
		if (chip.isConnected || document.activeElement !== document.body) return;
		focusNearest(followingChips, preceding);
	});
};
