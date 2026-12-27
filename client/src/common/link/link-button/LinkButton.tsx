import { StyledButton } from "@common/button/Button";
import type { MaterialVariant, Size } from "@common/button/buttonVariants";
import type { JSX, ReactNode, Ref } from "react";
import {
	Link,
	type LinkProps as LinkProperties,
	type To,
} from "react-router-dom";
import styled from "styled-components";

type LinkButtonProps = {
	/**
  Button label
  */
	readonly children: ReactNode;
	/**
  Ref to the anchor element
  */
	readonly ref?: Ref<HTMLAnchorElement>;
	/**
  Button size
  */
	readonly size?: Size;
	/**
  Destination URL
  */
	readonly to: To;
	/**
  Button emphasis
  */
	readonly variant?: MaterialVariant;
} & Omit<LinkProperties, "children" | "to">;

/**
 * A link styled as a button.
 * Provides button-like appearance while maintaining link semantics for navigation.
 */
const LinkButton = ({
	children,
	rel,
	size = "sm",
	target,
	variant = "tonal",
	...rest
}: LinkButtonProps): JSX.Element => (
	<Anchor
		{...rest}
		$fullWidth={false}
		$selected={false}
		$shape="round"
		$size={size}
		$toggle={false}
		$variant={variant}
		as={Link}
		// Combine rel attributes, ensuring security for target="_blank"
		rel={
			target === "_blank"
				? ["noopener noreferrer", rel].filter(Boolean).join(" ")
				: rel
		}
		target={target}
	>
		{children}
	</Anchor>
);
export default LinkButton;

const Anchor = styled(StyledButton)`
	text-decoration: none;
`;
