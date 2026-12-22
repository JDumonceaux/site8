import type { HTMLAttributes, JSX, ReactNode, Ref } from "react";

import styled from "styled-components";

export type EndAdornmentProps = HTMLAttributes<HTMLDivElement> & {
	readonly children?: ReactNode;
	readonly ref?: Ref<HTMLDivElement>;
};

const EndAdornment = ({
	children,
	ref,
	...rest
}: EndAdornmentProps): JSX.Element | null => {
	if (!children) return null;

	return (
		<Wrapper ref={ref} {...rest}>
			<Content>{children}</Content>
		</Wrapper>
	);
};
export default EndAdornment;

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  margin-inline-end: 12px;

  &:has(button) {
    margin-inline-end: 0;
  }
`;

const Content = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  color: var(--text-field-trailing-color, var(--md-sys-color-on-surface-variant));
  gap: 4px;

  svg {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }
`;
