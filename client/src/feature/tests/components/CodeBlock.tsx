import IconButton from "@common/button/icon-button/IconButton";
import { CopyIcon } from "@common/icons/CopyIcon";
import {
	CodeBlockContainer,
	CodeContent,
	CodeHeader,
	CodeLabel,
} from "@feature/tests/testsPage.styles";
import { useCopyToClipboard } from "@hooks/useCopyToClipboard";
import { type JSX, useRef } from "react";

type CodeBlockProps = {
	readonly code: string;
	readonly type?: string;
};

const CodeBlock = ({ code, type }: CodeBlockProps): JSX.Element => {
	const codeRef = useRef<HTMLElement>(null);
	const copyToClipboard = useCopyToClipboard();

	const handleCopy = (): void => {
		const text = codeRef.current?.textContent;
		if (text && text.trim().length > 0) {
			void copyToClipboard(text);
		}
	};

	return (
		<CodeBlockContainer>
			<CodeHeader>
				<CodeLabel>{type?.trim() ?? "Code"}</CodeLabel>
				<IconButton aria-label="Copy code to clipboard" onClick={handleCopy}>
					<CopyIcon isAriaHidden={true} />
				</IconButton>
			</CodeHeader>
			<CodeContent>
				<code ref={codeRef}>{code}</code>
			</CodeContent>
		</CodeBlockContainer>
	);
};

export default CodeBlock;
