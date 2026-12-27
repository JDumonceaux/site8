import styled from "styled-components";

export const CodeBlockContainer = styled.div`
	margin: 8px 0;
	overflow: hidden;
	border: 1px solid var(--md-sys-color-outline-variant);
	border-radius: var(--md-sys-shape-corner-small);
`;

export const CodeHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 4px 0 12px;
	border-bottom: 1px solid var(--md-sys-color-outline-variant);
	background: var(--md-sys-color-surface-container-highest);
`;

export const CodeLabel = styled.span`
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-label-small-size);
	font-weight: 500;
	letter-spacing: 0.05em;
	text-transform: uppercase;
`;

export const CodeContent = styled.pre`
	margin: 0;
	padding: 12px;
	overflow-x: auto;
	background: var(--md-sys-color-inverse-surface);
	color: var(--md-sys-color-inverse-on-surface);
	font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
	font-size: var(--md-sys-typescale-body-medium-size);
	line-height: 1.5;
	white-space: pre-wrap;
	overflow-wrap: anywhere;

	code {
		font-family: inherit;
	}
`;
