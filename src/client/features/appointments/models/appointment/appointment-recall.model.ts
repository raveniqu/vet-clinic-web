import { z } from "zod";
import type {
	AppointmentFollowUpStatusDto,
	AppointmentFollowUpTypeDto,
	VaccinePlanStatusDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	PetPreventiveCategoryDto,
	PetStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";

export type AppointmentRecallTab = "FOLLOW_UPS" | "VACCINE_PLANS";

export type AppointmentRecallUrgencyBucket =
	| "OVERDUE"
	| "DUE_SOON"
	| "UPCOMING";

export type AppointmentRecallFollowUpTypeFilter =
	| "ALL"
	| "PHONE_CHECK"
	| "IN_CLINIC";

export type AppointmentRecallVaccineCategoryFilter =
	| "ALL"
	| PetPreventiveCategoryDto;

export type AppointmentRecallStatusTone =
	| "warning"
	| "info"
	| "success"
	| "negative"
	| "ghost";

export interface AppointmentRecallStatusMeta {
	readonly label: string;
	readonly tone: AppointmentRecallStatusTone;
}

export type AppointmentRecallSourcePayload =
	| {
			readonly kind: "FOLLOW_UP";
			readonly raw: RecallFollowUpItemDto;
	  }
	| {
			readonly kind: "VACCINE_PLAN";
			readonly raw: RecallVaccinePlanItemDto;
	  };

export interface AppointmentRecallItemView {
	readonly key: string;
	readonly kind: "FOLLOW_UP" | "VACCINE_PLAN";
	readonly source: AppointmentRecallSourcePayload;
	readonly petId: number;
	readonly petName: string;
	readonly petCode: string;
	readonly speciesName: string;
	readonly speciesGroup: CoreSpeciesGroupDto;
	readonly breedName: string;
	readonly petStatus: PetStatusDto;
	readonly ownerId: number;
	readonly ownerName: string;
	readonly rawPhone: string;
	readonly formattedPhone: string;
	readonly hasValidPhone: boolean;
	readonly hasPdpaConsent: boolean;
	readonly dueDateIso: string;
	readonly dueDateLabel: string;
	readonly validWindowLabel: string | null;
	readonly urgencyBucket: AppointmentRecallUrgencyBucket;
	readonly urgencyLabel: string;
	readonly categoryLabel: string;
	readonly title: string;
	readonly subtitle: string | null;
	readonly vetShortName: string | null;
	readonly encounterNumber: string | null;
	readonly statusMeta: AppointmentRecallStatusMeta;
	readonly contactLogNotes: string | null;
	readonly skipOrCancelReason: string | null;
	readonly linkedAppointmentId: number | null;
	readonly linkedAppointmentNumber: string | null;
	readonly isPhoneCheckPrimary: boolean;
	readonly isDeceasedOrUnavailable: boolean;
	readonly petUnavailableLabel: string | null;
	readonly canRecordContact: boolean;
	readonly canCompletePhoneCheck: boolean;
	readonly canBookAppointment: boolean;
	readonly canCloseOrSkip: boolean;
	readonly closeActionLabel: string | null;
	readonly followUpType: AppointmentFollowUpTypeDto | null;
	readonly followUpStatus: AppointmentFollowUpStatusDto | null;
	readonly preventiveCategory: PetPreventiveCategoryDto | null;
	readonly vaccinePlanStatus: VaccinePlanStatusDto | null;
}

export interface AppointmentRecallUrgencyGroup {
	readonly bucket: AppointmentRecallUrgencyBucket;
	readonly heading: string;
	readonly tone: "negative" | "warning" | "info";
	readonly items: readonly AppointmentRecallItemView[];
}

export interface AppointmentRecallCounts {
	readonly pendingFollowUps: number;
	readonly overdueFollowUps: number;
	readonly dueSoonFollowUps: number;
	readonly pendingVaccinePlans: number;
	readonly overdueVaccinePlans: number;
	readonly dueSoonVaccinePlans: number;
	readonly totalActionable: number;
	readonly totalOverdue: number;
	readonly pdpaPhoneOnlyInActiveTab: number;
}

export type AppointmentRecallContactTarget =
	| {
			readonly kind: "FOLLOW_UP";
			readonly followUpId: number;
			readonly followUpType: AppointmentFollowUpTypeDto;
			readonly petName: string;
			readonly ownerName: string;
			readonly formattedPhone: string;
			readonly hasPdpaConsent: boolean;
			readonly itemSummary: string;
			readonly currentNote: string | null;
			readonly defaultMarkCompleted: boolean;
	  }
	| {
			readonly kind: "VACCINE_PLAN";
			readonly vaccinationPlanId: number;
			readonly category: PetPreventiveCategoryDto;
			readonly petName: string;
			readonly ownerName: string;
			readonly formattedPhone: string;
			readonly hasPdpaConsent: boolean;
			readonly itemSummary: string;
			readonly currentNote: string | null;
	  };

export type AppointmentRecallCloseTarget =
	| {
			readonly kind: "CANCEL_FOLLOW_UP";
			readonly followUpId: number;
			readonly petName: string;
			readonly ownerName: string;
			readonly itemSummary: string;
	  }
	| {
			readonly kind: "SKIP_VACCINE_PLAN";
			readonly vaccinationPlanId: number;
			readonly petName: string;
			readonly ownerName: string;
			readonly itemSummary: string;
	  };

export const appointmentRecallContactFormSchema = z.object({
	note: z
		.string()
		.trim()
		.min(1, "กรุณาระบุบันทึกผลการติดต่อลูกค้า")
		.max(500, "บันทึกต้องไม่เกิน 500 ตัวอักษร"),
	markAsCompleted: z.boolean(),
});

export type AppointmentRecallContactFormValues = z.infer<
	typeof appointmentRecallContactFormSchema
>;

export const INITIAL_APPOINTMENT_RECALL_CONTACT_VALUES: AppointmentRecallContactFormValues =
	{
		note: "",
		markAsCompleted: false,
	};

export const appointmentRecallCloseFormSchema = z.object({
	reason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลในการดำเนินการ")
		.max(500, "เหตุผลต้องไม่เกิน 500 ตัวอักษร"),
});

export type AppointmentRecallCloseFormValues = z.infer<
	typeof appointmentRecallCloseFormSchema
>;

export const INITIAL_APPOINTMENT_RECALL_CLOSE_VALUES: AppointmentRecallCloseFormValues =
	{
		reason: "",
	};
