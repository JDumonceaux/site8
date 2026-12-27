import Button from "@common/button/Button";
import IconButton from "@common/button/icon-button/IconButton";
import { useDialogFocus } from "@common/dialog/useDialogFocus";
import { CloseIcon } from "@common/icons";
import * as RadixDialog from "@radix-ui/react-dialog";
import {
	type JSX,
	type PointerEvent,
	type ReactNode,
	useId,
	useRef,
	useState,
} from "react";
import styled, { keyframes } from "styled-components";

type BottomSheetProps = {
	readonly children: ReactNode;
	readonly isOpen: boolean;
	readonly onClose: () => void;
	readonly title: string;
	readonly variant?: "modal" | "standard";
};

const DRAG_THRESHOLD = 8;
const DISMISS_DISTANCE = 120;
const FLICK_VELOCITY = 0.6;

const BottomSheet = ({
	children,
	isOpen,
	onClose,
	title,
	variant = "modal",
}: BottomSheetProps): JSX.Element | null => {
	type DragPosition = {
		readonly height: number;
		readonly offset: number;
	};
	type DragState = {
		readonly collapsedHeight: number;
		readonly expandedHeight: number;
		lastTime: number;
		lastY: number;
		moved: boolean;
		readonly pointerId: number;
		readonly startHeight: number;
		readonly startY: number;
		velocity: number;
	};
	const titleId = useId();
	const surfaceRef = useRef<HTMLDivElement>(null);
	const bodyRef = useRef<HTMLDivElement>(null);
	const focusHandlers = useDialogFocus();
	const dragRef = useRef<DragState | null>(null);
	const suppressClickRef = useRef(false);
	const [expanded, setExpanded] = useState(false);
	const [position, setPosition] = useState<DragPosition | null>(null);

	if (!isOpen && (expanded || position !== null)) {
		setExpanded(false);
		setPosition(null);
	}

	// The surface mounts only while open, so clear leftover drag state on attach.
	const attachSurface = (surface: HTMLDivElement | null): void => {
		surfaceRef.current = surface;
		if (surface === null) {
			return;
		}

		dragRef.current = null;
		suppressClickRef.current = false;
	};

	const startDrag = (event: PointerEvent<HTMLButtonElement>): void => {
		const surface = surfaceRef.current;
		const body = bodyRef.current;
		if (!surface || !body || dragRef.current || event.button !== 0) return;
		const { height } = surface.getBoundingClientRect();
		const naturalHeight =
			surface.offsetHeight - body.clientHeight + body.scrollHeight;
		const expandedHeight = Math.max(
			0,
			window.innerHeight - (window.innerWidth > 640 ? 56 : 72),
		);
		dragRef.current = {
			collapsedHeight: Math.min(
				naturalHeight,
				window.innerHeight / 2,
				expandedHeight,
			),
			expandedHeight,
			lastTime: event.timeStamp,
			lastY: event.clientY,
			moved: false,
			pointerId: event.pointerId,
			startHeight: height,
			startY: event.clientY,
			velocity: 0,
		};
		suppressClickRef.current = false;
		event.currentTarget.setPointerCapture(event.pointerId);
		setPosition({ height, offset: 0 });
	};

	const moveDrag = (event: PointerEvent<HTMLButtonElement>): void => {
		const drag = dragRef.current;
		if (drag?.pointerId !== event.pointerId) return;
		const distance = event.clientY - drag.startY;
		if (!drag.moved && Math.abs(distance) < DRAG_THRESHOLD) return;
		drag.moved = true;
		drag.velocity =
			(event.clientY - drag.lastY) /
			Math.max(1, event.timeStamp - drag.lastTime);
		drag.lastY = event.clientY;
		drag.lastTime = event.timeStamp;
		const height = Math.min(
			drag.expandedHeight,
			Math.max(drag.collapsedHeight, drag.startHeight - distance),
		);
		setPosition({
			height,
			offset: Math.max(0, distance - (drag.startHeight - drag.collapsedHeight)),
		});
	};

	const finishDrag = (
		event: PointerEvent<HTMLButtonElement>,
		wasCancelled: boolean,
	): void => {
		const drag = dragRef.current;
		if (drag?.pointerId !== event.pointerId) return;
		dragRef.current = null;
		if (!drag.moved) {
			setPosition(null);
			return;
		}
		suppressClickRef.current = !wasCancelled;
		if (!wasCancelled) {
			const distance = event.clientY - drag.startY;
			const velocity =
				event.timeStamp - drag.lastTime > 100 ? 0 : drag.velocity;
			const offset = Math.max(
				0,
				distance - (drag.startHeight - drag.collapsedHeight),
			);
			if (
				offset > Math.min(DISMISS_DISTANCE, drag.collapsedHeight / 3) ||
				(offset > DRAG_THRESHOLD && velocity > FLICK_VELOCITY)
			) {
				onClose();
			} else {
				const height = Math.min(
					drag.expandedHeight,
					Math.max(drag.collapsedHeight, drag.startHeight - distance),
				);
				setExpanded(
					velocity < -FLICK_VELOCITY ||
						(velocity <= FLICK_VELOCITY &&
							height > (drag.collapsedHeight + drag.expandedHeight) / 2),
				);
			}
		}
		setPosition(null);
	};

	const content = (
		<>
			<HandleRow>
				<Handle
					aria-expanded={expanded}
					aria-label={
						expanded ? "Collapse bottom sheet" : "Expand bottom sheet"
					}
					data-bottom-sheet-handle=""
					onClick={() => {
						if (suppressClickRef.current) {
							suppressClickRef.current = false;
							return;
						}
						setExpanded((value) => !value);
					}}
					onLostPointerCapture={(event) => {
						finishDrag(event, true);
					}}
					onPointerCancel={(event) => {
						finishDrag(event, true);
					}}
					onPointerDown={startDrag}
					onPointerMove={moveDrag}
					onPointerUp={(event) => {
						finishDrag(event, false);
					}}
					variant="ghost"
				>
					<HandleBar aria-hidden="true" />
				</Handle>
				<CloseButton aria-label="Close bottom sheet" onClick={onClose}>
					<CloseIcon isAriaHidden={true} />
				</CloseButton>
			</HandleRow>
			<Body ref={bodyRef}>
				{variant === "modal" ? (
					<RadixDialog.Title asChild={true}>
						<Title>{title}</Title>
					</RadixDialog.Title>
				) : (
					<Title id={titleId}>{title}</Title>
				)}
				{children}
			</Body>
		</>
	);
	const surface = (
		<Surface
			$dragging={position !== null}
			$expanded={expanded}
			ref={attachSurface}
			style={
				position
					? {
							height: position.height,
							maxHeight: "none",
							transform: `translateY(${position.offset}px)`,
						}
					: undefined
			}
		>
			{content}
		</Surface>
	);

	if (variant === "standard") {
		return isOpen ? (
			<StandardRegion aria-label={title}>{surface}</StandardRegion>
		) : null;
	}
	return (
		<RadixDialog.Root
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			open={isOpen}
		>
			<RadixDialog.Portal>
				<Overlay />
				<RadixDialog.Content
					aria-describedby={undefined}
					aria-modal="true"
					asChild={true}
					{...focusHandlers}
				>
					{surface}
				</RadixDialog.Content>
			</RadixDialog.Portal>
		</RadixDialog.Root>
	);
};

