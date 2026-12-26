import Button from "@common/button/Button";
import Dialog from "@common/dialog/Dialog";
import ClearAdornment from "@common/input/base/adornments/ClearAdornment";
import Input from "@common/input/Input";
import type { ImageItem } from "@types";
import { type JSX, useRef, useState } from "react";
import useIdentifyImage from "../../useIdentifyImage";
import {
	DeleteButtonGroup,
	FooterButtons,
	FooterMessageArea,
	FooterSection,
	Form,
	FormField,
	IdentifyStatusSection,
	ImagePreview,
	ImagePreviewContainer,
	ScrollableContent,
	WarningText,
} from "./imageEditDialog.styles";
import {
	getFileNameFromSource,
	toSuggestedFileName,
	validateEditForm,
} from "./imageEditDialog.utils";

type ImageEditDialogProps = {
	readonly availableFolders: readonly string[];
	readonly image: ImageItem | null;
	readonly isDeleting?: boolean;
	readonly isOpen: boolean;
	readonly isSaving?: boolean;
	readonly onClose: () => void;
	readonly onDelete: (image: ImageItem) => void;
	readonly onSave: (
		image: ImageItem,
		targetFolder: string,
		targetFileName: string,
		description: string,
		title: string | undefined,
	) => void;
	readonly saveError?: string;
};

const DELETE_CONFIRM_FIELD = "confirmDelete";
const DELETE_CONFIRM_LINE = "image-edit";

const getImageDescription = (image: ImageItem | null): string => {
	if (!image) {
		return "";
	}

	const { description } = image as Record<string, unknown>;
	return typeof description === "string" ? description : "";
};

type IdentifyStatus = "error" | "idle" | "returned" | "sent";

const getIdentifyStatusTone = (
	status: IdentifyStatus,
): "error" | "info" | "success" => {
	if (status === "error") {
		return "error";
	}

	return status === "returned" ? "success" : "info";
};

const getSelectableFolders = (
	availableFolders: readonly string[],
	currentFolder: string,
): readonly string[] =>
	availableFolders.includes(currentFolder)
		? availableFolders
		: [currentFolder, ...availableFolders];

type FieldInputs = {
	readonly description: null | string;
	readonly fileName: null | string;
	readonly targetFolder: null | string;
	readonly title: null | string;
};

const resolveFieldValues = (image: ImageItem | null, inputs: FieldInputs) => {
	const originalFileName = image ? getFileNameFromSource(image.src) : "";

	return {
		currentFolder: image?.currentFolder ?? "Root",
		descriptionValue: inputs.description ?? getImageDescription(image),
		originalFileName,
		targetFileName: inputs.fileName ?? originalFileName,
		targetFolder: inputs.targetFolder ?? "",
		titleValue: inputs.title ?? image?.title ?? "",
	};
};

const getFooterMessage = (
	hasValidationErrors: boolean,
	saveError: string | undefined,
): null | string => {
	return hasValidationErrors ? "Please correct errors" : (saveError ?? null);
};

