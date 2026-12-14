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
import type {
	AppointmentsMode,
	AppointmentsRange,
} from "#/shared/schemas/appointments/appointment-enums.schema";

type AppointmentsSelectItem = { label: string; value: AppointmentsRange };

interface AppointmentsHeaderContextValue {
	selectItems: AppointmentsSelectItem[];
	selectedMode: AppointmentsMode;
	selectedRange: AppointmentsRange;
	selectedDateParam: string;
	todayDate: string;
	todayFullThaiDate: string;
	prevDate: string;
	nextDate: string;
	dateLabel: string;
	isCurrentToday: boolean;
	setSelectedMode: (mode: AppointmentsMode) => void;
	setSelectedRange: (range: AppointmentsRange) => void;
	setSelectedDate: (dateParam: string) => void;
	setDateAndRange: (dateParam: string, range: AppointmentsRange) => void;
	openAppointmentDateView: (
		dateParam: string,
		range?: AppointmentsRange,
	) => void;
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
	const { mode, range, date } = useSearch({ from: "/_private/appointments/" });
	const navigate = useNavigate({ from: "/appointments/" });

	const selectedMode: AppointmentsMode = mode ?? "queue";
	const selectedRange: AppointmentsRange = range ?? "day";

	const setSelectedMode = (nextMode: AppointmentsMode) => {
		navigate({
			search: (prev) => ({
				...prev,
				mode: nextMode,
			}),
		});
	};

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

	const openAppointmentDateView = (
		dateParam: string,
		nextRange: AppointmentsRange = "day",
	) => {
		navigate({
			search: (prev) => ({
				...prev,
				mode: "appointment",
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
				selectedMode,
				selectedRange,
				selectedDateParam,
				todayDate,
				todayFullThaiDate,
				prevDate,
				nextDate,
				dateLabel,
				isCurrentToday,
				setSelectedMode,
				setSelectedRange,
				setSelectedDate,
				setDateAndRange,
				openAppointmentDateView,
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
