import { describeLoadError } from "@lib/api";
import type { JSX, ReactNode } from "react";

import styled from "styled-components";

type MessageData = {
	readonly className?: string;
	readonly text: ReactNode;
	readonly tone?: "default" | "error" | "loading" | "muted";
};

type MessageComponent = ((props: MessageData) => JSX.Element | null) & {
	Error: (
		props?: Pick<MessageData, "className"> & { readonly error?: unknown },
	) => JSX.Element;
	Loading: (props?: Pick<MessageData, "className">) => JSX.Element;
	NoData: (props?: Pick<MessageData, "className">) => JSX.Element;
};

const EMPTY_MESSAGE_VALUES: ReadonlySet<ReactNode> = new Set([
	"",
	null,
	undefined,
]);

const Message = (({ className, text, tone = "default" }: MessageData) => {
	if (EMPTY_MESSAGE_VALUES.has(text)) {
		return null;
	}

	return (
		<Root $tone={tone} className={className}>
			{text}
		</Root>
	);
}) as MessageComponent;

Message.Loading = ({ className }: Pick<MessageData, "className"> = {}) => (
	<Message className={className} text="Loading..." tone="loading" />
);

Message.NoData = ({ className }: Pick<MessageData, "className"> = {}) => (
	<Message className={className} text="No data." tone="muted" />
);
Message.Error = ({
	className,
	error,
}: Pick<MessageData, "className"> & { readonly error?: unknown } = {}) => (
	<Message
		className={className}
		text={describeLoadError("An error occurred.", error)}
		tone="error"
	/>
);

export default Message;

const Root = styled.div<{ $tone: NonNullable<MessageData["tone"]> }>`
  padding: 1rem 0;
  font-size: 0.95rem;
  line-height: 1.5;
  color: ${({ $tone }) => {
		switch ($tone) {
			case "error": {
				return "var(--md-sys-color-error)";
			}
			case "loading":
			case "muted": {
				return "var(--md-sys-color-on-surface-variant)";
			}
			default: {
				return "var(--md-sys-color-on-surface)";
			}
		}
	}};
`;
