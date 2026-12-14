import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentDayColumnModel } from "#/client/features/appointments/models/appointment/appointment.model";

const AppointmentDayColumnContext =
	createContext<AppointmentDayColumnModel | null>(null);

export function AppointmentDayColumnProvider({
	value,
	children,
}: {
	value: AppointmentDayColumnModel;
	children: ReactNode;
}) {
	return (
		<AppointmentDayColumnContext.Provider value={value}>
			{children}
		</AppointmentDayColumnContext.Provider>
	);
}

export function useAppointmentDayColumnContext() {
	const ctx = useContext(AppointmentDayColumnContext);
	if (!ctx) {
		throw new Error(
			"useAppointmentDayColumnContext must be used inside AppointmentDayColumnProvider",
		);
	}
	return ctx;
}
