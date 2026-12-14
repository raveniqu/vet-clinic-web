import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";

export interface AppointmentServiceSnapshot {
	serviceCatalogId: number;
	serviceCodeSnapshot: string;
	serviceNameSnapshot: string;
	durationMinutes: number;
}

export type CalendarVetKey = number | "UNASSIGNED";
export type MobileVetFilterKey = "ALL" | CalendarVetKey;

export interface AppointmentDayColumnModel {
	veterinarianId: number | null;
	vet: AppointmentVetSummaryDto | null;
	columnLabel: string;
	columnSubtitle: string;
	appointments: readonly AppointmentItemDto[];
	isAllVetsColumn: boolean;
}

export interface AppointmentNewSheetPrefill {
	appointmentDate?: string;
	startMinuteOfDay?: number;
	veterinarianId?: number | null;
	appointmentType?: AppointmentItemDto["appointmentType"];
}
