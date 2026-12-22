import { ChevronRightIcon } from "@common/icons";
import type { MenuItem } from "@site8/shared";
import { Fragment, type JSX, type ReactNode, useCallback } from "react";
import { NavLink } from "react-router-dom";
import styled, { css } from "styled-components";

type ItemRenderProps = {
	readonly children?: ReactNode;
	readonly hasChildren?: boolean;
	readonly isExpanded?: boolean;
	readonly item: MenuItem;
	readonly level: number;
	readonly onToggle?: (item: MenuItem) => void;
};

/**
One row of a subject menu tree, styled like a Material 3 navigation drawer
item. A row with children is a button that expands it; a row with a URL is a
link; anything else is a plain label.
*/
const ItemRender = ({
	children,
	hasChildren = false,
	isExpanded = false,
	item,
	level,
	onToggle,
}: ItemRenderProps): JSX.Element | null => {
	const handleToggle = useCallback(() => {
		onToggle?.(item);
	}, [item, onToggle]);

	const isNavigable = item.type === "menu" || item.type === "page";
	let content: ReactNode;

	if (isNavigable && hasChildren && onToggle != null) {
		content = (
			<ToggleButton
				$level={level}
				aria-expanded={isExpanded}
				onClick={handleToggle}
				type="button"
			>
				<Label>{item.title}</Label>
				<Chevron $isExpanded={isExpanded}>
					<ChevronRightIcon isAriaHidden={true} isFocusable={false} />
				</Chevron>
			</ToggleButton>
		);
	} else if (isNavigable && item.url != null && item.url !== "") {
		content = (
			<ItemLink $level={level} end={true} to={item.url}>
				<Label>{item.title}</Label>
			</ItemLink>
		);
	} else {
		content = <PlainItem $level={level}>{item.title}</PlainItem>;
	}

	return (
		<Fragment key={item.id}>
			{content}
			{children}
		</Fragment>
	);
};

ItemRender.displayName = "ItemRender";

export default ItemRender;

const itemStyles = css<{ readonly $level: number }>`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	box-sizing: border-box;
	width: 100%;
	min-height: 48px;
	padding-block: 4px;
	padding-inline: ${({ $level }) => `${16 + $level * 16}px 16px`};
	border-radius: var(--md-sys-shape-corner-full);
	color: var(--md-sys-color-on-surface-variant);
	font-family: var(--md-sys-typescale-font);
	font-size: var(--md-sys-typescale-label-large-size);
	font-weight: var(--md-sys-typescale-label-large-weight);
	line-height: var(--md-sys-typescale-label-large-line-height);
	text-align: start;
	text-decoration: none;
`;

const interactiveStyles = css`
	cursor: pointer;

	&:hover {
		background: color-mix(
			in srgb,
			var(--md-sys-color-on-surface) 8%,
			transparent
		);
		text-decoration: none;
	}

	&:focus-visible {
		outline: 3px solid var(--md-sys-color-secondary);
		outline-offset: -3px;
	}
`;

export const ItemLink = styled(NavLink)<{ readonly $level: number }>`
	${itemStyles}
	${interactiveStyles}

	&[aria-current="page"] {
		background: var(--md-sys-color-secondary-container);
		color: var(--md-sys-color-on-secondary-container);
	}

	@media (forced-colors: active) {
		&[aria-current="page"] {
			forced-color-adjust: none;
			background: Highlight;
			color: HighlightText;
		}
	}
`;

const ToggleButton = styled.button<{ readonly $level: number }>`
	${itemStyles}
	${interactiveStyles}
	border: none;
	background: none;
`;

const PlainItem = styled.div<{ readonly $level: number }>`
	${itemStyles}
`;

const Label = styled.span`
	min-width: 0;
	overflow-wrap: anywhere;
`;

const Chevron = styled.span<{ readonly $isExpanded: boolean }>`
	display: inline-flex;
	flex: none;
	transform: rotate(${({ $isExpanded }) => ($isExpanded ? "90deg" : "0deg")});
	transition: transform var(--md-sys-motion-duration-short-4)
		var(--md-sys-motion-easing-standard);

	@media (prefers-reduced-motion: reduce) {
		transition: none;
	}
`;
