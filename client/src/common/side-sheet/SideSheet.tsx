import Button from "@common/button/Button";
import IconButton from "@common/button/icon-button/IconButton";
import { useDialogFocus } from "@common/dialog/useDialogFocus";
import { CloseIcon } from "@common/icons";
import Tooltip from "@common/tooltip/Tooltip";
import * as RadixDialog from "@radix-ui/react-dialog";
import type { JSX, ReactNode } from "react";
import styled, { css, keyframes } from "styled-components";

const FOCUSABLE_SELECTOR =
	'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

type StandardSideSheetProps = {
	readonly "aria-label": string;
	readonly children: ReactNode;
	readonly className?: string;
	readonly variant: "standard";
};

type ModalSideSheetProps = {
	readonly applyText?: string;
	readonly cancelText?: string;
	readonly children: ReactNode;
	readonly dir?: "ltr" | "rtl";
	readonly disableContentScroll?: boolean;
	readonly footerStart?: ReactNode;
	readonly isApplyDisabled?: boolean;
	readonly isApplying?: boolean;
	readonly isOpen: boolean;
	readonly onApply: () => void;
	readonly onClose: () => void;
	readonly title?: string;
	readonly variant?: "modal";
	readonly width?: string;
};

type SideSheetProps = ModalSideSheetProps | StandardSideSheetProps;

const ModalSideSheet = ({
	applyText = "Apply",
	cancelText = "Cancel",
	children,
	dir,
	disableContentScroll = false,
	footerStart,
	isApplyDisabled = false,
	isApplying = false,
	isOpen,
	onApply,
	onClose,
	title = "Settings",
	width = "400px",
}: ModalSideSheetProps): JSX.Element => {
	const focusHandlers = useDialogFocus();

	return (
		<RadixDialog.Root
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			open={isOpen}
		>
			<RadixDialog.Portal>
				<Overlay />
				<ModalContent
					$width={width}
					aria-describedby={undefined}
					aria-modal="true"
					dir={dir}
					{...focusHandlers}
					onOpenAutoFocus={(event) => {
						focusHandlers.onOpenAutoFocus(event);
						// Start on the first control in the body rather than the close
						// button, so its tooltip doesn't pop up every time the sheet opens.
						const container = event.currentTarget;
						const firstControl =
							container instanceof HTMLElement
								? container.querySelector<HTMLElement>(
										`[data-side-sheet-body] :is(${FOCUSABLE_SELECTOR})`,
									)
								: null;
						if (!firstControl) {
							return;
						}

						event.preventDefault();
						firstControl.focus();
					}}
				>
					<SideSheetHeader>
						<RadixDialog.Title asChild={true}>
							<SideSheetTitle>{title}</SideSheetTitle>
						</RadixDialog.Title>
						<Tooltip
							content="Close side sheet"
							isHoverableContentDisabled={true}
							trigger={
								<RadixDialog.Close asChild={true}>
									<IconButton aria-label="Close side sheet">
										<CloseIcon isAriaHidden={true} />
									</IconButton>
								</RadixDialog.Close>
							}
						/>
					</SideSheetHeader>
					<SideSheetBody
						$disableScroll={disableContentScroll}
						data-side-sheet-body=""
					>
						{children}
					</SideSheetBody>
					<SideSheetActions>
						{footerStart ? <FooterStart>{footerStart}</FooterStart> : null}
						<Button onClick={onClose} size="sm" type="button" variant="text">
							{cancelText}
						</Button>
						<Button
							disabled={isApplying || isApplyDisabled}
							onClick={onApply}
							size="sm"
							type="button"
							variant="primary"
						>
							{applyText}
						</Button>
					</SideSheetActions>
				</ModalContent>
			</RadixDialog.Portal>
		</RadixDialog.Root>
	);
};

const SideSheet = (props: SideSheetProps): JSX.Element => {
	if (props.variant === "standard") {
		return (
			<StandardSurface
				aria-label={props["aria-label"]}
				className={props.className}
			>
				{props.children}
			</StandardSurface>
		);
	}
	return <ModalSideSheet {...props} />;
};

export default SideSheet;

const surface = css`
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	min-width: 0;
	color: var(--md-sys-color-on-surface);
`;

const StandardSurface = styled.aside`
	${surface}
	min-height: 100%;
	border-inline-start: 1px solid var(--md-sys-color-outline-variant);
	background: var(--md-sys-color-surface);
`;

