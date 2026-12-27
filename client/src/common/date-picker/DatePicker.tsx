import Button from "@common/button/Button";
import { ChevronLeftIcon, ChevronRightIcon } from "@common/icons";
import Tooltip from "@common/tooltip/Tooltip";
import {
	addDays,
	addMonths,
	addWeeks,
	addYears,
	endOfWeek,
	format,
	isSameDay,
	isSameMonth,
	isValid,
	parse,
	startOfMonth,
	startOfWeek,
	subMonths,
} from "date-fns";
import {
	type JSX,
	type KeyboardEvent as ReactKeyboardEvent,
	type RefObject,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import {
	DateInput,
	DateInputField,
	DateInputLabel,
	DayButton,
	DayCell,
	DayGrid,
	Header,
	ModalActions,
	ModalTitle,
	MonthButton,
	MonthLabel,
	Panel,
	WeekdayCell,
	YearSelect,
} from "./DatePickerLayout";

const DISPLAY_DATE_FORMAT = "MM/dd/yyyy";
const WEEKDAYS = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
] as const;
const CALENDAR_WEEK_COUNT = 6;
const FIRST_LISTED_YEAR = 1500;
// Below this, the year was typed with two digits: "1/2/90" parses as year 90.
const EARLIEST_YEAR = 100;
export type DatePickerVariant = "docked" | "input" | "modal";

// Backdrop clicks target the dialog itself, so compare positions for those.
const isOutsidePicker = (
	{ clientX, clientY }: MouseEvent,
	target: Node,
	panel: HTMLDialogElement,
	anchor: HTMLDivElement | null | undefined,
): boolean => {
	if (target !== panel) {
		return !panel.contains(target) && !anchor?.contains(target);
	}
	const { bottom, left, right, top } = panel.getBoundingClientRect();
	return clientX < left || clientX > right || clientY < top || clientY > bottom;
};

const closePanel = (panel: HTMLDialogElement): void => {
	if (panel.matches(":popover-open")) {
		panel.hidePopover();
	} else {
		panel.close();
	}
};

const getTabStop = (panel: HTMLDialogElement | null): HTMLElement | null =>
	panel?.querySelector<HTMLElement>(':scope td [tabindex="0"]') ?? null;

export type DatePickerProps = {
	readonly anchorRef?: RefObject<HTMLDivElement | null>;
	readonly id?: string;
	readonly isOpen: boolean;
	readonly labelledBy?: string;
	readonly onOpenChange: (isOpen: boolean) => void;
	readonly onSelect: (value: string) => void;
	readonly value?: string;
	readonly variant?: DatePickerVariant;
};

const parseDateValue = (value?: string): Date | null => {
	if (!value?.trim()) {
		return null;
	}

	const normalizedValue = value
		.trim()
		.replaceAll(".", "")
		.replaceAll(/\s+/gu, " ");
	const formats = [
		DISPLAY_DATE_FORMAT,
		"M/d/yyyy",
		"MMM d, yyyy",
		"MMMM d, yyyy",
		"MMM d yyyy",
		"MMMM d yyyy",
	] as const;

	for (const formatString of formats) {
		const parsedValue = parse(normalizedValue, formatString, new Date());
		if (isValid(parsedValue) && parsedValue.getFullYear() >= EARLIEST_YEAR) {
			return parsedValue;
		}
	}

	return null;
};

const getCalendarWeeks = (month: Date): Date[][] => {
	const firstDay = startOfWeek(startOfMonth(month));
	return Array.from({ length: CALENDAR_WEEK_COUNT }, (_week, weekIndex) =>
		WEEKDAYS.map((_weekday, dayIndex) =>
			addDays(firstDay, weekIndex * WEEKDAYS.length + dayIndex),
		),
	);
};

/**
The usual range, stretched to include the year shown.
*/
const getListedYears = (shownYear: number): number[] => {
	const first = Math.min(FIRST_LISTED_YEAR, shownYear);
	const last = Math.max(new Date().getFullYear(), shownYear);
	return Array.from({ length: last - first + 1 }, (_, index) => first + index);
};

const getKeyboardDay = (
	{ key, shiftKey }: ReactKeyboardEvent,
	day: Date,
): Date | null => {
	switch (key) {
		case "ArrowDown": {
			return addWeeks(day, 1);
		}
		case "ArrowLeft": {
			return addDays(day, -1);
		}
		case "ArrowRight": {
			return addDays(day, 1);
		}
		case "ArrowUp": {
			return addWeeks(day, -1);
		}
		case "End": {
			return endOfWeek(day);
		}
		case "Home": {
			return startOfWeek(day);
		}
		case "PageDown": {
			return shiftKey ? addYears(day, 1) : addMonths(day, 1);
		}
		case "PageUp": {
			return shiftKey ? addYears(day, -1) : addMonths(day, -1);
		}
		default: {
			return null;
		}
	}
};

