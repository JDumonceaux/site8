import { highContrastContainer } from "@common/highContrastContainer";
import type { JSX, KeyboardEvent, ReactNode } from "react";
import styled from "styled-components";

type ToolbarProps = {
	readonly children: ReactNode;
	readonly color?: "standard" | "vibrant";
	readonly label: string;
	readonly orientation?: "horizontal" | "vertical";
	readonly variant?: "docked" | "floating";
};

const Toolbar = ({
	children,
	color = "standard",
	label,
	orientation = "horizontal",
	variant = "docked",
}: ToolbarProps): JSX.Element => {
	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
		if (
			!(event.target instanceof HTMLElement) ||
			event.target.closest(
				'[role="menu"], input, textarea, select, [contenteditable="true"]',
			)
		)
			return;
		const previousKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
		const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
		if (event.key !== previousKey && event.key !== nextKey) return;

		const controls = Array.from(
			event.currentTarget.querySelectorAll<HTMLElement>(
				"button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)",
			),
		).filter(
			(control) =>
				control.getClientRects().length > 0 &&
				control.getAttribute("aria-disabled") !== "true" &&
				!control.closest('[role="menu"]'),
		);
		const index = controls.indexOf(event.target);
		if (index === -1 || controls.length < 2) return;
		const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
		const isForward = event.key === nextKey;
		const isReversed = orientation === "horizontal" && isRtl;
		const step = isForward === isReversed ? -1 : 1;
		event.preventDefault();
		controls[(index + step + controls.length) % controls.length]?.focus();
	};

	return (
		<StyledToolbar
			$color={color}
			$orientation={orientation}
			$variant={variant}
			aria-label={label}
			aria-orientation={orientation}
			onKeyDown={handleKeyDown}
			role="toolbar"
		>
			{children}
		</StyledToolbar>
	);
};

export default Toolbar;

const StyledToolbar = styled.div<{
	readonly $color: "standard" | "vibrant";
	readonly $orientation: "horizontal" | "vertical";
	readonly $variant: "docked" | "floating";
}>`
	display: ${({ $variant }) => ($variant === "floating" ? "inline-flex" : "flex")};
	flex-direction: ${({ $orientation }) => ($orientation === "vertical" ? "column" : "row")};
	flex-wrap: ${({ $orientation }) => ($orientation === "horizontal" ? "wrap" : "nowrap")};
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	width: ${({ $variant }) => ($variant === "docked" ? "100%" : "fit-content")};
	max-width: 100%;
	min-height: 64px;
	gap: 8px;
	padding: 8px 16px;
	border-radius: ${({ $variant }) => ($variant === "floating" ? "32px" : "0")};
	background: ${({ $color }) => ($color === "vibrant" ? "var(--md-sys-color-primary-container)" : "var(--md-sys-color-surface-container)")};
	color: ${({ $color }) => ($color === "vibrant" ? "var(--md-sys-color-on-primary-container)" : "var(--md-sys-color-on-surface)")};
	${({ $color }) => $color === "vibrant" && highContrastContainer("primary")}
`;