const fadeIn = keyframes`
	from { opacity: 0; }
	to { opacity: 1; }
`;

const fadeOut = keyframes`
	from { opacity: 1; }
	to { opacity: 0; }
`;

const slideIn = keyframes`
	from { translate: 100% 0; }
	to { translate: 0 0; }
`;

const slideOut = keyframes`
	from { translate: 0 0; }
	to { translate: 100% 0; }
`;

const slideInRtl = keyframes`
	from { translate: -100% 0; }
	to { translate: 0 0; }
`;

const slideOutRtl = keyframes`
	from { translate: 0 0; }
	to { translate: -100% 0; }
`;

const Overlay = styled(RadixDialog.Overlay)`
	position: fixed;
	inset: 0;
	z-index: 1100;
	background: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);
	&[data-state="open"] { animation: ${fadeIn} 180ms ease-out; }
	&[data-state="closed"] { animation: ${fadeOut} 180ms ease-out; pointer-events: none; }
	@media (prefers-reduced-motion: reduce) { animation: none !important; }
`;

const ModalContent = styled(RadixDialog.Content)<{ readonly $width: string }>`
	${surface}
	position: fixed;
	inset-block: 0;
	inset-inline-end: 0;
	z-index: 1101;
	timeline-scope: --side-sheet-body;
	width: min(${({ $width }) => $width}, 100vw);
	max-height: 100dvh;
	border-start-start-radius: var(--md-sys-shape-corner-large);
	border-end-start-radius: var(--md-sys-shape-corner-large);
	background: var(--md-sys-color-surface-container-low);
	box-shadow: var(--md-sys-elevation-level-3);
	&[data-state="open"] { animation: ${slideIn} 180ms ease-out; }
	&[data-state="closed"] { animation: ${slideOut} 180ms ease-out; pointer-events: none; }
	&:dir(rtl)[data-state="open"] { animation-name: ${slideInRtl}; }
	&:dir(rtl)[data-state="closed"] { animation-name: ${slideOutRtl}; }
	@media (prefers-reduced-motion: reduce) { animation: none !important; }
	@media (forced-colors: active) { border: 1px solid CanvasText; }
`;

export const SideSheetHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	flex-shrink: 0;
	padding: 16px 24px;
`;

export const SideSheetTitle = styled.div.attrs({
	"aria-level": 2,
	role: "heading",
})`
	min-width: 0;
	margin: 0;
	color: var(--md-sys-color-on-surface);
	font-family: var(--md-sys-typescale-font);
	font-size: var(--md-sys-typescale-title-large-size);
	font-weight: var(--md-sys-typescale-title-large-weight);
	line-height: var(--md-sys-typescale-title-large-line-height);
	letter-spacing: var(--md-sys-typescale-title-large-tracking);
`;

export const SideSheetHeaderActions = styled.div`
	display: inline-flex;
	align-items: center;
	gap: 0.35rem;
`;

export const SideSheetBody = styled.div<{ readonly $disableScroll?: boolean }>`
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-height: 0;
	min-width: 0;
	overflow-y: ${({ $disableScroll }) => ($disableScroll ? "hidden" : "auto")};
	scroll-timeline: ${({ $disableScroll }) => ($disableScroll ? "none" : "--side-sheet-body block")};
	padding: 8px 24px 0;
	gap: 0.25rem;
	font-size: var(--md-sys-typescale-body-medium-size);
	line-height: var(--md-sys-typescale-body-medium-line-height);
	letter-spacing: var(--md-sys-typescale-body-medium-tracking);
`;

const FooterStart = styled.div`
	margin-inline-end: auto;
`;

// Not applied when the body has nothing to scroll.
const contentBelowDivider = keyframes`
	from, to { border-top-color: var(--md-sys-color-outline-variant); }
`;

export const SideSheetActions = styled.div`
	display: flex;
	flex-shrink: 0;
	justify-content: flex-end;
	gap: 0.5rem;
	padding: 16px 24px 24px;
	border-top: 1px solid transparent;
	@supports (animation-timeline: scroll()) {
		animation: ${contentBelowDivider} linear backwards;
		animation-timeline: --side-sheet-body;
		animation-range: 0% calc(100% - 1px);
	}
`;