type DateTextInputProps = {
	readonly id: string;
	readonly onSelect: (value: string) => void;
	readonly value: string | undefined;
};

const DateTextInput = ({
	id,
	onSelect,
	value,
}: DateTextInputProps): JSX.Element => {
	const [inputText, setInputText] = useState(value ?? "");
	const [previousValue, setPreviousValue] = useState(value);
	if (previousValue !== value) {
		setPreviousValue(value);
		setInputText(value ?? "");
	}

	const parsedInput = parseDateValue(inputText);
	const selectTypedDate = (): void => {
		if (parsedInput) {
			onSelect(format(parsedInput, DISPLAY_DATE_FORMAT));
		}
	};

	return (
		<DateInputField>
			<DateInputLabel htmlFor={id}>Date</DateInputLabel>
			<DateInput
				aria-invalid={inputText.trim() !== "" && parsedInput === null}
				id={id}
				onBlur={selectTypedDate}
				onChange={(event) => {
					setInputText(event.target.value);
				}}
				onKeyDown={(event) => {
					if (event.key === "Enter") {
						selectTypedDate();
					}
				}}
				placeholder="MM/DD/YYYY"
				type="text"
				value={inputText}
			/>
		</DateInputField>
	);
};

const DatePicker = ({
	anchorRef,
	id,
	isOpen,
	labelledBy,
	onOpenChange,
	onSelect,
	value,
	variant = "docked",
}: DatePickerProps): JSX.Element | null => {
	const panelRef = useRef<HTMLDialogElement>(null);
	const selectedDate = parseDateValue(value);
	const [month, setMonth] = useState<Date>(() => selectedDate ?? new Date());
	const [pendingDate, setPendingDate] = useState<Date | null>(selectedDate);
	const [previousValue, setPreviousValue] = useState(value);
	// Set only to move focus to a day: by keyboard, or by a click in a modal.
	const [focusedDay, setFocusedDay] = useState<Date | null>(null);
	// Compare the text, not the date: parsing makes a new Date on every render.
	if (previousValue !== value) {
		setPreviousValue(value);
		if (selectedDate) {
			setMonth(selectedDate);
			setPendingDate(selectedDate);
			setFocusedDay(null);
		}
	}
	const [today, setToday] = useState(() => new Date());
	const [wasOpen, setWasOpen] = useState(isOpen);
	if (wasOpen !== isOpen) {
		setWasOpen(isOpen);
		setFocusedDay(null);
		setToday(() => new Date());
		if (isOpen && variant === "modal") {
			// Discard any draft left over from a dismissed picker.
			setPendingDate(selectedDate);
			setMonth(() => selectedDate ?? new Date());
		}
	}

	const shownYear = month.getFullYear();
	const shownSelection = variant === "modal" ? pendingDate : selectedDate;
	const tabStopDay =
		[focusedDay, shownSelection, today].find(
			(day) => day !== null && isSameMonth(day, month),
		) ?? startOfMonth(month);

	useLayoutEffect(() => {
		if (focusedDay !== null) getTabStop(panelRef.current)?.focus();
	}, [focusedDay]);

	useLayoutEffect(() => {
		const panel = panelRef.current;
		if (!isOpen || !panel) return undefined;
		const isModal = variant === "modal";
		const previouslyFocused = isModal ? document.activeElement : null;
		// Opening then focuses this day. Otherwise a modal first focuses its
		// "Previous month" button, whose tooltip would open and stay.
		getTabStop(panel)?.setAttribute("autofocus", "");
		if (isModal) {
			// Makes the rest of the page inert, so focus stays in the picker.
			panel.showModal();
		} else {
			// anchorRef is not attached yet when the picker mounts already open.
			panel.showPopover({
				source: anchorRef?.current ?? panel.parentElement ?? undefined,
			});
		}
		return () => {
			// Removing the focused panel can move focus to the document body.
			const shouldRestoreFocus =
				panel.contains(document.activeElement) ||
				document.activeElement === document.body;
			closePanel(panel);
			if (!shouldRestoreFocus) return;
			const opener = labelledBy
				? document.querySelector(`#${CSS.escape(labelledBy)}`)
				: previouslyFocused;
			if (opener instanceof HTMLElement) opener.focus();
		};
	}, [anchorRef, isOpen, labelledBy, variant]);

	const requestClose = useEffectEvent(() => {
		onOpenChange(false);
	});

	useEffect(() => {
		const handlePointerDown = (event: MouseEvent): void => {
			const { target } = event;
			if (!(target instanceof Node)) {
				return;
			}

			const panel = panelRef.current;
			if (panel && isOutsidePicker(event, target, panel, anchorRef?.current)) {
				requestClose();
			}
		};

		const handleEscape = (event: KeyboardEvent): void => {
			if (event.key !== "Escape") {
				return;
			}

			event.preventDefault();
			event.stopPropagation();
			requestClose();
		};

		if (isOpen) {
			document.addEventListener("mousedown", handlePointerDown);
			globalThis.addEventListener("keydown", handleEscape, { capture: true });
		}

		return () => {
			if (!isOpen) {
				return;
			}

			document.removeEventListener("mousedown", handlePointerDown);
			globalThis.removeEventListener("keydown", handleEscape, true);
		};
	}, [anchorRef, isOpen]);

	if (variant === "input") {
		return (
			<DateTextInput
				id={id ?? labelledBy ?? "date-input"}
				onSelect={onSelect}
				value={value}
			/>
		);
	}

	if (!isOpen) {
		return null;
	}

	const calendar = (
		<>
			<Header>
				<Tooltip
					align="start"
					content="Previous month"
					isHoverableContentDisabled={true}
					isPortalled={false}
					trigger={
						<MonthButton
							aria-label="Previous month"
							onClick={() => {
								setMonth((previousMonth) => subMonths(previousMonth, 1));
							}}
						>
							<ChevronLeftIcon isAriaHidden={true} isFocusable={false} />
						</MonthButton>
					}
				/>
				<MonthLabel>
					{format(month, "MMMM")}
					<YearSelect
						aria-label="Year"
						onChange={(event) => {
							setMonth(
								new Date(Number(event.target.value), month.getMonth(), 1),
							);
						}}
						value={shownYear}
					>
						{getListedYears(shownYear).map((year) => (
							<option key={year} value={year}>
								{year}
							</option>
						))}
					</YearSelect>
				</MonthLabel>
				<Tooltip
					content="Next month"
					isHoverableContentDisabled={true}
					isPortalled={false}
					trigger={
						<MonthButton
							aria-label="Next month"
							onClick={() => {
								setMonth((previousMonth) => addMonths(previousMonth, 1));
							}}
						>
							<ChevronRightIcon isAriaHidden={true} isFocusable={false} />
						</MonthButton>
					}
				/>
			</Header>

			<DayGrid aria-label={format(month, "MMMM yyyy")} role="grid">
				<thead>
					<tr>
						{WEEKDAYS.map((weekday) => (
							<WeekdayCell aria-label={weekday} key={weekday} scope="col">
								{weekday.charAt(0)}
							</WeekdayCell>
						))}
					</tr>
				</thead>
				<tbody>
					{getCalendarWeeks(month).map((week) => (
						<tr key={week[0].getTime()}>
							{week.map((day) => {
								const isAdjacentMonth = !isSameMonth(day, month);
								const isSelected =
									shownSelection !== null && isSameDay(day, shownSelection);
								const isToday = isSameDay(day, today);

								return (
									<DayCell aria-selected={isSelected} key={day.getTime()}>
										<DayButton
											$isAdjacentMonth={isAdjacentMonth}
											$isSelected={isSelected}
											$isToday={isToday}
											aria-current={isToday ? "date" : undefined}
											aria-label={format(day, "MMMM d, yyyy")}
											onClick={() => {
												if (isAdjacentMonth) {
													setMonth(day);
												}
												if (variant === "modal") {
													setPendingDate(day);
													setFocusedDay(day);
													return;
												}
												onSelect(format(day, DISPLAY_DATE_FORMAT));
												onOpenChange(false);
											}}
											onKeyDown={(event) => {
												const nextDay = getKeyboardDay(event, day);
												if (nextDay === null) {
													return;
												}
												event.preventDefault();
												setMonth(nextDay);
												setFocusedDay(nextDay);
											}}
											tabIndex={isSameDay(day, tabStopDay) ? 0 : -1}
											type="button"
										>
											{day.getDate()}
										</DayButton>
									</DayCell>
								);
							})}
						</tr>
					))}
				</tbody>
			</DayGrid>
		</>
	);

	if (variant === "modal") {
		return (
			<Panel
				$variant="modal"
				aria-label="Date picker"
				aria-labelledby={labelledBy}
				aria-modal="true"
				id={id}
				onCancel={(event) => {
					event.preventDefault();
					onOpenChange(false);
				}}
				ref={panelRef}
			>
				<ModalTitle>Select date</ModalTitle>
				{calendar}
				<ModalActions>
					<Button
						onClick={() => {
							onOpenChange(false);
						}}
						type="button"
						variant="text"
					>
						Cancel
					</Button>
					<Button
						onClick={() => {
							if (pendingDate) {
								onSelect(format(pendingDate, DISPLAY_DATE_FORMAT));
							}
							onOpenChange(false);
						}}
						type="button"
						variant="text"
					>
						OK
					</Button>
				</ModalActions>
			</Panel>
		);
	}

	return (
		<Panel
			$variant="docked"
			aria-label="Date picker"
			aria-labelledby={labelledBy}
			id={id}
			open={true}
			popover="manual"
			ref={panelRef}
		>
			{calendar}
		</Panel>
	);
};

export default DatePicker;
