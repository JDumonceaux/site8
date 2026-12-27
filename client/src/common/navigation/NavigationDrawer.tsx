import IconButton from "@common/button/icon-button/IconButton";
import { useDialogFocus } from "@common/dialog/useDialogFocus";
import { CloseIcon } from "@common/icons";
import * as Dialog from "@radix-ui/react-dialog";
import type { JSX, ReactNode } from "react";
import { NavLink } from "react-router-dom";
import styled, { css, keyframes } from "styled-components";

type NavigationDrawerProps = {
	readonly children: ReactNode;
	readonly isOpen: boolean;
	readonly label: string;
	readonly onClose: () => void;
	readonly variant: "modal" | "standard";
};

const NavigationDrawer = ({
	children,
	isOpen,
	label,
	onClose,
	variant,
}: NavigationDrawerProps): JSX.Element | null => {
	const focusHandlers = useDialogFocus();

	if (variant === "standard") {
		return isOpen ? (
			<StandardDrawer aria-label={label}>{children}</StandardDrawer>
		) : null;
	}

	return (
		<Dialog.Root
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			open={isOpen}
		>
			<Dialog.Portal>
				<Overlay />
				<ModalDrawer
					aria-describedby={undefined}
					aria-modal="true"
					{...focusHandlers}
				>
					<DrawerHeader>
						<Dialog.Title asChild={true}>
							<span>{label}</span>
						</Dialog.Title>
						<Dialog.Close asChild={true}>
							<IconButton aria-label="Close navigation">
								<CloseIcon isAriaHidden={true} />
							</IconButton>
						</Dialog.Close>
					</DrawerHeader>
					<Navigation aria-label={label}>{children}</Navigation>
				</ModalDrawer>
			</Dialog.Portal>
		</Dialog.Root>
	);
};

export default NavigationDrawer;

const drawer = css`
	box-sizing: border-box;
	width: min(360px, 100vw);
	color: var(--md-sys-color-on-surface);
	background: var(--md-sys-color-surface-container-low);
	border-start-end-radius: 16px;
	border-end-end-radius: 16px;
	overflow-y: auto;
`;

const StandardDrawer = styled.nav`
	${drawer}
	height: calc(100dvh - var(--layout-header-height, 64px));
	position: sticky;
	top: var(--layout-header-height, 64px);
	padding-block: 8px;
	@media print { display: none; }
`;

const slideIn = keyframes`
	from { transform: translateX(-100%); }
	to { transform: translateX(0); }
`;

const slideOut = keyframes`
	from { transform: translateX(0); }
	to { transform: translateX(-100%); }
`;

const fadeIn = keyframes`
	from { opacity: 0; }
	to { opacity: 1; }
`;

const fadeOut = keyframes`
	from { opacity: 1; }
	to { opacity: 0; }
`;

// Radix waits only for keyframe animations, not transitions, before removing it.
const Overlay = styled(Dialog.Overlay)`
	position: fixed;
	inset: 0;
	z-index: 1100;
	background: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);
	&[data-state="open"] { animation: ${fadeIn} var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard-decelerate); }
	&[data-state="closed"] { animation: ${fadeOut} var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard-accelerate); pointer-events: none; }
	@media (prefers-reduced-motion: reduce) { animation: none !important; }
`;

const ModalDrawer = styled(Dialog.Content)`
	${drawer}
	position: fixed;
	inset-block: 0;
	inset-inline-start: 0;
	z-index: 1101;
	&[data-state="open"] { animation: ${slideIn} var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard-decelerate); }
	&[data-state="closed"] { animation: ${slideOut} var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard-accelerate); pointer-events: none; }
	&:dir(rtl)[data-state="open"] { animation: none; }
	&:dir(rtl)[data-state="closed"] { animation: none; }
	@media (prefers-reduced-motion: reduce) { animation: none !important; }
	@media (forced-colors: active) { border: 1px solid CanvasText; }
`;

const DrawerHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 64px;
	padding: 0 16px 0 28px;
	font-size: 1.25rem;
`;

const Navigation = styled.nav`
	padding-block: 8px;
`;

export const NavigationDrawerLink = styled(NavLink)`
	display: flex;
	align-items: center;
	gap: 12px;
	min-height: 56px;
	box-sizing: border-box;
	margin-inline: 12px;
	padding-inline: 16px;
	border-radius: 28px;
	color: var(--md-sys-color-on-surface-variant);
	font-size: 0.875rem;
	font-weight: 500;
	line-height: 1.25rem;
	text-decoration: none;
	&:hover { background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent); text-decoration: none; }
	&[aria-current="page"] {
		color: var(--md-sys-color-on-secondary-container);
		background: var(--md-sys-color-secondary-container);
	}
	&:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
	&[aria-current="page"]:focus-visible { outline-color: currentColor; }
	@media (forced-colors: active) {
		&[aria-current="page"] {
			forced-color-adjust: none;
			background: Highlight;
			color: HighlightText;
		}
	}
`;
