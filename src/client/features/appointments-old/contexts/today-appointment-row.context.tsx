import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { TodayAppointmentItem } from "#/client/features/appointments-old/models/queue.model";

const TodayAppointmentRowContext = createContext<TodayAppointmentItem | null>(
	null,
);

export function TodayAppointmentRowProvider({
	appointment,
	children,
}: {
	appointment: TodayAppointmentItem;
	children: ReactNode;
}) {
	return (
		<TodayAppointmentRowContext.Provider value={appointment}>
			{children}
		</TodayAppointmentRowContext.Provider>
	);
}

export function useTodayAppointmentRowContext(): TodayAppointmentItem {
	const appointment = useContext(TodayAppointmentRowContext);
	if (!appointment) {
		throw new Error(
			"useTodayAppointmentRowContext must be used inside <TodayAppointmentRowProvider>",
		);
	}
	return appointment;
}
