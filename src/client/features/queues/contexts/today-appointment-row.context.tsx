import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { QueueTodayAppointmentDto } from "#/shared/schemas/queues/queue-responses.schema";

interface TodayAppointmentRowContextValue {
	appointment: QueueTodayAppointmentDto;
}

const TodayAppointmentRowContext =
	createContext<TodayAppointmentRowContextValue | null>(null);

export function TodayAppointmentRowProvider({
	appointment,
	children,
}: {
	appointment: QueueTodayAppointmentDto;
	children: ReactNode;
}) {
	const value = useMemo<TodayAppointmentRowContextValue>(
		() => ({ appointment }),
		[appointment],
	);

	return (
		<TodayAppointmentRowContext.Provider value={value}>
			{children}
		</TodayAppointmentRowContext.Provider>
	);
}

export function useTodayAppointmentRowContext() {
	const ctx = useContext(TodayAppointmentRowContext);
	if (!ctx) {
		throw new Error(
			"useTodayAppointmentRowContext must be used inside TodayAppointmentRowProvider",
		);
	}
	return ctx;
}
