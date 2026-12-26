import {
	cloneElement,
	isValidElement,
	type JSX,
	type KeyboardEvent as ReactKeyboardEvent,
	type ReactNode,
	useCallback,
	useId,
	useRef,
} from "react";
import styled from "styled-components";
import { useOutsidePress } from "./useOutsidePress";

const MENU_NAVIGATION_KEYS = new Set(["ArrowDown", "ArrowUp", "End", "Home"]);

/**
The item an arrow, Home or End key moves to; -1 means no item has focus yet.
*/
const getNextIndex = (
	key: string,
	currentIndex: number,
	itemCount: number,
): number => {
	switch (key) {
		case "ArrowDown": {
			return currentIndex === -1 ? 0 : (currentIndex + 1) % itemCount;
		}
		case "End": {
			return itemCount - 1;
		}
		case "Home": {
			return 0;
		}
		default: {
			return currentIndex === -1
				? itemCount - 1
				: (currentIndex - 1 + itemCount) % itemCount;
		}
	}
};

type PopoverPanelProperties = {
	readonly children: ReactNode;
	readonly isOpen: boolean;
	readonly label: string;
	readonly onClose: () => void;
	readonly placement?: "bottom" | "top";
	readonly trigger: ReactNode;
};

const PopoverPanel = ({
	children,
	isOpen,
	label,
	onClose,
	placement = "bottom",
	trigger,
}: PopoverPanelProperties): JSX.Element => {
	const rootRef = useRef<HTMLDivElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const menuId = useId();
	useOutsidePress(rootRef, isOpen, onClose);

	// The panel mounts only while open, so show it and focus its first item on attach.
	const attachPanel = useCallback((panel: HTMLDivElement | null): void => {
		panelRef.current = panel;
		// rootRef is not attached yet when the menu mounts already open.
		panel?.showPopover({ source: panel.parentElement ?? undefined });
		panel
			?.querySelector<HTMLElement>(
				'[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
			)
			?.focus({ preventScroll: true });
	}, []);

	const getMenuItems = (): HTMLElement[] =>
		Array.from(
			panelRef.current?.querySelectorAll<HTMLElement>(
				'[role="menuitem"], [role="menuitemradio"]',
			) ?? [],
		).filter(
			(item) =>
				item.getAttribute("aria-disabled") !== "true" &&
				!item.hasAttribute("disabled"),
		);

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
			onClose();
			return;
		}

		if (!isOpen || !MENU_NAVIGATION_KEYS.has(event.key)) {
			return;
		}

		const menuItems = getMenuItems();
		if (menuItems.length === 0) {
			return;
		}

		event.preventDefault();
		const currentIndex = menuItems.indexOf(
			document.activeElement as HTMLElement,
		);
		menuItems[
			getNextIndex(event.key, currentIndex, menuItems.length)
		]?.focus();
	};

	const triggerElement = isValidElement<{
		"aria-controls"?: string;
		"aria-expanded"?: boolean;
		"aria-haspopup"?: "menu";
	}>(trigger)
		? cloneElement(trigger, {
				"aria-controls": isOpen ? menuId : undefined,
				"aria-expanded": isOpen,
				"aria-haspopup": "menu",
			})
		: trigger;

	return (
		<Root onKeyDown={handleKeyDown} ref={rootRef}>
			{triggerElement}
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
  box-shadow: var(--shadow-level-2);
  animation: menu-enter 150ms cubic-bezier(0.2, 0, 0, 1);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
  }

  @keyframes menu-enter {
    from {
      opacity: 0;
      transform: scale(0.96) translateY(-4px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
`;
