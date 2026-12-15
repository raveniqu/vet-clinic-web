import type {
	ColumnOverlayZone,
	PositionedCalendarEvent,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import type {
	AppointmentBookingChannelDto,
	AppointmentCancellationTypeDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type { AppointmentPatientSnapshotInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ClinicClosureDto } from "#/shared/schemas/core/core-responses.schema";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";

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
	isCollapsible?: boolean;
	isCollapsed?: boolean;
	onToggleCollapse?: () => void;
}

export interface AppointmentNewSheetPrefill {
	appointmentDate?: string;
	startMinuteOfDay?: number;
	durationMinutes?: number;
	veterinarianId?: number | null;
	appointmentType?: AppointmentTypeDto;
	bookingChannel?: AppointmentBookingChannelDto;
	ownerId?: number;
	petId?: number;
	fallbackPatient?: AppointmentSelectedPatientState;
	selectedServiceIds?: number[];
	appointmentReason?: string;
	linkedFollowUpId?: number | null;
	linkedVaccinePlanId?: number | null;
}

export type AppointmentDetailDialogKind =
	| "reschedule"
	| "reassign-vet"
	| "reminder"
	| "no-show"
	| "cancel"
	| null;

export interface AppointmentDetailOpenOptions {
	readonly initialDialog?: Exclude<AppointmentDetailDialogKind, null>;
	readonly returnToImpactedAfterAction?: boolean;
	readonly prefillReassignReason?: string;
	readonly prefillRescheduleNotes?: string;
	readonly prefillCancel?: {
		readonly cancellationType: AppointmentCancellationTypeDto;
		readonly cancellationReason: string;
	};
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

export type AppointmentNewFieldName =
	| "pet"
	| "schedule"
	| "services"
	| "reason";

export interface AppointmentNewValidationError {
	field: AppointmentNewFieldName;
	message: string;
}

export interface AppointmentSelectedPatientState {
	ownerId: number;
	petId: number;
	petStatus: PetStatusDto;
	patientSnapshot: AppointmentPatientSnapshotInput;
	allergies: readonly string[];
	chronicConditions: readonly string[];
	criticalAlerts: readonly string[];
}

export interface AppointmentNewDraft {
	ownerId: number | null;
	petId: number | null;
	selectedPatient: AppointmentSelectedPatientState | null;
	appointmentType: AppointmentTypeDto;
	appointmentDate: string;
	startMinuteOfDay: number;
	durationMinutes: number;
	veterinarianId: number | null;
	appointmentReason: string;
	bookingChannel: AppointmentBookingChannelDto;
	internalNotes: string;
	selectedServiceIds: number[];
	confirmImmediately: boolean;
}

export interface AppointmentRescheduleDraft {
	appointmentId: number;
	appointmentNumber: string;
	petName: string;
	ownerName: string;
	wasConfirmed: boolean;
	hasConsent: boolean;
	originalDate: string;
	originalStartMinute: number;
	originalEndMinute: number;
	originalVeterinarianId: number | null;
	newDate: string;
	newStartMinute: number;
	newEndMinute: number;
	newVeterinarianId: number | null;
}

export type CalendarDropColumnMeta =
	| {
			kind: "day";
			appointmentDate: string;
			veterinarianId: number | null;
			isAllVetsColumn: boolean;
	  }
	| {
			kind: "week";
			appointmentDate: string;
	  };

export interface CalendarDragSource {
	appointment: AppointmentItemDto;
	durationMinutes: number;
	pointerOffsetY: number;
}

export interface CalendarDropTargetPreview {
	columnId: string;
	appointmentDate: string;
	veterinarianId: number | null;
	startMinute: number;
	endMinute: number;
	isValid: boolean;
	reason: string | null;
}
