import styled from "styled-components";

export const TestItemHeader = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px 8px;
`;

export const ExpandButton = styled.button`
	display: flex;
	flex: 1 1 12rem;
	align-items: center;
	gap: 8px;
	min-width: 0;
	min-height: 48px;
	padding: 0 8px;
	border: none;
	border-radius: var(--md-sys-shape-corner-small);
	background: none;
	color: var(--md-sys-color-on-surface);
	font-family: inherit;
	font-size: var(--md-sys-typescale-title-medium-size);
	font-weight: var(--md-sys-typescale-title-medium-weight);
	line-height: var(--md-sys-typescale-title-medium-line-height);
	text-align: start;
	cursor: pointer;

	&:hover {
		background: color-mix(
			in srgb,
			var(--md-sys-color-on-surface) 8%,
			transparent
		);
	}

	&:focus-visible {
		outline: 3px solid var(--md-sys-color-secondary);
		outline-offset: 2px;
	}
`;

export const ExpandChevron = styled.span<{ readonly $isExpanded: boolean }>`
	display: inline-flex;
	flex: none;
	color: var(--md-sys-color-on-surface-variant);
	transform: rotate(${({ $isExpanded }) => ($isExpanded ? "90deg" : "0deg")});
	transition: transform var(--md-sys-motion-duration-short-4)
		var(--md-sys-motion-easing-standard);

	@media (prefers-reduced-motion: reduce) {
		transition: none;
	}
`;

export const TestItemName = styled.span`
	min-width: 0;
	overflow-wrap: anywhere;
`;

export const TagsContainer = styled.ul`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin: 0;
	padding: 0;
	list-style: none;
`;

export const Tag = styled.li`
	padding: 2px 8px;
	border-radius: var(--md-sys-shape-corner-small);
	background: var(--md-sys-color-secondary-container);
	color: var(--md-sys-color-on-secondary-container);
	font-size: var(--md-sys-typescale-label-small-size);
	font-weight: 500;
	text-transform: uppercase;
`;

export const TestComments = styled.div`
	margin: 8px 0;
	padding: 8px 12px;
	border-left: 3px solid var(--md-sys-color-primary);
	border-radius: var(--md-sys-shape-corner-extra-small);
	background: var(--md-sys-color-surface);
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-body-medium-size);
	white-space: pre-line;
`;

export const TestMeta = styled.div`
	display: flex;
	gap: 16px;
	margin-top: 12px;
	padding-top: 12px;
	border-top: 1px solid var(--md-sys-color-outline-variant);
`;

export const MetaItem = styled.span`
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-body-small-size);
`;
