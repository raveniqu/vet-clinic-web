import { useNavigate, useSearch } from "@tanstack/react-router";
import {
	addMonths,
	eachDayOfInterval,
	endOfMonth,
	endOfWeek,
	format,
	isSameDay,
	isSameMonth,
	startOfMonth,
	startOfWeek,
	subMonths,
} from "date-fns";
import { th } from "date-fns/locale";
import { useEffect, useMemo, useState } from "react";
import {
	formatDateParam,
	parseAnchorDate,
} from "#/client/shared/helpers/appointment-date.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

const WEEKDAY_LABELS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

export function useAppointmentMiniCalendar() {
	const { date } = useSearch({ from: "/_private/appointments/" });
	const navigate = useNavigate({ from: "/appointments/" });

	const selectedDate = useMemo(() => parseAnchorDate(date), [date]);
	const today = useMemo(() => parseAnchorDate(getTodayBangkokIsoDate()), []);

	const [displayMonth, setDisplayMonth] = useState<Date>(() =>
		startOfMonth(selectedDate),
	);

	useEffect(() => {
		setDisplayMonth(startOfMonth(selectedDate));
	}, [selectedDate]);

	const monthYearHeading = useMemo(() => {
		const buddhistYear = displayMonth.getFullYear() + 543;
		return `${format(displayMonth, "MMMM", { locale: th })} ${buddhistYear}`;
	}, [displayMonth]);

	const calendarDays = useMemo(() => {
		const monthStart = startOfMonth(displayMonth);
		const monthEnd = endOfMonth(displayMonth);
		const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
		const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

		return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((day) => ({
			date: day,
			dateParam: formatDateParam(day),
			dayNumber: format(day, "d"),
			isCurrentMonth: isSameMonth(day, displayMonth),
			isSelected: isSameDay(day, selectedDate),
			isToday: isSameDay(day, today),
		}));
	}, [displayMonth, selectedDate, today]);

	const handlePreviousMonth = () => {
		setDisplayMonth((prev) => startOfMonth(subMonths(prev, 1)));
	};

	const handleNextMonth = () => {
		setDisplayMonth((prev) => startOfMonth(addMonths(prev, 1)));
	};

	const handleSelectDate = (dateParam: string) => {
		navigate({ search: (prev) => ({ ...prev, date: dateParam }) });
	};

	return {
		weekdayLabels: WEEKDAY_LABELS,
		monthYearHeading,
		calendarDays,
		handlePreviousMonth,
		handleNextMonth,
		handleSelectDate,
	};
}
