import Button from "@common/button/Button";
import { ChevronLeftIcon, ChevronRightIcon } from "@common/icons";
import Tooltip from "@common/tooltip/Tooltip";
import {
	addMonths,
	endOfMonth,
	format,
	getDate,
	getDay,
	isSameDay,
	isValid,
	parse,
	startOfMonth,
	subMonths,
} from "date-fns";
import {
	type JSX,
	type RefObject,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	DateInput,
	DateInputField,
	DateInputLabel,
	DayButton,
	DayGrid,
	Header,
	ModalActions,
	ModalTitle,
	MonthButton,
	MonthLabel,
	Panel,
	WeekdayCell,
	WeekdayRow,
} from "./DatePickerLayout";

const DISPLAY_DATE_FORMAT = "MM/dd/yyyy";
const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"] as const;
const CALENDAR_DAY_COUNT = 42;
const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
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

type CalendarDayCell = {
	readonly day: number;
	readonly isAdjacentMonth: boolean;
	readonly key: string;
	readonly monthOffset: -1 | 0 | 1;
};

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
		if (isValid(parsedValue)) {
			return parsedValue;
		}
	}

	return null;
};

const getCalendarDays = (month: Date): CalendarDayCell[] => {
	const firstDay = startOfMonth(month);
	const firstDayWeekday = getDay(firstDay);
	const monthLength = getDate(endOfMonth(month));
	const previousMonthLength = getDate(endOfMonth(subMonths(month, 1)));
	const leadingDays = Array.from({ length: firstDayWeekday }, (_, index) => ({
		day: previousMonthLength - firstDayWeekday + index + 1,
		isAdjacentMonth: true,
		key: `previous-day-${month.getFullYear()}-${month.getMonth()}-${index + 1}`,
		monthOffset: -1 as const,
	}));
	const days = Array.from({ length: monthLength }, (_, index) => ({
		day: index + 1,
		isAdjacentMonth: false,
		key: `day-${month.getFullYear()}-${month.getMonth()}-${index + 1}`,
		monthOffset: 0 as const,
	}));
	const trailingDays = Array.from(
		{ length: CALENDAR_DAY_COUNT - leadingDays.length - days.length },
		(_, index) => ({
			day: index + 1,
			isAdjacentMonth: true,
			key: `next-day-${month.getFullYear()}-${month.getMonth()}-${index + 1}`,
			monthOffset: 1 as const,
		}),
	);

	return [...leadingDays, ...days, ...trailingDays];
};

type TypedDateFieldProps = {
	readonly id: string;
	readonly onSelect: (value: string) => void;
	readonly value: string | undefined;
};

