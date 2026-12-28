import { useNavigate, useSearch } from "@tanstack/react-router";
import { createContext, useContext } from "react";
import {
	formatAppointmentHeaderDate,
	formatDateParam,
	formatFullThaiDate,
	parseAnchorDate,
	shiftAnchorDate,
} from "#/client/shared/helpers/appointment-date.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { AppointmentsRange } from "#/shared/schemas/appointments/appointment-enums.schema";

type AppointmentsSelectItem = { label: string; value: AppointmentsRange };

interface AppointmentsHeaderContextValue {
	selectItems: AppointmentsSelectItem[];
	selectedRange: AppointmentsRange;
	selectedDateParam: string;
	todayDate: string;
	todayFullThaiDate: string;
	prevDate: string;
	nextDate: string;
	dateLabel: string;
	isCurrentToday: boolean;
	setSelectedRange: (range: AppointmentsRange) => void;
	setSelectedDate: (dateParam: string) => void;
	setDateAndRange: (dateParam: string, range: AppointmentsRange) => void;
}

const AppointmentsHeaderContext =
	createContext<AppointmentsHeaderContextValue | null>(null);

const RANGE_SELECT_ITEMS: AppointmentsSelectItem[] = [
	{
		label: "รายวัน",
		value: "day",
	},
	{
		label: "สัปดาห์",
		value: "week",
	},
	{
		label: "เดือน",
		value: "month",
	},
];

export function AppointmentsHeaderProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const { range, date } = useSearch({ from: "/_private/appointments/" });
	const navigate = useNavigate({ from: "/appointments/" });

	const selectedRange: AppointmentsRange = range ?? "day";

	const setSelectedRange = (nextRange: AppointmentsRange) => {
		navigate({
			search: (prev) => ({
				...prev,
				range: nextRange,
			}),
		});
	};

	const setSelectedDate = (dateParam: string) => {
		navigate({
			search: (prev) => ({
				...prev,
				date: dateParam,
			}),
		});
	};

	const setDateAndRange = (dateParam: string, nextRange: AppointmentsRange) => {
		navigate({
			search: (prev) => ({
				...prev,
				date: dateParam,
				range: nextRange,
			}),
		});
	};

	const todayDate = getTodayBangkokIsoDate();
	const anchorDate = parseAnchorDate(date);
	const selectedDateParam = formatDateParam(anchorDate);
	const todayFullThaiDate = formatFullThaiDate(todayDate);
	const prevDate = formatDateParam(
		shiftAnchorDate(anchorDate, selectedRange, -1),
	);
	const nextDate = formatDateParam(
		shiftAnchorDate(anchorDate, selectedRange, 1),
	);
	const dateLabel = formatAppointmentHeaderDate(anchorDate, selectedRange);
	const isCurrentToday = selectedDateParam === todayDate;

	return (
		<AppointmentsHeaderContext.Provider
			value={{
				selectItems: RANGE_SELECT_ITEMS,
				selectedRange,
				selectedDateParam,
				todayDate,
				todayFullThaiDate,
				prevDate,
				nextDate,
				dateLabel,
				isCurrentToday,
				setSelectedRange,
				setSelectedDate,
				setDateAndRange,
			}}
		>
			{children}
		</AppointmentsHeaderContext.Provider>
	);
}

export function useAppointmentsHeaderContext() {
	const context = useContext(AppointmentsHeaderContext);
	if (!context) {
		throw new Error(
			"useAppointmentsHeaderContext must be used within <AppointmentsHeaderProvider />",
		);
	}
	return context;
}
