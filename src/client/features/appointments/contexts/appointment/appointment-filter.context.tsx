import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

interface AppointmentFilterContextValue {
	showWeeklyHolidays: boolean;
	setShowWeeklyHolidays: (show: boolean) => void;
	showScheduleOverlays: boolean;
	setShowScheduleOverlays: (show: boolean) => void;
	showInactiveAppointments: boolean;
	setShowInactiveAppointments: (show: boolean) => void;
}

const AppointmentFilterContext =
	createContext<AppointmentFilterContextValue | null>(null);

export function AppointmentFilterProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [showWeeklyHolidays, setShowWeeklyHolidays] = useState(true);
	const [showScheduleOverlays, setShowScheduleOverlays] = useState(true);
	const [showInactiveAppointments, setShowInactiveAppointments] =
		useState(false);

	const value = useMemo<AppointmentFilterContextValue>(
		() => ({
			showWeeklyHolidays,
			setShowWeeklyHolidays,
			showScheduleOverlays,
			setShowScheduleOverlays,
			showInactiveAppointments,
			setShowInactiveAppointments,
		}),
		[showInactiveAppointments, showScheduleOverlays, showWeeklyHolidays],
	);

	return (
		<AppointmentFilterContext.Provider value={value}>
			{children}
		</AppointmentFilterContext.Provider>
	);
}

export function useAppointmentFilterContext() {
	const ctx = useContext(AppointmentFilterContext);
	if (!ctx) {
		throw new Error(
			"useAppointmentFilterContext must be used inside AppointmentFilterProvider",
		);
	}
	return ctx;
}
