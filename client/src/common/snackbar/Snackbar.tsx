import IconButton from "@common/button/icon-button/IconButton";
import { CloseIcon, CopyIcon } from "@common/icons";
import { SNACKBAR_DEFAULT_DURATION } from "@lib/utils/constants";
import { logError } from "@lib/utils/errorHandler";
import { useAppSelector } from "@store/store";
import {
	type FocusEvent,
	type HTMLAttributes,
	type JSX,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import styled from "styled-components";
import useSnackbar, { SnackbarVariants } from "./useSnackbar";

// The element stays open in the top layer, so messages show above any dialog and
// the live region is always there for screen readers.
const showInTopLayer = (element: HTMLOutputElement | null): void => {
	if (element?.matches(":popover-open") === false) element.showPopover();
};

type MessageInUse = {
	readonly inUseHandlers: Pick<
		HTMLAttributes<HTMLOutputElement>,
		"onBlur" | "onFocus" | "onPointerEnter" | "onPointerLeave"
	>;
	readonly isInUse: boolean;
};

/**
Tells whether the message is pointed at or has keyboard focus, and returns focus
to where it was when the message closes.
*/
const useMessageInUse = (isOpen: boolean): MessageInUse => {
	const [isPointedAt, setIsPointedAt] = useState(false);
	const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
	// Where focus was before it moved here; null while focus is elsewhere.
	const previousFocusRef = useRef<HTMLElement | null>(null);
	const isInUse = isPointedAt || hasKeyboardFocus;
	// A closed message can miss the leave and blur events.
	if (!isOpen && isInUse) {
		setIsPointedAt(false);
		setHasKeyboardFocus(false);
	}

	const handleFocus = (event: FocusEvent<HTMLOutputElement>): void => {
		// A click also focuses a button, but shouldn't hold the message open.
		setHasKeyboardFocus(event.target.matches(":focus-visible"));
		const { currentTarget, relatedTarget } = event;
		if (
			relatedTarget instanceof HTMLElement &&
			!currentTarget.contains(relatedTarget)
		) {
			previousFocusRef.current = relatedTarget;
		}
	};

	const handleBlur = (event: FocusEvent<HTMLOutputElement>): void => {
		if (event.currentTarget.contains(event.relatedTarget)) return;
		setHasKeyboardFocus(false);
		// Switching to another window also blurs, but focus comes back here.
		if (document.hasFocus()) previousFocusRef.current = null;
	};

	// Closing makes the buttons inert, which would drop focus to the page.
	useLayoutEffect(() => {
		if (isOpen) return;
		const previousFocus = previousFocusRef.current;
		previousFocusRef.current = null;
		if (previousFocus?.isConnected) previousFocus.focus();
	}, [isOpen]);

	return {
		inUseHandlers: {
			onBlur: handleBlur,
			onFocus: handleFocus,
			onPointerEnter: () => {
				setIsPointedAt(true);
			},
			onPointerLeave: () => {
				setIsPointedAt(false);
			},
		},
		isInUse,
	};
};

const Snackbar = (): JSX.Element | null => {
	const { closeSnackbar } = useSnackbar();
	const data = useAppSelector((state) => state.snackbar.data);
	const [isCopied, setIsCopied] = useState(false);
	// Keeps the closed message on screen until it has faded out.
	const [shownData, setShownData] = useState(data);
	const isOpen = data?.isOpen === true;
	const { inUseHandlers, isInUse } = useMessageInUse(isOpen);
	if (data !== null && data !== shownData) setShownData(data);

	// Kept: the effects below depend on it.
	const handleClose = useCallback(() => {
		try {
			closeSnackbar();
		} catch (error) {
			logError(error, { action: "close", componentName: "Snackbar" });
		}
	}, [closeSnackbar]);

	const handleCopy = async () => {
		const text = typeof data?.contents === "string" ? data.contents : "";
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text);
			setIsCopied(true);
			setTimeout(() => {
				setIsCopied(false);
			}, 1500);
		} catch (error) {
			logError(error, { action: "copy", componentName: "Snackbar" });
		}
	};

	// One timer here, rather than in each caller, so every message auto-dismisses
	// and a new message always restarts the countdown. It waits while in use.
	useEffect((): (() => void) | undefined => {
		const duration = data?.openDurationMs ?? SNACKBAR_DEFAULT_DURATION;
		if (!isOpen || isInUse || duration <= 0) return undefined;

		const timeout = setTimeout(handleClose, duration);
		return () => {
			clearTimeout(timeout);
		};
	}, [data, handleClose, isOpen, isInUse]);

	useEffect((): (() => void) | undefined => {
		if (isOpen) {
			const handleEscapeEvent = (event: KeyboardEvent): void => {
				if (event.key === "Escape") {
					handleClose();
				}
			};
			globalThis.addEventListener("keydown", handleEscapeEvent);
			return () => {
				globalThis.removeEventListener("keydown", handleEscapeEvent);
			};
		}

		return undefined;
	}, [handleClose, isOpen]);

	const contents = shownData?.contents ?? "";
	const variant = shownData?.variant ?? SnackbarVariants.INFO;
	const isCopyable = typeof contents === "string" && contents.length > 0;
	const isShowCloseButton = shownData?.showCloseButton === true;

	return (
		<StyledSnackbar
			$isOpen={isOpen}
			aria-atomic="true"
			aria-hidden={!isOpen}
			aria-live="polite"
			data-snackbar=""
			data-testid="snackbar"
			data-variant={variant}
			inert={!isOpen}
			{...inUseHandlers}
			onTransitionEnd={(event) => {
				// Cleared so that showing the same message again is announced.
				if (!isOpen && event.target === event.currentTarget) setShownData(null);
			}}
			popover="manual"
			ref={showInTopLayer}
		>
			<Message>{contents}</Message>
			{isCopyable && (
				<CopyButton
					aria-label={isCopied ? "Copied!" : "Copy to clipboard"}
					onClick={() => {
						void handleCopy();
					}}
					title={isCopied ? "Copied!" : "Copy to clipboard"}
				>
					<CopyIcon isAriaHidden={true} />
				</CopyButton>
			)}
			{isShowCloseButton && (
				<CloseButton
					aria-label="Close notification"
					disabled={!isOpen}
					onClick={handleClose}
				>
					<CloseIcon isAriaHidden={true} isFocusable={false} />
				</CloseButton>
			)}
		</StyledSnackbar>
	);
};
export default Snackbar;

