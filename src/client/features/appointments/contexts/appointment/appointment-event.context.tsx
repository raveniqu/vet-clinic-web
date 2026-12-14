import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";

export interface AppointmentEventContextValue {
	appointment: AppointmentItemDto;
	layoutMode: "day" | "week" | "month" | "agenda";
	startMinute: number;
	endMinute: number;
	columnIndex: number;
	columnCount: number;
	showVetName: boolean;
}

const AppointmentEventContext =
	createContext<AppointmentEventContextValue | null>(null);

export function AppointmentEventProvider({
	value,
	children,
}: {
	value: AppointmentEventContextValue;
	children: ReactNode;
}) {
	return (
		<AppointmentEventContext.Provider value={value}>
			{children}
		</AppointmentEventContext.Provider>
	);
}

export function useAppointmentEventContext() {
	const ctx = useContext(AppointmentEventContext);
	if (!ctx) {
		throw new Error(
			"useAppointmentEventContext must be used inside AppointmentEventProvider",
		);
	}
	return ctx;
}
