import {
	CloseIcon,
	DialogInfoIcon,
	DialogSuccessIcon,
	DialogWarningIcon,
	ErrorIcon,
} from "@common/icons";
import * as RadixDialog from "@radix-ui/react-dialog";
import { type JSX, useId } from "react";
import styled, { keyframes } from "styled-components";
import type { Size, Variant } from "./dialogVariants";
import { useDialogFocus } from "./useDialogFocus";

export type DialogProps = {
	/**
  Right-side action buttons in the structured footer
  */
	buttons?: React.ReactNode;
	/**
  Main body content
  */
	children: React.ReactNode;
	/**
  Props forwarded to the close button
  */
	closeButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
	/**
  Props forwarded to the dialog container
  */
	contentProps?: React.HTMLAttributes<HTMLDivElement>;
	/**
  Extra content below the button row (e.g. a confirm checkbox)
  */
	extra?: React.ReactNode;
	/**
  Optional freeform footer area (use structured props instead when possible)
  */
	footer?: React.ReactNode;
	/**
  Message area above buttons in the structured footer (e.g. validation errors)
  */
	footerMessage?: React.ReactNode;
	/**
  Render as a full-screen dialog on compact (≤600px) windows, for long forms
  */
	fullScreenOnCompact?: boolean;
	/**
  Optional actions rendered in the header bar (e.g. prev/next navigation)
  */
	headerActions?: React.ReactNode;
	/**
  Controls whether the dialog is open
  */
	isOpen: boolean;
	/**
  Accessible label text
  */
	label: string;
	/**
  Left side of the button row in the structured footer (e.g. delete button)
  */
	leftMenu?: React.ReactNode;
	/**
  Called when the open state should change (e.g. on close)
  */
	onOpenChange: (isOpen: boolean) => void;
	/**
  Dialog max-width size
  */
	size?: Size;
	/**
  Visual variant (determines the status icon)
  */
	variant?: Variant;
};

const ICONS: Record<Variant, JSX.Element | null> = {
	default: null,
	error: <ErrorIcon isAriaHidden={true} />,
	info: <DialogInfoIcon />,
	success: <DialogSuccessIcon />,
	warning: <DialogWarningIcon />,
};

const getIcon = (variant: Variant): JSX.Element | null => ICONS[variant];

const MaxWidth: Record<Size, string> = {
	lg: "80dvw",
	md: "70dvw",
	sm: "50dvw",
	xl: "95dvw",
};

const getMaxWidth = (size: Size): string => MaxWidth[size];

const DialogFooter = ({
	buttons,
	extra,
	footer,
	footerMessage,
	leftMenu,
}: Pick<
	DialogProps,
	"buttons" | "extra" | "footer" | "footerMessage" | "leftMenu"
>): JSX.Element | null => {
	const hasStructuredFooter =
		buttons !== undefined ||
		extra !== undefined ||
		footerMessage !== undefined ||
		leftMenu !== undefined;

	if (hasStructuredFooter) {
		return (
			<Footer>
				<FooterMessage aria-live="polite">{footerMessage}</FooterMessage>
				<FooterButtonRow>
					{leftMenu ? <FooterLeftMenu>{leftMenu}</FooterLeftMenu> : null}
					{buttons}
				</FooterButtonRow>
				{extra ?? null}
			</Footer>
		);
	}

	return footer === undefined ? null : (
		<Footer>
			<FooterRow>{footer}</FooterRow>
		</Footer>
	);
};

/**
 * A controlled, accessible dialog using Radix UI.
 */
const Dialog = ({
	buttons,
	children,
	closeButtonProps,
	contentProps,
	extra,
	footer,
	footerMessage,
	fullScreenOnCompact = false,
	headerActions,
	isOpen,
	label,
	leftMenu,
	onOpenChange,
	size = "md",
	variant = "default",
}: DialogProps): JSX.Element => {
	const titleId = useId();
	const focusHandlers = useDialogFocus();

	return (
		<RadixDialog.Root onOpenChange={onOpenChange} open={isOpen}>
			<RadixDialog.Portal>
				<Overlay />
				<Content
					aria-labelledby={titleId}
					aria-modal="true"
					data-full-screen-compact={fullScreenOnCompact ? "" : undefined}
					data-size={size}
					{...contentProps}
					{...focusHandlers}
				>
					<Header $hasIcon={variant !== "default" && !headerActions}>
						{getIcon(variant) ? (
							<StatusIcon>{getIcon(variant)}</StatusIcon>
						) : null}
						<Title asChild={true} id={titleId}>
							<span>{label}</span>
						</Title>
						{headerActions ? (
							<HeaderActions>{headerActions}</HeaderActions>
						) : null}
					</Header>
					<Body>{children}</Body>
					<DialogFooter
						buttons={buttons}
						extra={extra}
						footer={footer}
						footerMessage={footerMessage}
						leftMenu={leftMenu}
					/>
					<RadixDialog.Close asChild={true}>
						<CloseButton
							aria-label={closeButtonProps?.["aria-label"] ?? "Close dialog"}
							{...closeButtonProps}
							type={closeButtonProps?.type ?? "button"}
						>
							<CloseIcon isAriaHidden={true} isFocusable={false} />
						</CloseButton>
					</RadixDialog.Close>
				</Content>
			</RadixDialog.Portal>
		</RadixDialog.Root>
	);
};
export default Dialog;

