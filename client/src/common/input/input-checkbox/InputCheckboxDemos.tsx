import { type JSX, useState } from "react";
import InputCheckbox from "./InputCheckbox";

export const RenderParentAndChildren = (): JSX.Element => {
	const [selected, setSelected] = useState([
		{ checked: true, id: "record-1" },
		{ checked: false, id: "record-2" },
		{ checked: false, id: "record-3" },
	]);
	const isAllSelected = selected.every((record) => record.checked);
	const isSomeSelected = selected.some((record) => record.checked);
	return (
		<fieldset>
			<legend>Records to include</legend>
			<InputCheckbox
				checked={isAllSelected}
				fieldName="all"
				indeterminate={isSomeSelected && !isAllSelected}
				label="Include all records"
				lineId="all"
				onChange={(_lineId, _fieldName, event) => {
					setSelected(
						selected.map((record) => ({
							...record,
							checked: event.target.checked,
						})),
					);
				}}
			/>
			{selected.map(({ checked, id }) => (
				<InputCheckbox
					checked={checked}
					fieldName="include"
					key={id}
					label={id}
					lineId={id}
					onChange={(_lineId, _fieldName, event) => {
						setSelected(
							selected.map((record) =>
								record.id === id
									? { ...record, checked: event.target.checked }
									: record,
							),
						);
					}}
				/>
			))}
		</fieldset>
	);
};

export const RenderStateMatrix = (): JSX.Element => {
	const [items, setItems] = useState(() =>
		[
			{ disabled: false, id: "enabled", isError: false, label: "Enabled" },
			{ disabled: false, id: "error", isError: true, label: "Error" },
			{ disabled: true, id: "disabled", isError: false, label: "Disabled" },
			{
				disabled: true,
				id: "disabled-error",
				isError: true,
				label: "Disabled error",
			},
		].flatMap((status) =>
			[
				{
					checked: false,
					id: "unselected",
					indeterminate: false,
					label: "Unselected",
				},
				{
					checked: true,
					id: "selected",
					indeterminate: false,
					label: "Selected",
				},
				{ checked: false, id: "mixed", indeterminate: true, label: "Mixed" },
			].map((selection) => ({
				...status,
				...selection,
				id: `${status.id}-${selection.id}`,
				label: `${status.label}: ${selection.label}`,
			})),
		),
	);
	return (
		<div>
			<div>
				Hover, press, or Tab through enabled controls. Switch light/dark using
				the toolbar. System reduced-motion and high-contrast preferences are
				respected.
			</div>
			<div
				style={{
					display: "grid",
					gap: 16,
					gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
				}}
			>
				{items.map((item) => (
					<InputCheckbox
						checked={item.checked}
						disabled={item.disabled}
						fieldName="include"
						indeterminate={item.indeterminate}
						isError={item.isError}
						key={item.id}
						label={item.label}
						lineId={item.id}
						messages={
							item.isError ? { error: "Review this selection." } : undefined
						}
						onChange={(_lineId, _fieldName, event) => {
							setItems(
								items.map((record) =>
									record.id === item.id
										? {
												...record,
												checked: event.target.checked,
												indeterminate: false,
											}
										: record,
								),
							);
						}}
					/>
				))}
			</div>
		</div>
	);
};