const TypedDateField = ({
	id,
	onSelect,
	value,
}: TypedDateFieldProps): JSX.Element => {
	const [inputText, setInputText] = useState(value ?? "");
	const [previousInputValue, setPreviousInputValue] = useState(value);
	if (previousInputValue !== value) {
		setPreviousInputValue(value);
		setInputText(value ?? "");
	}
	const parsedInput = parseDateValue(inputText);

	return (
			<DateInputField>
				<DateInputLabel htmlFor={id}>
					Date
				</DateInputLabel>
				<DateInput
					aria-invalid={inputText.trim() !== "" && parsedInput === null}
					id={id}
					onBlur={() => {
						const parsedValue = parseDateValue(inputText);
						if (parsedValue) {
							onSelect(format(parsedValue, DISPLAY_DATE_FORMAT));
						}
					}}
					onChange={(event) => {
						setInputText(event.target.value);
					}}
					onKeyDown={(event) => {
						if (event.key !== "Enter") {
							return;
						}
						const parsedValue = parseDateValue(inputText);
						if (parsedValue) {
							onSelect(format(parsedValue, DISPLAY_DATE_FORMAT));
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
	const selectedDate = useMemo(() => parseDateValue(value), [value]);
	const [month, setMonth] = useState<Date>(() => selectedDate ?? new Date());
	const [pendingDate, setPendingDate] = useState<Date | null>(selectedDate);
	const calendarDays = useMemo(() => getCalendarDays(month), [month]);
	const [previousSelectedDate, setPreviousSelectedDate] =
		useState(selectedDate);
	if (previousSelectedDate !== selectedDate) {
		setPreviousSelectedDate(selectedDate);
		if (selectedDate) {
			setMonth(selectedDate);
			setPendingDate(selectedDate);
		}
	}
	const [wasOpen, setWasOpen] = useState(isOpen);
	if (wasOpen !== isOpen) {
		setWasOpen(isOpen);
		if (isOpen && variant === "modal") {
			// Discard any draft left over from a dismissed picker.
			setPendingDate(selectedDate);
			setMonth(() => selectedDate ?? new Date());
		}
	}

	// Only where focus starts: a date typed while open must not reopen the panel.
	const getInitialFocusDate = useEffectEvent(() => selectedDate ?? new Date());

	useLayoutEffect(() => {
		const panel = panelRef.current;
		if (!isOpen || !panel) return undefined;
		const isModal = variant === "modal";
		const previouslyFocused = isModal ? document.activeElement : null;
		if (isModal) {
			// Makes the rest of the page inert, so focus stays in the picker.
			panel.showModal();
		} else {
			// anchorRef is not attached yet when the picker mounts already open.
			panel.showPopover({
				source: anchorRef?.current ?? panel.parentElement ?? undefined,
			});
		}
		const focusDate = format(getInitialFocusDate(), "MMMM d, yyyy");
		panel
			.querySelector<HTMLButtonElement>(
				`button[aria-label="${CSS.escape(focusDate)}"]`,
			)
			?.focus();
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
			<TypedDateField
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
					content="Previous month"
					isHoverableContentDisabled={true}
					isPortalled={false}
					trigger={
						<MonthButton
							aria-label="Previous month"
							onClick={() => {
								setMonth((previousMonth) => subMonths(previousMonth, 1));
							}}
							type="button"
						>
							<ChevronLeftIcon isAriaHidden={true} isFocusable={false} />
						</MonthButton>
					}
				/>
				<MonthLabel>{format(month, "MMMM yyyy")}</MonthLabel>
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
							type="button"
						>
							<ChevronRightIcon isAriaHidden={true} isFocusable={false} />
						</MonthButton>
					}
				/>
			</Header>

			<WeekdayRow aria-hidden="true">
				{WEEKDAY_LABELS.map((label, index) => (
					<WeekdayCell key={WEEKDAY_KEYS[index]}>{label}</WeekdayCell>
				))}
			</WeekdayRow>

			<DayGrid>
				{calendarDays.map(
					({ day, isAdjacentMonth, key, monthOffset }, index) => {
						const dayDate = new Date(
							month.getFullYear(),
							month.getMonth() + monthOffset,
							day,
						);
						const comparisonDate =
							variant === "modal" ? pendingDate : selectedDate;
						const isSelected =
							comparisonDate !== null && isSameDay(dayDate, comparisonDate);

						return (
							<DayButton
								$isAdjacentMonth={isAdjacentMonth}
								$isSelected={isSelected}
								aria-label={format(dayDate, "MMMM d, yyyy")}
								aria-selected={isSelected}
								key={key}
								onClick={() => {
									if (isAdjacentMonth) {
										setMonth(dayDate);
									}
									if (variant === "modal") {
										setPendingDate(dayDate);
										return;
									}
									onSelect(format(dayDate, DISPLAY_DATE_FORMAT));
									onOpenChange(false);
								}}
								onKeyDown={(event) => {
									const offsets: Partial<Record<string, number>> = {
										ArrowDown: 7,
										ArrowLeft: -1,
										ArrowRight: 1,
										ArrowUp: -7,
									};
									const offset = offsets[event.key];
									if (offset === undefined) {
										return;
									}
									event.preventDefault();
									const dayButtons =
										event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
											"button",
										);
									// item() returns null past either end of the grid.
									const nextButton = dayButtons?.item(index + offset);
									nextButton?.focus();
								}}
								type="button"
							>
								{day}
							</DayButton>
						);
					},
				)}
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
