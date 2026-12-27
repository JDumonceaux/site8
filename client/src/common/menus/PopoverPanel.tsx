import {
	type JSX,
	type KeyboardEvent as ReactKeyboardEvent,
	type ReactNode,
	useId,
	useRef,
} from "react";
import styled from "styled-components";
import type { RenderMenuTrigger } from "./menuTrigger";
import popoverEntrance from "./popoverEntrance";
import { useOutsidePress } from "./useOutsidePress";

const TEXT_FIELD_SELECTOR = "input, select, textarea";
const MENU_NAVIGATION_KEYS = new Set(["ArrowDown", "ArrowUp", "End", "Home"]);

const isTextField = (target: EventTarget): boolean =>
	target instanceof HTMLElement && target.matches(TEXT_FIELD_SELECTOR);

const getMenuItems = (panel: HTMLElement | null): HTMLElement[] =>
	Array.from(
		panel?.querySelectorAll<HTMLElement>(
			'[role="menuitem"], [role="menuitemradio"]',
		) ?? [],
	).filter(
		(item) =>
			item.getAttribute("aria-disabled") !== "true" &&
			!item.hasAttribute("disabled"),
	);

/**
The next text field or the first item, if Tab should stay in the panel. The
items share one tab stop, as in any menu.
*/
const getNextTabStop = (
	panel: HTMLElement | null,
	focused: HTMLElement,
	isBackward: boolean,
): HTMLElement | undefined => {
	const items = getMenuItems(panel);
	const stops = Array.from(
		panel?.querySelectorAll<HTMLElement>("*") ?? [],
	).filter(
		(element) =>
			element === items[0] ||
			(element.matches(TEXT_FIELD_SELECTOR) && element.matches(":enabled")),
	);
	const focusedStop = items.includes(focused) ? items[0] : focused;
	const index = stops.indexOf(focusedStop);
	const next = stops[index + (isBackward ? -1 : 1)];
	return index === -1 ? undefined : next;
};

/**
Where a navigation key moves from the current item, or from -1 when none has focus.
*/
const getNextIndex = (key: string, current: number, count: number): number => {
	switch (key) {
		case "ArrowDown": {
			return (current + 1) % count;
		}
		case "End": {
			return count - 1;
		}
		case "Home": {
			return 0;
		}
		default: {
			return current === -1 ? count - 1 : (current - 1 + count) % count;
		}
	}
};

type PopoverPanelProperties = {
	readonly children: ReactNode;
	readonly isOpen: boolean;
	readonly label: string;
	readonly onClose: () => void;
	readonly placement?: "bottom" | "top";
	readonly renderTrigger: RenderMenuTrigger;
};

const PopoverPanel = ({
	children,
	isOpen,
	label,
	onClose,
	placement = "bottom",
	renderTrigger,
}: PopoverPanelProperties): JSX.Element => {
	const rootRef = useRef<HTMLDivElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const menuId = useId();
	useOutsidePress(rootRef, isOpen, onClose);

	// The panel mounts only while open, so show it and focus its first item on attach.
	const attachPanel = (panel: HTMLDivElement | null): void => {
		panelRef.current = panel;
		// rootRef is not attached yet when the menu mounts already open.
		panel?.showPopover({ source: panel.parentElement ?? undefined });
		getMenuItems(panel)[0]?.focus({ preventScroll: true });
	};

	const handleTab = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
		const nextStop = getNextTabStop(
			panelRef.current,
			event.target as HTMLElement,
			event.shiftKey,
		);
		if (nextStop) {
			event.preventDefault();
			nextStop.focus();
		} else {
			onClose();
		}
	};

	const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
		if (isOpen && event.key === "Escape") {
			event.preventDefault();
			event.stopPropagation();
			onClose();
			const triggerElement = rootRef.current?.querySelector<HTMLElement>(
				"button, [href], [tabindex]:not([tabindex='-1'])",
			);
			triggerElement?.focus();
			return;
		}

		if (isOpen && event.key === "Tab") {
			handleTab(event);
			return;
		}

		if (
			!isOpen ||
			!MENU_NAVIGATION_KEYS.has(event.key) ||
			isTextField(event.target)
		) {
			return;
		}

		const menuItems = getMenuItems(panelRef.current);
		if (menuItems.length === 0) {
			return;
		}

		event.preventDefault();
		const currentIndex = menuItems.indexOf(
			document.activeElement as HTMLElement,
		);
		menuItems[getNextIndex(event.key, currentIndex, menuItems.length)]?.focus();
	};

	return (
		<Root onKeyDown={handleKeyDown} ref={rootRef}>
			{renderTrigger({
				"aria-controls": isOpen ? menuId : undefined,
				"aria-expanded": isOpen,
				"aria-haspopup": "menu",
			})}
			{isOpen ? (
				<Panel
					$placement={placement}
					aria-label={label}
					id={menuId}
					popover="manual"
					ref={attachPanel}
					role="menu"
				>
					{children}
				</Panel>
			) : null}
		</Root>
	);
};

export default PopoverPanel;

const Root = styled.div`
  position: relative;
  display: inline-block;
`;

const Panel = styled.div<{ $placement: "bottom" | "top" }>`
  position: fixed;
  inset: auto;
  position-area: ${({ $placement }) => ($placement === "bottom" ? "self-block-end" : "self-block-start")} span-self-inline-start;
  position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --fit-height, --fit-height flip-block;
  box-sizing: border-box;
  width: max-content;
  min-width: 112px;
  max-width: min(280px, 100vw);
  max-height: calc(100dvh - 32px);
  margin: 4px 0;
  border: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px 0;
  border-radius: 28px;
  background: var(--md-sys-color-surface-container);
  color: inherit;
  box-shadow: var(--md-sys-elevation-level-2);
  ${popoverEntrance}

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
  }
`;
