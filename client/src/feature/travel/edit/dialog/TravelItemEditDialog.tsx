import Button from "@common/button/Button";
import Dialog from "@common/dialog/Dialog";
import useValibotValidation from "@hooks/useValibotValidation";
import { optionalString, requiredString } from "@lib/validation/schemas";
import { latitudeSchema, longitudeSchema, type Place } from "@site8/shared";
import { type JSX, useCallback } from "react";
import * as v from "valibot";
import TravelItemFormFields from "./components/TravelItemFormFields";
import { useTravelItemDialogActions } from "./hooks/useTravelItemDialogActions";
import { useTravelItemFormState } from "./hooks/useTravelItemFormState";
import {
	FooterButtons,
	FooterSection,
	Form,
	LeftButtons,
	RightButtons,
	SaveError,
	ScrollableContent,
} from "./travelItemEditDialog.styles";

// ============================================================================
// Validation Schema
// ============================================================================

/**
 * Valibot schema for Place item form
 */
const placeItemSchema = v.object({
	address: optionalString,
	city: optionalString,
	country: optionalString,
	description: optionalString,
	lat: v.optional(latitudeSchema),
	lon: v.optional(longitudeSchema),
	name: requiredString("Name is required"),
	region: optionalString,
	state: optionalString,
	tags: optionalString,
	type: optionalString,
	visited: v.optional(v.boolean()),
});

// ============================================================================
// Component Props
// ============================================================================

type TravelItemEditDialogProps = {
	readonly isOpen: boolean;
	readonly isSaving?: boolean;
	readonly item: null | Place;
	readonly onClose: () => void;
	readonly onCopy?: (editedItem: Place) => void;
	readonly onDelete?: (itemId: number) => void;
	readonly onSave: (updatedItem: Place) => void;
	/**
	 * Why the last save, copy or delete failed, shown above the buttons.
	 */
	readonly saveError?: string;
};

const TravelItemEditDialog = ({
	isOpen,
	isSaving = false,
	item,
	onClose,
	onCopy,
	onDelete,
	onSave,
	saveError = "",
}: TravelItemEditDialogProps): JSX.Element => {
	// Validation
	const {
		clearError,
		clearErrors,
		errors,
		hasErrors,
		validate,
		validateField,
	} = useValibotValidation(placeItemSchema);

	const { formValues, isFormValid, setTextField, setVisited } =
		useTravelItemFormState({
			clearErrors,
			hasErrors,
			isOpen,
			item,
		});

	const { name } = formValues;

	const handleFieldChange = useCallback(
		(field: Exclude<keyof typeof formValues, "visited">) =>
			(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				setTextField(field, e.target.value);
				// Save is disabled while any field has an error.
				clearError(field);
			},
		[clearError, setTextField],
	);

	// ============================================================================
	// Validation Handlers
	// ============================================================================

	/**
	 * Validate name field on blur
	 */
	const handleNameBlur = useCallback(() => {
		validateField("name", name, requiredString("Name is required"));
	}, [name, validateField]);

	const { handleCancel, handleCopy, handleDelete, handleSave } =
		useTravelItemDialogActions({
			clearErrors,
			formValues,
			item,
			onClose,
			onCopy,
			onDelete,
			onSave,
			validate,
		});

	return (
		<Dialog
			footer={
				<FooterSection>
					{saveError ? <SaveError role="alert">{saveError}</SaveError> : null}
					<FooterButtons>
						<LeftButtons>
							{item && onDelete ? (
								<Button
									disabled={isSaving}
									onClick={handleDelete}
									variant="secondary"
								>
									Delete
								</Button>
							) : null}
							{item && onCopy ? (
								<Button
									disabled={isSaving}
									onClick={handleCopy}
									variant="secondary"
								>
									Copy
								</Button>
							) : null}
						</LeftButtons>
						<RightButtons>
							<Button onClick={handleCancel} variant="text">
								Cancel
							</Button>
							<Button
								disabled={!isFormValid || isSaving}
								onClick={handleSave}
								variant="primary"
							>
								Save
							</Button>
						</RightButtons>
					</FooterButtons>
				</FooterSection>
			}
			isOpen={isOpen}
			label={item ? "Edit Travel Place" : "Add Travel Place"}
			onOpenChange={onClose}
			size="lg"
		>
			<ScrollableContent>
				<Form>
					<TravelItemFormFields
						errors={errors}
						formValues={formValues}
						onNameBlur={handleNameBlur}
						onTextFieldChange={handleFieldChange}
						onVisitedChange={setVisited}
					/>
				</Form>
			</ScrollableContent>
		</Dialog>
	);
};

export default TravelItemEditDialog;
