import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { ScheduleExceptionIntent } from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { VeterinarianScheduleExceptionDto } from "#/shared/schemas/employees/employee-responses.schema";

export interface ScheduleExceptionListItemView {
	readonly raw: VeterinarianScheduleExceptionDto;
	readonly intent: ScheduleExceptionIntent;
	readonly typeLabel: string;
	readonly badgeTone: "warning" | "info" | "ghost";
	readonly vetShortName: string;
	readonly vetFullName: string;
	readonly dateLabel: string;
	readonly timeRangeLabel: string;
	readonly durationLabel: string;
	readonly isToday: boolean;
	readonly isSelectedDate: boolean;
	readonly isHighlighted: boolean;
	readonly impactedAppointments: readonly AppointmentItemDto[];
}

const AppointmentScheduleExceptionItemContext =
	createContext<ScheduleExceptionListItemView | null>(null);

export function AppointmentScheduleExceptionItemProvider({
	item,
	children,
}: {
	item: ScheduleExceptionListItemView;
	children: ReactNode;
}) {
	return (
		<AppointmentScheduleExceptionItemContext.Provider value={item}>
			{children}
		</AppointmentScheduleExceptionItemContext.Provider>
	);
}

export function useAppointmentScheduleExceptionItemContext() {
	const context = useContext(AppointmentScheduleExceptionItemContext);
	if (!context) {
		throw new Error(
			"useAppointmentScheduleExceptionItemContext must be used inside AppointmentScheduleExceptionItemProvider",
		);
	}
	return context;
}
