import { Paragraph, SectionHeading } from "@common/typography/Typography";
import styled from "styled-components";

export const TestsContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 32px;
	width: 100%;
`;

export const SectionTitle = styled(SectionHeading)`
	margin: 0 0 8px;
	color: var(--md-sys-color-on-surface);
	font-size: var(--md-sys-typescale-headline-small-size);
	font-weight: var(--md-sys-typescale-headline-small-weight);
	line-height: var(--md-sys-typescale-headline-small-line-height);
`;

export const SectionDescription = styled(Paragraph)`
	margin: 0 0 24px;
	color: var(--md-sys-color-on-surface-variant);
`;

export const GroupSection = styled.section`
	scroll-margin-top: 5rem;
	padding: 24px;
	border: 1px solid var(--md-sys-color-outline-variant);
	border-radius: var(--md-sys-shape-corner-large);
	background: var(--md-sys-color-surface-container-low);
`;

export const GroupTitle = styled.div.attrs({
	"aria-level": 3,
	role: "heading",
})`
	margin: 0 0 16px;
	padding-bottom: 8px;
	border-bottom: 1px solid var(--md-sys-color-outline-variant);
	color: var(--md-sys-color-on-surface);
	font-size: var(--md-sys-typescale-title-large-size);
	font-weight: var(--md-sys-typescale-title-large-weight);
	line-height: var(--md-sys-typescale-title-large-line-height);
`;

export const GroupComments = styled.div`
	margin: 0 0 16px;
	padding: 12px;
	border-left: 3px solid var(--md-sys-color-secondary);
	border-radius: var(--md-sys-shape-corner-extra-small);
	background: var(--md-sys-color-surface);
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-body-medium-size);
	font-style: italic;
`;

export const TestList = styled.ul`
	display: flex;
	flex-direction: column;
	gap: 8px;
	margin: 0;
	padding: 0;
	list-style: none;
`;

export const TestItem = styled.li`
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 4px 4px 4px 0;
	border: 1px solid var(--md-sys-color-outline-variant);
	border-radius: var(--md-sys-shape-corner-medium);
	background: var(--md-sys-color-surface-container-high);
	cursor: grab;

	&:active {
		cursor: grabbing;
	}
`;