const StyledSnackbar = styled.output<{
	readonly $isOpen: boolean;
}>`
  position: fixed;
  inset: auto auto calc(var(--layout-fixed-footer-space) + 16px) 50%;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: calc(100% - 32px);
  max-width: 672px;
  min-height: 48px;
  margin: 0;
  border: 0;
  border-radius: var(--md-sys-shape-corner-extra-small);
  padding: 4px 8px 4px 16px;
  background: var(--md-sys-color-inverse-surface);
  color: var(--md-sys-color-inverse-on-surface);
  box-shadow: var(--md-sys-elevation-level-3);
  opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
  pointer-events: ${({ $isOpen }) => ($isOpen ? "auto" : "none")};
  transform: translate(
    -50%,
    ${({ $isOpen }) => ($isOpen ? "0" : "calc(100% + 16px)")}
  );
  transition-property: opacity, transform;
  transition-duration: ${({ $isOpen }) => ($isOpen ? "var(--md-sys-motion-duration-short-4)" : "var(--md-sys-motion-duration-short-3)")};
  transition-timing-function: ${({ $isOpen }) =>
		$isOpen
			? "var(--md-sys-motion-easing-standard-decelerate)"
			: "var(--md-sys-motion-easing-standard-accelerate)"};

  @media (prefers-reduced-motion: reduce) {
    transform: translateX(-50%);
    transition: opacity var(--md-sys-motion-duration-short-2) var(--md-sys-motion-easing-standard);
  }

  @media (min-width: 600px) {
    width: max(344px, calc(100% - 48px));
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
  }

  @media print {
    display: none;
  }
`;

const Message = styled.div`
  flex: 1;
  min-width: 0;
  margin-inline-end: 8px;
  font-size: var(--md-sys-typescale-body-medium-size);
  line-height: 1.25rem;
  overflow-wrap: anywhere;
  max-height: 50dvh;
  overflow-y: auto;
`;

const ActionButton = styled(IconButton)`
  width: 48px;
  height: 48px;
  color: var(--md-sys-color-inverse-primary);

  &:focus-visible {
    outline-color: var(--md-sys-color-inverse-primary);
    outline-offset: -4px;
  }
`;

const CloseButton = styled(ActionButton)`
  &, &:disabled {
    color: var(--md-sys-color-inverse-on-surface);
  }
`;

const CopyButton = styled(ActionButton)`
  margin-inline-end: 2px;
`;
