import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
} from "#/shared/schemas/appointments-old.schema";

export interface CalendarVetColumnContextValue {
	veterinarianId: number | null;
	vet: AppointmentVetSummaryDto | null;
	columnLabel: string;
	columnSubtitle: string;
	appointments: readonly AppointmentItemDto[];
	isAllVetsColumn?: boolean;
}

const CalendarVetColumnContext =
	createContext<CalendarVetColumnContextValue | null>(null);

export function CalendarVetColumnProvider({
	value,
	children,
}: {
	value: CalendarVetColumnContextValue;
	children: ReactNode;
}) {
	return (
		<CalendarVetColumnContext.Provider value={value}>
			{children}
		</CalendarVetColumnContext.Provider>
	);
}

export function useCalendarVetColumnContext(): CalendarVetColumnContextValue {
	const context = useContext(CalendarVetColumnContext);
	if (!context) {
		throw new Error(
			"useCalendarVetColumnContext must be used inside <CalendarVetColumnProvider>",
		);
	}
	return context;
}
