import type { ComponentPropsWithoutRef, JSX } from "react";
import styled from "styled-components";

type NewBadgeProperties = Omit<ComponentPropsWithoutRef<"span">, "children">;

const NewBadge = (properties: NewBadgeProperties): JSX.Element => (
	<Root {...properties}>New</Root>
);

export default NewBadge;

const Root = styled.span`
	display: inline-block;
	padding: 0.125rem 0.375rem;
	border: 1px solid var(--md-sys-color-primary);
	border-radius: var(--md-sys-shape-corner-extra-small);
	font-size: var(--md-sys-typescale-body-medium-size);
	line-height: 1;
	color: var(--md-sys-color-primary);
`;
