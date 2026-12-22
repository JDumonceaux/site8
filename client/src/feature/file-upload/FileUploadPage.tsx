import Button from "@common/button/Button";
import Layout from "@common/layout/Layout";
import Message from "@common/messages/Message";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import { apiClient } from "@lib/api";
import {
	type ChangeEvent,
	type JSX,
	useCallback,
	useId,
	useRef,
	useState,
} from "react";
import styled from "styled-components";

const formatSize = (bytes: number): string => {
	if (bytes < 1024) return `${bytes} bytes`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const FileUploadPage = (): JSX.Element => {
	type UploadStatus = "error" | "idle" | "success" | "uploading";
	const title = "File upload";
	const inputId = useId();
	const inputRef = useRef<HTMLInputElement>(null);

	const [file, setFile] = useState<File | null>(null);
	const [status, setStatus] = useState<UploadStatus>("idle");

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
		setFile(event.target.files?.[0] ?? null);
		setStatus("idle");
	};

	const handleFileUpload = useCallback(async () => {
		if (!file) return;

		setStatus("uploading");
		const formData = new FormData();
		formData.append("file", file);

		try {
			await apiClient.post("", formData);
			setStatus("success");
		} catch {
			setStatus("error");
		}
	}, [file]);

	return (
		<>
			<Meta title={title} />
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<Layout.PageHeader title={title} />
				<Panel>
					<HiddenInput
						id={inputId}
						onChange={handleFileChange}
						ref={inputRef}
						tabIndex={-1}
						type="file"
					/>
					<Actions>
						<Button
							onClick={() => inputRef.current?.click()}
							variant="outlined"
						>
							Choose file
						</Button>
						<Button
							disabled={!file || status === "uploading"}
							onClick={() => {
								void handleFileUpload();
							}}
						>
							{status === "uploading" ? "Uploading…" : "Upload"}
						</Button>
					</Actions>
					{file ? (
						<Paragraph>
							{file.name} ({formatSize(file.size)})
						</Paragraph>
					) : (
						<Paragraph>No file chosen.</Paragraph>
					)}
					<div aria-live="polite">
						{status === "success" ? <Message text="Upload complete." /> : null}
						{status === "error" ? (
							<Message
								text="The upload failed. Check the file and try again."
								tone="error"
							/>
						) : null}
					</div>
				</Panel>
			</Layout.Main>
		</>
	);
};

export default FileUploadPage;

const Panel = styled.section`
	display: flex;
	flex-direction: column;
	gap: 16px;
	max-width: 600px;
`;

const Actions = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
`;

const HiddenInput = styled.input`
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
`;
