import * as TooltipRadix from "@radix-ui/react-tooltip";
import {
	type FocusEvent,
	Fragment,
	isValidElement,
	type JSX,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from "react";

import { keyframes, styled } from "styled-components";

const TOOLTIP_LINGER_DURATION_MS = 300;

const useTooltipLinger = (
	onClose: () => void,
	isEnabled: boolean,
): { clear: () => void; schedule: () => void } => {
	const closeTimerRef = useRef<null | ReturnType<typeof setTimeout>>(null);

	const clear = (): void => {
		if (closeTimerRef.current === null) {
			return;
		}

		clearTimeout(closeTimerRef.current);
		closeTimerRef.current = null;
	};

	const schedule = (): void => {
		if (!isEnabled) return;

		clear();
		closeTimerRef.current = setTimeout(() => {
			onClose();
			closeTimerRef.current = null;
		}, TOOLTIP_LINGER_DURATION_MS);
	};

	useEffect(
		() => () => {
			if (closeTimerRef.current !== null) clearTimeout(closeTimerRef.current);
		},
		[],
	);

	return { clear, schedule };
};

const useTooltipOpenState = (
	tooltipProps: TooltipRadix.TooltipProps | undefined,
	isHoverableContentDisabled: boolean,
): {
	onContentBlur: (event: FocusEvent<HTMLDivElement>) => void;
	onContentFocus: () => void;
	onEscapeKeyDown: () => void;
	onOpenChange: (isOpen: boolean) => void;
	open: boolean;
} => {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(
		tooltipProps?.defaultOpen ?? false,
	);
	const isControlled = tooltipProps?.open !== undefined;
	const dismissImmediatelyRef = useRef(false);
	const closeTimerRef = useTooltipLinger(() => {
		setUncontrolledOpen(false);
	}, !isControlled && !isHoverableContentDisabled);

	const handleOpenChange = (isNextOpen: boolean): void => {
		tooltipProps?.onOpenChange?.(isNextOpen);
		if (isControlled) return;

		closeTimerRef.clear();
		if (isNextOpen) {
			dismissImmediatelyRef.current = false;
			setUncontrolledOpen(true);
		} else if (isHoverableContentDisabled || dismissImmediatelyRef.current) {
			dismissImmediatelyRef.current = false;
			setUncontrolledOpen(false);
		} else {
			closeTimerRef.schedule();
		}
	};

	const handleContentBlur = (event: FocusEvent<HTMLDivElement>): void => {
		if (
			!(event.relatedTarget instanceof Node) ||
			!event.currentTarget.contains(event.relatedTarget)
		) {
			closeTimerRef.schedule();
		}
	};

	const handleEscapeKeyDown = (): void => {
		dismissImmediatelyRef.current = true;
		closeTimerRef.clear();
		if (!isControlled) setUncontrolledOpen(false);
	};

	return {
		onContentBlur: handleContentBlur,
		onContentFocus: closeTimerRef.clear,
		onEscapeKeyDown: handleEscapeKeyDown,
		onOpenChange: handleOpenChange,
		open: tooltipProps?.open ?? uncontrolledOpen,
	};
};

export type TooltipProps = {
	/**
  Optional actions displayed below the supporting text
  */
	actions?: ReactNode;
	/**
  Which edge of the trigger the tooltip lines up with, defaults to "end"
  */
	align?: TooltipRadix.TooltipContentProps["align"];
	/**
  Supporting text displayed inside the tooltip
  */
	content?: ReactNode;
	/**
  Delay before showing tooltip (ms), defaults to 0
  */
	delayDuration?: number;
	/**
  Disable hoverable content in provider
  */
	isHoverableContentDisabled?: boolean;
	/**
  Disable portalling inside a browser top-layer container.
  */
	isPortalled?: boolean;
	/**
  Optional headline displayed above the supporting text
  */
	title?: ReactNode;
	/**
  Props for the Tooltip.Root
  */
	tooltipProps?: TooltipRadix.TooltipProps;
	/**
  Element that triggers the tooltip
  */
	trigger?: ReactNode;
	/**
  Color for the trigger element
  */
	triggerColor?: string;
	/**
  Props for the Tooltip.Trigger
  */
	triggerProps?: TooltipRadix.TooltipTriggerProps;
};

const Tooltip = ({
	actions,
	align = "end",
	content,
	delayDuration,
	isHoverableContentDisabled = false,
	isPortalled = true,
	title,
	tooltipProps,
	trigger,
	triggerColor,
	triggerProps,
}: TooltipProps): JSX.Element | null => {
	const openState = useTooltipOpenState(
		tooltipProps,
		isHoverableContentDisabled,
	);

	if (!trigger || (!content && !title && !actions)) return null;

	const isTriggerElement = isValidElement(trigger);
	const ContentContainer = isPortalled ? TooltipRadix.Portal : Fragment;

	return (
		<TooltipRadix.Provider disableHoverableContent={isHoverableContentDisabled}>
			<TooltipRadix.Root
				{...tooltipProps}
				delayDuration={delayDuration ?? tooltipProps?.delayDuration ?? 0}
				onOpenChange={openState.onOpenChange}
				open={openState.open}
			>
				<StyledTrigger
					{...(triggerColor !== undefined && { $color: triggerColor })}
					asChild={isTriggerElement}
					tabIndex={0}
					{...triggerProps}
				>
					{isTriggerElement ? trigger : <span>{trigger}</span>}
				</StyledTrigger>
				<ContentContainer>
					<StyledContent
						align={align}
						onBlurCapture={openState.onContentBlur}
						onEscapeKeyDown={openState.onEscapeKeyDown}
						onFocusCapture={openState.onContentFocus}
						onPointerEnter={openState.onContentFocus}
						side="bottom"
						sideOffset={8}
					>
						<TooltipBody actions={actions} content={content} title={title} />
					</StyledContent>
				</ContentContainer>
			</TooltipRadix.Root>
		</TooltipRadix.Provider>
	);
};

export default Tooltip;

const TooltipBody = ({
	actions,
	content,
	title,
}: Pick<TooltipProps, "actions" | "content" | "title">): JSX.Element => (
	<>
		{title ? <StyledTitle>{title}</StyledTitle> : null}
		{content ? <StyledSupportingText>{content}</StyledSupportingText> : null}
		{actions ? <StyledActions>{actions}</StyledActions> : null}
	</>
);

const StyledTrigger = styled(TooltipRadix.Trigger)<{ $color?: string }>`
  display: inline-flex;
  position: relative;
  align-items: center;
  justify-content: center;
  color: ${({ $color = "var(--md-sys-color-on-surface)" }) => $color};
  isolation: isolate;
  z-index: 1;

  /* No specificity, so a trigger with its own background keeps it. */
  :where(&) {
    background-color: transparent;
  }
`;

const StyledTitle = styled.div`
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-medium-size);
  font-weight: 500;
  line-height: 1.25rem;
`;

const StyledSupportingText = styled.div`
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-medium-size);
  line-height: 1.25rem;
`;

const StyledActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
  color: var(--md-sys-color-primary);
`;

const enter = keyframes`
  from { opacity: 0; transform: var(--tooltip-enter-from); }
`;

const StyledContent = styled(TooltipRadix.Content)`
  position: relative;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-sizing: border-box;
  max-width: min(320px, calc(100vw - 32px));
  border-radius: var(--md-sys-shape-corner-medium);
  padding: 12px 16px 8px;
  background-color: var(--md-sys-color-surface-container);
  box-shadow: var(--md-sys-elevation-level-2);
  will-change: transform, opacity;
  --tooltip-enter-from: scale(0);
  animation: ${enter} var(--md-sys-motion-duration-short-2)
    var(--md-sys-motion-easing-standard-decelerate);

  &[data-side='top'] {
    --tooltip-enter-from: translateY(-10px);
  }

  &[data-side='bottom'] {
    --tooltip-enter-from: translateY(10px);
  }

  &[data-state='delayed-open'] {
    &[data-side='top'] { --tooltip-enter-from: translateY(-2px); }
    &[data-side='bottom'] { --tooltip-enter-from: translateY(2px); }
    &[data-side='left'] { --tooltip-enter-from: translateX(-2px); }
    &[data-side='right'] { --tooltip-enter-from: translateX(2px); }
  }

  &[data-state='closed'] {
    animation: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
  }
`;
