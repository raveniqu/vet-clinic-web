import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";
import {
	OWNER_CODE_MAX_LENGTH,
	ownerRegistrationCompletenessSchema,
} from "#/shared/schemas/owners/owner-enums.schema";
import {
	DEFAULT_PAGE,
	DEFAULT_PAGE_SIZE,
} from "#/shared/schemas/pagination.schema";
import {
	PET_CODE_MAX_LENGTH,
	PET_NAME_MAX_LENGTH,
	petAllergyAssessmentStatusSchema,
	petConditionAssessmentStatusSchema,
	petStatusSchema,
} from "#/shared/schemas/pets/pet-enums.schema";
import {
	encounterStatusSchema,
	encounterTypeSchema,
} from "./encounter-enums.schema";

export const ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH = 1000;
export const ENCOUNTER_CANCELLATION_REASON_MAX_LENGTH = 500;

export const encounterChiefComplaintSchema = z
	.string()
	.trim()
	.min(1, "กรุณาระบุอาการสำคัญเบื้องต้น (Chief Complaint)")
	.max(ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH, "อาการสำคัญต้องไม่เกิน 1,000 ตัวอักษร");

export const encounterCancellationReasonSchema = z
	.string()
	.trim()
	.min(1, "กรุณาระบุเหตุผลในการยกเลิกเคส")
	.max(ENCOUNTER_CANCELLATION_REASON_MAX_LENGTH, "เหตุผลต้องไม่เกิน 500 ตัวอักษร");

export const encounterPatientSnapshotSchema = z.object({
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(PET_CODE_MAX_LENGTH),
	petName: z.string().trim().min(1).max(PET_NAME_MAX_LENGTH),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petStatus: petStatusSchema,
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(OWNER_CODE_MAX_LENGTH),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().max(30).nullable(),
	ownerIsJuristic: z.boolean().default(false),
	registrationCompleteness:
		ownerRegistrationCompletenessSchema.default("COMPLETE"),
	allergyAssessmentStatus:
		petAllergyAssessmentStatusSchema.default("UNASSESSED"),
	conditionAssessmentStatus:
		petConditionAssessmentStatusSchema.default("UNASSESSED"),
});
export type EncounterPatientSnapshotInput = z.infer<
	typeof encounterPatientSnapshotSchema
>;

export const encounterListQueryInputSchema = z.object({
	page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
	limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
	search: z.string().trim().max(100).optional(),
	statuses: z.array(encounterStatusSchema).optional(),
	encounterTypes: z.array(encounterTypeSchema).optional(),
	vetIds: z.array(z.coerce.number().int().positive()).optional(),
	closedTodayOnly: z.boolean().optional(),
});
export type EncounterListQueryInput = z.infer<
	typeof encounterListQueryInputSchema
>;

export const receiveEncounterFromQueueInputSchema = z.object({
	queueEntryId: z.int().positive(),
	veterinarianId: z.int().positive(),
	encounterType: encounterTypeSchema.optional(),
	chiefComplaint: z
		.string()
		.trim()
		.max(ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH)
		.nullable()
		.optional(),
});
export type ReceiveEncounterFromQueueInput = z.infer<
	typeof receiveEncounterFromQueueInputSchema
>;

export const createDirectEmergencyEncounterInputSchema = z.object({
	petId: z.int().positive(),
	ownerId: z.int().positive(),
	veterinarianId: z.int().positive(),
	chiefComplaint: encounterChiefComplaintSchema,
	patientSnapshot: encounterPatientSnapshotSchema,
});
export type CreateDirectEmergencyEncounterInput = z.infer<
	typeof createDirectEmergencyEncounterInputSchema
>;

export const cancelEncounterInputSchema = z.object({
	encounterId: z.int().positive(),
	cancellationReason: encounterCancellationReasonSchema,
});
export type CancelEncounterInput = z.infer<typeof cancelEncounterInputSchema>;

export const getEncounterDocumentsInputSchema = z.object({
	encounterId: z.int().positive(),
});
export type GetEncounterDocumentsInput = z.infer<
	typeof getEncounterDocumentsInputSchema
>;

export const ENCOUNTER_DISCHARGE_INSTRUCTIONS_MAX_LENGTH = 2000;
export const ENCOUNTER_DECEASED_REASON_MAX_LENGTH = 500;

export const encounterIdParamSchema = z.object({
	encounterId: z.coerce.number().int().positive(),
});
export type EncounterIdParamInput = z.infer<typeof encounterIdParamSchema>;

export const encounterTransitionTargetStatusSchema =
	encounterStatusSchema.extract([
		"IN_PROGRESS",
		"WAITING_RESULTS",
		"READY_FOR_DISCHARGE",
	]);
export type EncounterTransitionTargetStatusDto = z.infer<
	typeof encounterTransitionTargetStatusSchema
>;

export const transitionEncounterStatusInputSchema = z.object({
	encounterId: z.int().positive(),
	targetStatus: encounterTransitionTargetStatusSchema,
});
export type TransitionEncounterStatusInput = z.infer<
	typeof transitionEncounterStatusInputSchema
>;

export const pivotEncounterTypeInputSchema = z.object({
	encounterId: z.int().positive(),
	encounterType: encounterTypeSchema,
});
export type PivotEncounterTypeInput = z.infer<
	typeof pivotEncounterTypeInputSchema
>;

export const confirmEncounterSafetyInputSchema = z
	.object({
		encounterId: z.int().positive(),
		confirmNoKnownAllergies: z.boolean(),
		confirmNoKnownConditions: z.boolean(),
		reviewedByStaffId: z.int().positive(),
	})
	.refine(
		(val) => val.confirmNoKnownAllergies || val.confirmNoKnownConditions,
		{ message: "กรุณายืนยันอย่างน้อย 1 รายการ" },
	);
export type ConfirmEncounterSafetyInput = z.infer<
	typeof confirmEncounterSafetyInputSchema
>;

export const closeEncounterInputSchema = z.object({
	encounterId: z.int().positive(),
	dischargeInstructions: z
		.string()
		.trim()
		.max(ENCOUNTER_DISCHARGE_INSTRUCTIONS_MAX_LENGTH)
		.nullable()
		.optional(),
	redirectToPos: z.boolean().optional(),
});
export type CloseEncounterInput = z.infer<typeof closeEncounterInputSchema>;

export const markPetDeceasedFromEncounterInputSchema = z.object({
	encounterId: z.int().positive(),
	reason: z
		.string()
		.trim()
		.max(ENCOUNTER_DECEASED_REASON_MAX_LENGTH)
		.optional(),
});
export type MarkPetDeceasedFromEncounterInput = z.infer<
	typeof markPetDeceasedFromEncounterInputSchema
>;
