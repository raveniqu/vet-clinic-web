import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentItemDto } from "#/shared/schemas/appointments.schema";

const AppointmentListRowContext = createContext<AppointmentItemDto | null>(
	null,
);

export function AppointmentListRowProvider({
	appointment,
	children,
}: {
	appointment: AppointmentItemDto;
	children: ReactNode;
}) {
	return (
		<AppointmentListRowContext.Provider value={appointment}>
			{children}
		</AppointmentListRowContext.Provider>
	);
}

export function useAppointmentListRowContext(): AppointmentItemDto {
	const context = useContext(AppointmentListRowContext);
	if (!context) {
		throw new Error(
			"useAppointmentListRowContext must be used inside <AppointmentListRowProvider>",
		);
	}
	return context;
}