/*
---------------- Styled Components ----------------
*/

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

// In a media query, rem follows the browser's text size setting.
const SHORT_SCREEN = "30rem";

const Overlay = styled(RadixDialog.Overlay)`
  position: fixed;
  inset: 0;
  z-index: 1100;
  background-color: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);

  &[data-state='closed'] {
    pointer-events: none;
    animation: ${fadeOut} 160ms ease both;
  }

  &[data-state='open'] {
    animation: ${fadeIn} 160ms ease both;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none !important;
  }
`;

const Content = styled(RadixDialog.Content)<{ "data-size": Size }>`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  transform-origin: center;
  z-index: 1100;
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
  border-radius: 28px;
  box-shadow: var(--shadow-elevated);
  max-width: ${({ "data-size": s }) => `max(20rem, ${getMaxWidth(s)})`};
  max-height: calc(100dvh - 2rem);
  min-height: min(8.75rem, calc(100dvh - 2rem));
  width: min(100%, calc(100dvw - 2rem));
  outline: none;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  resize: vertical;

  /* Too short to keep the title and buttons in view, so everything scrolls together. */
  @media (max-height: ${SHORT_SCREEN}) {
    overflow-y: auto;
  }

  @media (max-width: 600px) {
    &[data-full-screen-compact] {
      inset: 0;
      transform: none;
      width: 100dvw;
      max-width: none;
      height: 100dvh;
      max-height: none;
      border-radius: 0;
      resize: none;
    }
  }

  &[data-state='closed'] {
    pointer-events: none;
    animation: ${fadeOut} 160ms cubic-bezier(0.2, 0, 0, 1) both;
  }

  &[data-state='open'] {
    animation: ${fadeIn} 160ms cubic-bezier(0.2, 0, 0, 1) both;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none !important;
  }

  @media (forced-colors: active) {
    outline: 2px solid CanvasText;
  }
`;

const Header = styled.div<{ readonly $hasIcon: boolean }>`
  display: flex;
  flex-direction: ${({ $hasIcon }) => ($hasIcon ? "column" : "row")};
  align-items: center;
  gap: ${({ $hasIcon }) => ($hasIcon ? "1rem" : "0.5rem")};
  flex-shrink: 0;
  min-width: 0;
  padding: ${({ $hasIcon }) =>
		$hasIcon ? "1.5rem 4rem 0" : "1.5rem 4rem 0 1.5rem"};
  text-align: ${({ $hasIcon }) => ($hasIcon ? "center" : "left")};
`;

const StatusIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: var(--md-sys-color-secondary);
`;

const HeaderActions = styled.div`
  align-items: center;
  display: flex;
  gap: 0.125rem;
  margin-left: auto;
`;

const Title = styled(RadixDialog.Title)`
  min-width: 0;
  color: var(--md-sys-color-on-surface);
  font-size: 1.5rem;
  font-weight: 400;
  line-height: 2rem;
  text-wrap: balance;
`;

const Body = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 1rem 1.5rem 0.5rem;
  color: var(--md-sys-color-on-surface-variant);

  @media (max-height: ${SHORT_SCREEN}) {
    flex-shrink: 0;
    overflow-y: visible;
  }
`;

const Footer = styled.footer`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 0.35rem;
  padding: 0.5rem 1.5rem 1.5rem;
  width: 100%;
`;

const FooterRow = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
`;

const FooterMessage = styled.div`
  color: var(--md-sys-color-error);
  &:empty {
    display: none;
  }
`;

const FooterButtonRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: flex-end;
  width: 100%;

  /* A label wider than the dialog wraps instead of being cut. */
  & button {
    flex-shrink: 1;
    min-width: auto;
    max-width: 100%;
    white-space: normal;
  }
`;

const FooterLeftMenu = styled.div`
  margin-right: auto;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border-radius: 50%;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--md-sys-color-on-surface-variant);
  &:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  &:disabled {
    opacity: 0.38;
    cursor: not-allowed;
  }
`;
