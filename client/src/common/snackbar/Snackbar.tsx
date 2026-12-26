import { CloseIcon, CopyIcon } from "@common/icons";
import { SNACKBAR_DEFAULT_DURATION } from "@lib/utils/constants";
import { logError } from "@lib/utils/errorHandler";
import { useAppSelector } from "@store/store";
import { type JSX, useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import useSnackbar, { SnackbarVariants } from "./useSnackbar";

// The element stays open in the top layer, so messages show above any dialog and
// the live region is always there for screen readers.
const showInTopLayer = (element: HTMLElement | null): void => {
	if (element?.matches(":popover-open") === false) element.showPopover();
};

const Snackbar = (): JSX.Element | null => {
	const { closeSnackbar } = useSnackbar();
	const data = useAppSelector((state) => state.snackbar.data);
	const [isCopied, setIsCopied] = useState(false);
	// Keeps the closed message on screen until it has faded out.
	const [shownData, setShownData] = useState(data);
	const isOpen = data?.isOpen === true;
	if (data !== null && data !== shownData) setShownData(data);

	const handleClose = useCallback(() => {
		try {
			closeSnackbar();
		} catch (error) {
			logError(error, { action: "close", componentName: "Snackbar" });
		}
	}, [closeSnackbar]);

	const handleCopy = useCallback(async () => {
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
	}, [data]);

	// One timer here, rather than in each caller, so every message auto-dismisses
	// and a new message always restarts the countdown.
	useEffect((): (() => void) | undefined => {
		const duration = data?.openDurationMs ?? SNACKBAR_DEFAULT_DURATION;
		if (!isOpen || duration <= 0) return undefined;

		const timeout = setTimeout(handleClose, duration);
		return () => {
			clearTimeout(timeout);
		};
	}, [data, handleClose, isOpen]);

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
  border-radius: var(--border-radius-md);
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
  transition-duration: ${({ $isOpen }) => ($isOpen ? "180ms" : "160ms")};
  transition-timing-function: cubic-bezier(0.23, 1, 0.32, 1);

  @media (prefers-reduced-motion: reduce) {
    transform: translateX(-50%);
    transition: opacity 120ms cubic-bezier(0.23, 1, 0.32, 1);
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

// A span, because an output element may only hold inline content.
const Message = styled.span`
  flex: 1;
  min-width: 0;
  margin-inline-end: 8px;
  font-size: var(--font-size-sm);
  line-height: 1.25rem;
  overflow-wrap: anywhere;
  max-height: 50dvh;
  overflow-y: auto;
`;

const ActionButton = styled.button`
  flex: 0 0 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: var(--border-radius-circle);
  background: transparent;
  color: var(--md-sys-color-inverse-primary);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--md-sys-color-inverse-primary);
    outline-offset: -4px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.38;
  }
`;

const CloseButton = styled(ActionButton)`
  color: var(--md-sys-color-inverse-on-surface);
`;

const CopyButton = styled(ActionButton)`
  margin-inline-end: 2px;
`;
