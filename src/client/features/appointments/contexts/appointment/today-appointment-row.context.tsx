import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";

const TodayAppointmentRowContext = createContext<AppointmentItemDto | null>(
	null,
);

export function TodayAppointmentRowProvider({
	appointment,
	children,
}: {
	appointment: AppointmentItemDto;
	children: ReactNode;
}) {
	return (
		<TodayAppointmentRowContext.Provider value={appointment}>
			{children}
		</TodayAppointmentRowContext.Provider>
	);
}

export function useTodayAppointmentRowContext(): AppointmentItemDto {
	const ctx = useContext(TodayAppointmentRowContext);
	if (!ctx) {
		throw new Error(
			"useTodayAppointmentRowContext must be used inside TodayAppointmentRowProvider",
		);
	}
	return ctx;
}
