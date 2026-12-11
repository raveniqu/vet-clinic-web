import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { AppointmentItemDto } from "#/shared/schemas/appointments-old.schema";

export interface CalendarEventContextValue {
	appointment: AppointmentItemDto;
	layoutMode: "day" | "week" | "month" | "agenda";
	columnId?: string;
	startMinute?: number;
	endMinute?: number;
	columnIndex?: number;
	columnCount?: number;
	showVetName?: boolean;
}

const CalendarEventContext = createContext<CalendarEventContextValue | null>(
	null,
);

export function CalendarEventProvider({
	value,
	children,
}: {
	value: CalendarEventContextValue;
	children: ReactNode;
}) {
	return (
		<CalendarEventContext.Provider value={value}>
			{children}
		</CalendarEventContext.Provider>
	);
}

export function useCalendarEventContext(): CalendarEventContextValue {
	const context = useContext(CalendarEventContext);
	if (!context) {
		throw new Error(
			"useCalendarEventContext must be used inside <CalendarEventProvider>",
		);
	}
	return context;
}