export default BottomSheet;

const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const fadeOut = keyframes`from { opacity: 1; } to { opacity: 0; }`;

const slideIn = keyframes`from { translate: 0 100%; } to { translate: 0 0; }`;
const slideOut = keyframes`from { translate: 0 0; } to { translate: 0 100%; }`;

const Overlay = styled(RadixDialog.Overlay)`
	position: fixed;
	inset: 0;
	z-index: 1100;
	background: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);
	&[data-state="open"] { animation: ${fadeIn} var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard-decelerate); }
	&[data-state="closed"] { animation: ${fadeOut} var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard-accelerate); pointer-events: none; }
	@media (prefers-reduced-motion: reduce) { animation: none !important; }
`;

const StandardRegion = styled.aside`
	position: relative;
	z-index: 1000;
`;

const Surface = styled.div<{
	readonly $dragging: boolean;
	readonly $expanded: boolean;
}>`
	box-sizing: border-box;
	position: fixed;
	inset-inline: 0;
	bottom: 0;
	z-index: 1101;
	display: flex;
	flex-direction: column;
	width: min(100%, 640px);
	height: ${({ $expanded }) => ($expanded ? "calc(100dvh - 72px)" : "auto")};
	max-height: ${({ $expanded }) => ($expanded ? "calc(100dvh - 72px)" : "50dvh")};
	margin-inline: auto;
	overflow: hidden;
	interpolate-size: allow-keywords;
	border-radius: var(--md-sys-shape-corner-extra-large) var(--md-sys-shape-corner-extra-large) 0 0;
	background: var(--md-sys-color-surface-container-low);
	color: var(--md-sys-color-on-surface);
	box-shadow: var(--md-sys-elevation-level-3);
	transition: ${({ $dragging }) => ($dragging ? "none" : "height var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard), transform var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard)")};
	&[data-state="open"] { animation: ${slideIn} var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard-decelerate); }
	&[data-state="closed"] { animation: ${slideOut} var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard-accelerate); pointer-events: none; }
	@media (min-width: 641px) {
		width: min(640px, calc(100% - 112px));
		height: ${({ $expanded }) => ($expanded ? "calc(100dvh - 56px)" : "auto")};
		max-height: ${({ $expanded }) => ($expanded ? "calc(100dvh - 56px)" : "50dvh")};
	}
	@media (prefers-reduced-motion: reduce) { animation: none !important; transition: none; }
	@media (forced-colors: active) { border: 1px solid CanvasText; }
`;

const HandleRow = styled.div`
	position: relative;
	display: flex;
	justify-content: center;
	flex-shrink: 0;
`;

const Handle = styled(Button)`
	width: 48px;
	min-width: 48px;
	height: 48px;
	padding: 0;
	touch-action: none;
	cursor: grab;
	&:active { cursor: grabbing; }
`;

const HandleBar = styled.span`
	display: block;
	width: 32px;
	height: 4px;
	border-radius: 999px;
	background: var(--md-sys-color-on-surface-variant);
`;

const CloseButton = styled(IconButton)`
	position: absolute;
	inset-inline-end: 8px;
	top: 0;
`;

const Body = styled.div`
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	gap: 16px;
	min-height: 0;
	overflow-y: auto;
	padding: 0 24px calc(24px + env(safe-area-inset-bottom));
	overscroll-behavior: contain;
`;

const Title = styled.span`
	font-size: 1.25rem;
	line-height: 1.4;
`;
