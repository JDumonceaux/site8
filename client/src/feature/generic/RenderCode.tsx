import IconButton from "@common/button/icon-button/IconButton";
import { CopyIcon } from "@common/icons/CopyIcon";
import useSnackbar from "@common/snackbar/useSnackbar";
import { useRef } from "react";
import styled from "styled-components";

type RenderCodeProps = {
	readonly children?: React.ReactNode;
};

const RenderCode = ({ children }: RenderCodeProps) => {
	const ref = useRef<HTMLElement>(null);
	const { setErrorMessage, setMessage } = useSnackbar();

	const copyToClipboard = async (text: string) => {
		try {
			const permissionStatus = await navigator.permissions.query({
				name: "clipboard-write" as PermissionName,
			});
			if (
				permissionStatus.state === "granted" ||
				permissionStatus.state === "prompt"
			) {
				await navigator.clipboard.writeText(text);
				setMessage("Copied to clipboard");
			} else {
				setErrorMessage("Copy to clipboard is not supported");
			}
		} catch {
			setErrorMessage("Failed to copy");
		}
	};

	const handleCopy = () => {
		const text = ref.current?.textContent;
		if (text && text.trim().length > 0) {
			void copyToClipboard(text);
		}
	};

	return (
		<CodeBlock>
			<StyledHeader>
				<CodeLabel>JavaScript</CodeLabel>
				<IconButton
					aria-label="Copy code to clipboard"
					id="copy"
					onClick={handleCopy}
				>
					<CopyIcon isAriaHidden={true} />
				</IconButton>
			</StyledHeader>
			<StyledElement>
				<code ref={ref}>{children}</code>
			</StyledElement>
		</CodeBlock>
	);
};

export default RenderCode;

const CodeBlock = styled.div`
  display: flex;
  flex-direction: column;
  margin: 8px 0;
  overflow: hidden;
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-small);
`;

const StyledHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px 0 12px;
  border-bottom: 1px solid var(--md-sys-color-outline-variant);
  background: var(--md-sys-color-surface-container-highest);
`;

const CodeLabel = styled.span`
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-label-small-size);
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
`;

const StyledElement = styled.pre`
  margin: 0;
  padding: 12px;
  overflow-x: auto;
  background: var(--md-sys-color-inverse-surface);
  color: var(--md-sys-color-inverse-on-surface);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  font-size: var(--md-sys-typescale-body-medium-size);
  line-height: 1.5;

  var,
  samp,
  kbd {
    color: var(--md-sys-color-inverse-primary);
  }
`;
