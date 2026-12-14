import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentWeekColumnModel } from "#/client/features/appointments/models/appointment/appointment.model";

const AppointmentWeekColumnContext =
	createContext<AppointmentWeekColumnModel | null>(null);

export function AppointmentWeekColumnProvider({
	value,
	children,
}: {
	value: AppointmentWeekColumnModel;
	children: ReactNode;
}) {
	return (
		<AppointmentWeekColumnContext.Provider value={value}>
			{children}
		</AppointmentWeekColumnContext.Provider>
	);
}

export function useAppointmentWeekColumnContext() {
	const ctx = useContext(AppointmentWeekColumnContext);
	if (!ctx) {
		throw new Error(
			"useAppointmentWeekColumnContext must be used inside AppointmentWeekColumnProvider",
		);
	}
	return ctx;
}
