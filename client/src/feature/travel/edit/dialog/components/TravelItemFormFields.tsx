import Input from "@common/input/Input";
import type { FieldError } from "@types";
import type { JSX } from "react";
import type { PlaceFormValues } from "../utils/placeFormMapper";

type PlaceTextField = Exclude<keyof PlaceFormValues, "visited">;

type TravelItemFormFieldsProps = {
	readonly errors: Partial<Record<PlaceTextField, string>>;
	readonly formValues: PlaceFormValues;
	readonly onNameBlur: () => void;
	readonly onTextFieldChange: (
		field: PlaceTextField,
	) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
	readonly onVisitedChange: (value: boolean) => void;
};

const toFieldErrors = (error: string | undefined): FieldError[] | undefined => {
	if (!error) return undefined;
	return [{ message: error }];
};

const TravelItemFormFields = ({
	errors,
	formValues,
	onNameBlur,
	onTextFieldChange,
	onVisitedChange,
}: TravelItemFormFieldsProps): JSX.Element => {
	return (
		<>
			<Input.Text
				errors={toFieldErrors(errors.name)}
				id="name"
				isRequired={true}
				label="Name"
				onBlur={onNameBlur}
				onChange={onTextFieldChange("name")}
				value={formValues.name}
			/>
			<Input.Text
				errors={toFieldErrors(errors.city)}
				id="city"
				label="City"
				onChange={onTextFieldChange("city")}
				value={formValues.city}
			/>
			<Input.Text
				errors={toFieldErrors(errors.country)}
				id="country"
				label="Country"
				onChange={onTextFieldChange("country")}
				value={formValues.country}
			/>
			<Input.Text
				errors={toFieldErrors(errors.state)}
				id="state"
				label="State"
				onChange={onTextFieldChange("state")}
				value={formValues.state}
			/>
			<Input.Text
				errors={toFieldErrors(errors.region)}
				id="region"
				label="Region"
				onChange={onTextFieldChange("region")}
				value={formValues.region}
			/>
			<Input.Text
				errors={toFieldErrors(errors.address)}
				id="address"
				label="Address"
				onChange={onTextFieldChange("address")}
				value={formValues.address}
			/>
			<Input.TextArea
				errors={toFieldErrors(errors.description)}
				id="description"
				label="Description"
				onChange={onTextFieldChange("description")}
				rows={4}
				value={formValues.description}
			/>
			<Input.Text
				errors={toFieldErrors(errors.type)}
				id="type"
				label="Type"
				onChange={onTextFieldChange("type")}
				value={formValues.type}
			/>
			<Input.Text
				errors={toFieldErrors(errors.lat)}
				id="lat"
				label="Latitude"
				onChange={onTextFieldChange("lat")}
				placeholder="e.g. 40.7128"
				value={formValues.lat}
			/>
			<Input.Text
				errors={toFieldErrors(errors.lon)}
				id="lon"
				label="Longitude"
				onChange={onTextFieldChange("lon")}
				placeholder="e.g. -74.0060"
				value={formValues.lon}
			/>
			<Input.Text
				errors={toFieldErrors(errors.tags)}
				id="tags"
				label="Tags (comma-separated)"
				onChange={onTextFieldChange("tags")}
				placeholder="e.g. beach, historic, museum"
				value={formValues.tags}
			/>
			<Input.Checkbox
				checked={formValues.visited}
				fieldName="visited"
				id="visited"
				label="Visited"
				lineId="place"
				onChange={(_lineId, _fieldName, event) => {
					onVisitedChange(event.target.checked);
				}}
			/>
		</>
	);
};

export default TravelItemFormFields;
