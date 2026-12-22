import styled from "styled-components";

/*
The project does not use h2-h6 or p elements. These keep the same look, and
SectionHeading keeps its heading role for screen readers.
*/
export const SectionHeading = styled.div.attrs({
	"aria-level": 2,
	role: "heading",
})`
	margin-bottom: 0.5rem;
	color: var(--md-sys-color-on-surface-variant);
	font-family: var(--font-family-heading);
	font-size: 1.2rem;
	font-weight: 600;
`;

export const Paragraph = styled.div`
	margin-bottom: 1rem;
	color: var(--md-sys-color-on-surface);
	font-family: var(--font-family-prose);
	line-height: 1.3em;
`;
