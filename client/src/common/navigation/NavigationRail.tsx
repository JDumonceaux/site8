import IconButton from "@common/button/icon-button/IconButton";
import { MenuIcon } from "@common/icons";
import * as Dialog from "@radix-ui/react-dialog";
import { type JSX, type ReactNode, useRef } from "react";
import { NavLink } from "react-router-dom";
import styled from "styled-components";

export type NavigationRailItem = {
	readonly icon: ReactNode;
	/**
	Also marks the item as current on pages below its path.
	*/
	readonly includesSubpages?: boolean;
	readonly label: string;
	readonly to: string;
};

type NavigationRailProps = {
	readonly action?: ReactNode;
	readonly className?: string;
	readonly expanded?: boolean;
	/**
	Shown after the destinations, such as a settings menu.
	*/
	readonly footer?: ReactNode;
	readonly items: readonly NavigationRailItem[];
	readonly label: string;
	readonly modal?: boolean;
	/**
	Without this, the rail has no menu button and stays as it is.
	*/
	readonly onExpandedChange?: (isExpanded: boolean) => void;
};

const NavigationRail = ({
	action,
	className,
	expanded = false,
	footer,
	items,
	label,
	modal = false,
	onExpandedChange,
}: NavigationRailProps): JSX.Element => {
	const triggerRef = useRef<HTMLButtonElement>(null);
	const isModalOpen = modal && expanded;

	const content = (
		isExpanded: boolean,
		shouldShowAction: boolean,
	): JSX.Element => (
		<>
			{onExpandedChange || action ? (
				<RailHeader>
					{onExpandedChange ? (
						<IconButton
							aria-expanded={expanded}
							aria-label={
								isExpanded ? "Collapse navigation" : "Expand navigation"
							}
							onClick={() => {
								onExpandedChange(!expanded);
							}}
							ref={isExpanded ? undefined : triggerRef}
						>
							<MenuIcon />
						</IconButton>
					) : null}
					{shouldShowAction ? action : null}
				</RailHeader>
			) : null}
			<Destinations>
				{items.map(
					({ icon, includesSubpages = false, label: itemLabel, to }) => (
						<RailLink
							$expanded={isExpanded}
							end={!includesSubpages}
							key={to}
							onClick={() => {
								if (isModalOpen) onExpandedChange?.(false);
							}}
							to={to}
						>
							<Indicator $expanded={isExpanded} aria-hidden="true">
								{icon}
							</Indicator>
							<Label $expanded={isExpanded}>{itemLabel}</Label>
						</RailLink>
					),
				)}
			</Destinations>
			{footer ? <RailFooter>{footer}</RailFooter> : null}
		</>
	);

	return (
		<>
			<Rail
				$expanded={expanded && !modal}
				aria-label={label}
				className={className}
			>
				{content(expanded && !modal, !isModalOpen)}
			</Rail>
			{modal ? (
				<Dialog.Root onOpenChange={onExpandedChange} open={isModalOpen}>
					<Dialog.Portal>
						<Overlay />
						<ModalRail
							aria-describedby={undefined}
							aria-modal="true"
							onCloseAutoFocus={(event) => {
								if (!triggerRef.current?.isConnected) {
									return;
								}

								event.preventDefault();
								triggerRef.current.focus();
							}}
						>
							<Dialog.Title asChild={true}>
								<VisuallyHidden>{label}</VisuallyHidden>
							</Dialog.Title>
							<nav aria-label={label}>{content(true, true)}</nav>
						</ModalRail>
					</Dialog.Portal>
				</Dialog.Root>
			) : null}
		</>
	);
};

export default NavigationRail;

const Rail = styled.nav<{ readonly $expanded: boolean }>`
	box-sizing: border-box;
	flex-shrink: 0;
	width: ${({ $expanded }) => ($expanded ? "256px" : "96px")};
	height: 100%;
	min-height: 100dvh;
	overflow-y: auto;
	background: var(--md-sys-color-surface-container);
	color: var(--md-sys-color-on-surface);
	transition: width var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard);
	@media (prefers-reduced-motion: reduce) { transition: none; }
`;

const RailHeader = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 12px;
	padding: 16px 24px;
`;

const Destinations = styled.div`
	display: flex;
	flex-direction: column;
	padding-block: 4px;
`;

const RailFooter = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 8px;
	padding-block: 8px 4px;
	border-top: 1px solid var(--md-sys-color-outline-variant);
`;

const RailLink = styled(NavLink)<{ readonly $expanded: boolean }>`
	position: relative;
	isolation: isolate;
	box-sizing: border-box;
	display: flex;
	flex-direction: ${({ $expanded }) => ($expanded ? "row" : "column")};
	align-items: center;
	min-height: 64px;
	gap: ${({ $expanded }) => ($expanded ? "12px" : "4px")};
	padding: ${({ $expanded }) => ($expanded ? "4px 16px" : "4px 0")};
	color: var(--md-sys-color-on-surface-variant);
	text-decoration: none;
	&:hover { background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent); text-decoration: none; }
	&:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
	&[aria-current="page"] { color: var(--md-sys-color-on-surface); }
	&[aria-current="page"] > span:first-child {
		background: ${({ $expanded }) => ($expanded ? "transparent" : "var(--md-sys-color-secondary-container)")};
		color: var(--md-sys-color-on-secondary-container);
	}
	&[aria-current="page"]::before {
		content: "";
		position: absolute;
		z-index: -1;
		inset: 4px 12px;
		border-radius: 28px;
		background: ${({ $expanded }) => ($expanded ? "var(--md-sys-color-secondary-container)" : "transparent")};
		@media (forced-colors: active) { border: 2px solid Highlight; }
	}
`;

const Indicator = styled.span<{ readonly $expanded: boolean }>`
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	width: ${({ $expanded }) => ($expanded ? "40px" : "56px")};
	height: 32px;
	border-radius: 16px;
	& > svg { width: 24px; height: 24px; }
`;

const Label = styled.span<{ readonly $expanded: boolean }>`
	font-size: ${({ $expanded }) => ($expanded ? "0.875rem" : "0.75rem")};
	line-height: 1rem;
	font-weight: 500;
	text-align: center;
`;

const Overlay = styled(Dialog.Overlay)`
	position: fixed;
	inset: 0;
	z-index: 1100;
	background: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);
`;

const ModalRail = styled(Dialog.Content)`
	position: fixed;
	inset-block: 0;
	inset-inline-start: 0;
	z-index: 1101;
	box-sizing: border-box;
	width: min(256px, 100vw);
	overflow-y: auto;
	border-start-end-radius: 16px;
	border-end-end-radius: 16px;
	background: var(--md-sys-color-surface-container);
	color: var(--md-sys-color-on-surface);
`;

const VisuallyHidden = styled.span`
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	white-space: nowrap;
	border: 0;
`;
