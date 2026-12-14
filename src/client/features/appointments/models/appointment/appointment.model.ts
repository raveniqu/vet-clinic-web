import type {
	ColumnOverlayZone,
	PositionedCalendarEvent,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ClinicClosureDto } from "#/shared/schemas/core/core-responses.schema";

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

export interface AppointmentWeekColumnModel {
	columnId: string;
	isoDate: string;
	weekdayShort: string;
	shortDateLabel: string;
	dayNumber: number;
	isToday: boolean;
	isSelected: boolean;
	isWeeklyHoliday: boolean;
	closure: ClinicClosureDto | null;
	overlayZones: readonly ColumnOverlayZone[];
	positionedEvents: readonly PositionedCalendarEvent[];
	currentTimeLine: { topPx: number; label: string } | null;
}