const ImageEditDialog = ({
	availableFolders,
	image,
	isDeleting = false,
	isOpen,
	isSaving = false,
	onClose,
	onDelete,
	onSave,
	saveError,
}: ImageEditDialogProps): JSX.Element => {
	const [targetFolderInput, setTargetFolderInput] = useState<null | string>(
		null,
	);

	const [titleValueInput, setTitleValueInput] = useState<null | string>(null);
	const [descriptionInput, setDescriptionInput] = useState<null | string>(null);
	const [targetFileNameInput, setTargetFileNameInput] = useState<null | string>(
		null,
	);
	const [identifyStatus, setIdentifyStatus] = useState<IdentifyStatus>("idle");
	const [identifyStatusMessage, setIdentifyStatusMessage] = useState("");
	const [isDeleteConfirmed, setIsDeleteConfirmed] = useState(false);
	const [confirmDeleteWarning, setConfirmDeleteWarning] = useState("");
	const confirmDeleteFieldRef = useRef<HTMLDivElement>(null);
	const { identifyImage, isPending: isIdentifying } = useIdentifyImage();

	const {
		currentFolder,
		descriptionValue,
		originalFileName,
		targetFileName,
		targetFolder,
		titleValue,
	} = resolveFieldValues(image, {
		description: descriptionInput,
		fileName: targetFileNameInput,
		targetFolder: targetFolderInput,
		title: titleValueInput,
	});
	const targetFolderOptions = getSelectableFolders(
		availableFolders,
		currentFolder,
	).map((folder) => ({
		key: folder,
		value: folder,
	}));

	const resetLocalState = (): void => {
		setTargetFolderInput(null);
		setTitleValueInput(null);
		setDescriptionInput(null);
		setTargetFileNameInput(null);
		setIdentifyStatus("idle");
		setIdentifyStatusMessage("");
		setIsDeleteConfirmed(false);
		setConfirmDeleteWarning("");
	};

	const isWorking = isSaving || isDeleting;
	const canDelete = Boolean(image) && !isWorking;
	const validation = validateEditForm({
		hasImage: Boolean(image),
		isWorking,
		originalFileName,
		targetFileName,
		title: titleValue,
	});
	const canSave = validation.isValid;
	const identifyStatusTone = getIdentifyStatusTone(identifyStatus);
	const isShowIdentifyStatus = identifyStatus !== "idle";

	return (
		<Dialog
			footer={
				<FooterSection>
					<FooterMessageArea aria-live="polite">
						{getFooterMessage(validation.hasValidationErrors, saveError)}
					</FooterMessageArea>
					{isShowIdentifyStatus ? (
						<IdentifyStatusSection
							$tone={identifyStatusTone}
							aria-live="polite"
						>
							{identifyStatusMessage}
						</IdentifyStatusSection>
					) : null}
					<FooterButtons>
						<DeleteButtonGroup>
							<Button
								disabled={!canDelete}
								onClick={() => {
									if (!isDeleteConfirmed) {
										setConfirmDeleteWarning(
											'Please check "Confirm delete?" before deleting.',
										);
										requestAnimationFrame(() => {
											confirmDeleteFieldRef.current?.scrollIntoView({
												behavior: "smooth",
												block: "center",
											});

											const checkbox = document.querySelector(
												"#image-delete-confirm",
											);

											if (checkbox instanceof HTMLInputElement) {
												checkbox.focus();
											}
										});
										return;
									}

									if (!image) {
										return;
									}

									resetLocalState();
									onDelete(image);
								}}
								variant="ghost"
							>
								Delete
							</Button>
						</DeleteButtonGroup>
						<Button
							disabled={isWorking || isIdentifying || !image}
							onClick={() => {
								if (!image) {
									return;
								}

								setIdentifyStatus("sent");
								setIdentifyStatusMessage("Identify request sent...");

								void (async (): Promise<void> => {
									try {
										const result = await identifyImage({ src: image.src });

										if (result.title) {
											setTitleValueInput(result.title);
										}

										if (result.description) {
											setDescriptionInput(result.description);
										}

										setIdentifyStatus("returned");
										const titleLine = result.title
											? `Title: ${result.title}`
											: "";
										const descriptionLine = result.description
											? `Description: ${result.description}`
											: "";
										setIdentifyStatusMessage(
											[titleLine, descriptionLine].filter(Boolean).join("\n") ||
												"Identified.",
										);
									} catch (error) {
										const errorMessage =
											error instanceof Error ? error.message : String(error);
										const isTimeoutOrAbort = /timed out|timeout|abort/iu.test(
											errorMessage,
										);

										setIdentifyStatus("error");
										setIdentifyStatusMessage(
											isTimeoutOrAbort
												? "Identify request timed out. Please try again."
												: `Identify error: ${errorMessage}`,
										);
									}
								})();
							}}
							variant="secondary"
						>
							Identify
						</Button>
						<Button
							onClick={() => {
								resetLocalState();
								onClose();
							}}
							variant="text"
						>
							Cancel
						</Button>
						<Button
							disabled={!canSave}
							onClick={() => {
								if (!image || !validation.isValid) {
									return;
								}

								const saveFileName = targetFileName.trim() || originalFileName;
								onSave(
									image,
									targetFolder,
									saveFileName,
									descriptionValue,
									// A title made from the file name is not saved as a real one.
									titleValueInput === null && image.isTitleGenerated
										? undefined
										: titleValue,
								);
							}}
							variant="primary"
						>
							Save
						</Button>
					</FooterButtons>
				</FooterSection>
			}
			isOpen={isOpen}
			label="Edit Image"
			onOpenChange={(open) => {
				if (open) {
					return;
				}

				resetLocalState();
				onClose();
			}}
			size="md"
		>
			<ScrollableContent>
				<Form>
					<ImagePreviewContainer>
						{image ? (
							<ImagePreview alt={image.title} loading="lazy" src={image.src} />
						) : null}
					</ImagePreviewContainer>

					<FormField>
						<Input.Text
							endAdornment={
								titleValue ? (
									<ClearAdornment
										ariaLabel="Clear title"
										label="Clear title"
										onClick={() => {
											setTitleValueInput("");
										}}
									/>
								) : null
							}
							id="image-edit-title"
							isRequired={true}
							label="Title"
							onChange={(event) => {
								setTitleValueInput(event.target.value);
							}}
							value={titleValue}
						/>
					</FormField>

					<FormField>
						<Input.TextArea
							id="image-edit-description"
							label="Description"
							onChange={(event) => {
								setDescriptionInput(event.target.value);
							}}
							rows={3}
							value={descriptionValue}
						/>
					</FormField>

					<FormField>
						<Input.Text
							disabled={true}
							id="image-edit-src"
							isPathStyle={true}
							label="Source"
							readOnly={true}
							value={image?.src ?? ""}
						/>
					</FormField>

					<FormField>
						<Input.Text
							endAdornment={
								targetFileName ? (
									<ClearAdornment
										ariaLabel="Clear filename"
										label="Clear filename"
										onClick={() => {
											setTargetFileNameInput("");
										}}
									/>
								) : null
							}
							footerEndAdornment={
								<Button
									onClick={() => {
										const currentFileName = image
											? getFileNameFromSource(image.src)
											: targetFileName;
										setTargetFileNameInput(
											toSuggestedFileName(titleValue, currentFileName),
										);
									}}
									size="xs"
									variant="text"
								>
									Suggest
								</Button>
							}
							id="image-edit-file-name"
							label="New filename"
							messages={validation.fileNameMessages}
							onChange={(event) => {
								setTargetFileNameInput(event.target.value);
							}}
							value={targetFileName}
						/>
					</FormField>

					<FormField>
						<Input.Text
							disabled={true}
							id="image-edit-current-folder"
							isPathStyle={true}
							label="Current folder"
							readOnly={true}
							value={currentFolder}
						/>
					</FormField>

					<FormField>
						<Input.Select
							dataList={targetFolderOptions}
							id="image-edit-target-folder"
							isShowBlankOption={true}
							label="Target folder"
							onChange={(event) => {
								setTargetFolderInput(event.target.value);
							}}
							value={targetFolder}
						/>
					</FormField>

					<FormField ref={confirmDeleteFieldRef}>
						<Input.Checkbox
							checked={isDeleteConfirmed}
							fieldName={DELETE_CONFIRM_FIELD}
							id="image-delete-confirm"
							label="Confirm delete?"
							lineId={DELETE_CONFIRM_LINE}
							onChange={(_lineId, _fieldName, event) => {
								setIsDeleteConfirmed(event.target.checked);
								setConfirmDeleteWarning("");
							}}
						/>
						{confirmDeleteWarning ? (
							<WarningText>{confirmDeleteWarning}</WarningText>
						) : null}
					</FormField>
				</Form>
			</ScrollableContent>
		</Dialog>
	);
};

export default ImageEditDialog;
