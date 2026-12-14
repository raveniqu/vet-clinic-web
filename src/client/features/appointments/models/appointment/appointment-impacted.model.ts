import type { BookingStatusBadgeMeta } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import type { ImpactedAppointmentItem } from "#/client/features/appointments/helpers/appointment/appointment-impact.helper";

export type ImpactedCauseFilter = "ALL" | "VET_DISRUPTION" | "CLINIC_CLOSURE";

export interface AppointmentImpactedFilterCriteria {
	readonly causeFilter: ImpactedCauseFilter;
	readonly pdpaPhoneOnly: boolean;
	readonly vetFilter: "ALL" | number;
}

export interface AppointmentImpactedItemView {
	readonly raw: ImpactedAppointmentItem;
	readonly appointmentId: number;
	readonly appointmentNumber: string;
	readonly appointmentDate: string;
	readonly dateLabel: string;
	readonly timeRangeLabel: string;
	readonly isToday: boolean;
	readonly speciesGroup: ImpactedAppointmentItem["appointment"]["speciesGroup"];
	readonly petName: string;
	readonly petCode: string;
	readonly speciesBreedLabel: string;
	readonly ownerName: string;
	readonly rawPhone: string;
	readonly formattedPhone: string;
	readonly hasPdpaConsent: boolean;
	readonly currentVetName: string;
	readonly appointmentTypeLabel: string;
	readonly appointmentReason: string;
	readonly bookingStatusMeta: BookingStatusBadgeMeta;
	readonly causeLabel: string;
	readonly replacementVetSummary: string;
	readonly canReassignVet: boolean;
	readonly replacementCount: number;
}

export interface ImpactedAppointmentDateGroup {
	readonly isoDate: string;
	readonly groupLabel: string;
	readonly isToday: boolean;
	readonly items: readonly AppointmentImpactedItemView[];
}
