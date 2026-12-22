import type { HTMLAttributes, JSX, ReactNode } from "react";

import styled from "styled-components";

export type StartAdornmentProps = HTMLAttributes<HTMLDivElement> & {
	/**
  Content to render before the separator
  */
	children?: ReactNode;
};

const StartAdornment = ({
	children,
	...rest
}: StartAdornmentProps): JSX.Element | null => {
	if (!children) return null;

	return (
		<AdornmentContent data-text-field-start-adornment={true} {...rest}>
			{children}
		</AdornmentContent>
	);
};
export default StartAdornment;

const AdornmentContent = styled.div`
  color: var(--text-field-leading-color, var(--md-sys-color-on-surface-variant));
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  margin-inline: 12px 0;
  user-select: none;

  svg {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }
`;
