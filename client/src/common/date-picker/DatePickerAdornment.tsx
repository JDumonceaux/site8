import CalendarButton from "@common/button/calendar/CalendarButton";
import Tooltip from "@common/tooltip/Tooltip";
import { type JSX, useId, useRef } from "react";
import styled from "styled-components";
import DatePicker, { type DatePickerVariant } from "./DatePicker.js";

type DatePickerAdornmentProps = {
	readonly isOpen: boolean;
	readonly onOpenChange: (isOpen: boolean) => void;
	readonly onSelect: (date: string) => void;
	readonly value?: string;
	readonly variant?: DatePickerVariant;
};

const DatePickerAdornment = ({
	isOpen,
	onOpenChange,
	onSelect,
	value,
	variant = "docked",
}: DatePickerAdornmentProps): JSX.Element => {
	const triggerId = useId();
	const panelId = `${triggerId}-dialog`;
	const anchorRef = useRef<HTMLDivElement>(null);

	const toggleDatePicker = (): void => {
		onOpenChange(!isOpen);
	};

	return (
		<Anchor ref={anchorRef}>
			<Tooltip
				content="Select date"
				trigger={
					<span>
						<CalendarButton
							aria-controls={panelId}
							aria-expanded={isOpen}
							aria-haspopup="dialog"
							id={triggerId}
							onClick={toggleDatePicker}
							onMouseDown={(event) => {
								event.stopPropagation();
							}}
						/>
					</span>
				}
			/>
			<DatePicker
				anchorRef={anchorRef}
				id={panelId}
				isOpen={isOpen}
				labelledBy={triggerId}
				onOpenChange={onOpenChange}
				onSelect={onSelect}
				value={value}
				variant={variant}
			/>
		</Anchor>
	);
};

export default DatePickerAdornment;

const Anchor = styled.div`
  position: relative;
  display: inline-flex;
`;
