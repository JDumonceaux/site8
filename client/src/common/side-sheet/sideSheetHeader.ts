import styled from "styled-components";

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
