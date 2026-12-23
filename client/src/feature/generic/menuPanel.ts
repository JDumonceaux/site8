import styled from "styled-components";

/**
The surface of a subject menu: a rounded panel that scrolls on its own within
the space below the app bar.
*/
export const MenuPanel = styled.nav`
	display: flex;
	flex-direction: column;
	max-height: calc(100dvh - var(--layout-header-height, 64px) - 1rem);
	overflow-y: auto;
	padding-block: 8px;
	border-radius: var(--md-sys-shape-corner-large);
	background: var(--md-sys-color-surface-container-low);
	color: var(--md-sys-color-on-surface);
`;

export const MenuPanelContent = styled.div`
	display: flex;
	flex-direction: column;
	gap: 4px;
	padding-inline: 12px;
`;
