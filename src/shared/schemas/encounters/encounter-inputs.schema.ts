import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";
import { employeeRoleSchema } from "#/shared/schemas/employees/employee-enums.schema";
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
	administerPetVaccineInputSchema,
	createPetAllergyInputSchema,
	createPetChronicConditionInputSchema,
	createPetMedicalAlertInputSchema,
	createPetVaccinePlanInputSchema,
	deactivatePetMedicalAlertInputSchema,
	reportVaccineAdverseReactionInputSchema,
	skipPetVaccinePlanInputSchema,
	updatePetAllergyStatusInputSchema,
	updatePetChronicConditionStatusInputSchema,
} from "#/shared/schemas/pets/pet-inputs.schema";
import {
	encounterDiagnosisTypeSchema,
	encounterMucousMembraneSchema,
	encounterNumberSchema,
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

export const ENCOUNTER_VITAL_NOTES_MAX_LENGTH = 1000;
export const ENCOUNTER_SOAP_TEXT_MAX_LENGTH = 5000;
export const ENCOUNTER_DIAGNOSIS_NAME_MAX_LENGTH = 255;
export const ENCOUNTER_DIAGNOSIS_NOTES_MAX_LENGTH = 1000;

export const recordVitalSignInputSchema = z
	.object({
		encounterId: z.int().positive(),
		temperatureC: z
			.number()
			.min(20, "อุณหภูมิร่างกายต้องไม่ต่ำกว่า 20 °C")
			.max(45, "อุณหภูมิร่างกายต้องไม่เกิน 45 °C")
			.nullable(),
		heartRateBpm: z
			.int("ชีพจรต้องเป็นจำนวนเต็ม")
			.min(1, "ชีพจรต้องมากกว่า 0 ครั้ง/นาที")
			.max(500, "ชีพจรต้องไม่เกิน 500 ครั้ง/นาที")
			.nullable(),
		respiratoryRateBpm: z
			.int("อัตราการหายใจต้องเป็นจำนวนเต็ม")
			.min(1, "อัตราการหายใจต้องมากกว่า 0 ครั้ง/นาที")
			.max(300, "อัตราการหายใจต้องไม่เกิน 300 ครั้ง/นาที")
			.nullable(),
		mucousMembrane: encounterMucousMembraneSchema.nullable(),
		crtSeconds: z
			.number()
			.positive("ระยะเวลาเลือดไหลกลับต้องมากกว่า 0 วินาที")
			.max(15, "ระยะเวลาเลือดไหลกลับต้องไม่เกิน 15 วินาที")
			.nullable(),
		dehydrationPercent: z
			.int("ระดับภาวะขาดน้ำต้องเป็นจำนวนเต็ม")
			.min(0, "ระดับภาวะขาดน้ำต้องตั้งแต่ 0% ขึ้นไป")
			.max(20, "ระดับภาวะขาดน้ำต้องไม่เกิน 20%")
			.nullable(),
		bcsScore: z
			.int("คะแนนความสมบูรณ์ของร่างกายต้องเป็นจำนวนเต็ม")
			.min(1, "คะแนน BCS อยู่ระหว่าง 1–9")
			.max(9, "คะแนน BCS อยู่ระหว่าง 1–9")
			.nullable(),
		painScore: z
			.int("คะแนนความเจ็บปวดต้องเป็นจำนวนเต็ม")
			.min(0, "คะแนนความเจ็บปวดอยู่ระหว่าง 0–10")
			.max(10, "คะแนนความเจ็บปวดอยู่ระหว่าง 0–10")
			.nullable(),
		notes: z.string().trim().max(ENCOUNTER_VITAL_NOTES_MAX_LENGTH).nullable(),
		recordedByStaffId: z.int().positive(),
	})
	.refine(
		(val) =>
			val.temperatureC !== null ||
			val.heartRateBpm !== null ||
			val.respiratoryRateBpm !== null ||
			val.mucousMembrane !== null ||
			val.crtSeconds !== null ||
			val.dehydrationPercent !== null ||
			val.bcsScore !== null ||
			val.painScore !== null ||
			(val.notes !== null && val.notes.length > 0),
		{ message: "กรุณากรอกค่าสัญญาณชีพหรือหมายเหตุอย่างน้อย 1 รายการ" },
	);
export type RecordVitalSignInput = z.infer<typeof recordVitalSignInputSchema>;

export const saveClinicalNoteInputSchema = z.object({
	encounterId: z.int().positive(),
	chiefComplaint: z
		.string()
		.trim()
		.max(ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH)
		.nullable(),
	subjective: z.string().trim().max(ENCOUNTER_SOAP_TEXT_MAX_LENGTH).nullable(),
	objective: z.string().trim().max(ENCOUNTER_SOAP_TEXT_MAX_LENGTH).nullable(),
	assessment: z.string().trim().max(ENCOUNTER_SOAP_TEXT_MAX_LENGTH).nullable(),
	plan: z.string().trim().max(ENCOUNTER_SOAP_TEXT_MAX_LENGTH).nullable(),
	dischargeInstructions: z
		.string()
		.trim()
		.max(ENCOUNTER_DISCHARGE_INSTRUCTIONS_MAX_LENGTH)
		.nullable(),
	updatedByStaffId: z.int().positive(),
});
export type SaveClinicalNoteInput = z.infer<typeof saveClinicalNoteInputSchema>;

export const addEncounterDiagnosisInputSchema = z.object({
	encounterId: z.int().positive(),
	diagnosisName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อโรคหรือการวินิจฉัย")
		.max(ENCOUNTER_DIAGNOSIS_NAME_MAX_LENGTH),
	diagnosisType: encounterDiagnosisTypeSchema,
	isPrimary: z.boolean().default(false),
	notes: z.string().trim().max(ENCOUNTER_DIAGNOSIS_NOTES_MAX_LENGTH).nullable(),
	diagnosedByStaffId: z.int().positive(),
});
export type AddEncounterDiagnosisInput = z.infer<
	typeof addEncounterDiagnosisInputSchema
>;

export const setPrimaryEncounterDiagnosisInputSchema = z.object({
	encounterId: z.int().positive(),
	diagnosisId: z.int().positive(),
});
export type SetPrimaryEncounterDiagnosisInput = z.infer<
	typeof setPrimaryEncounterDiagnosisInputSchema
>;

export const removeEncounterDiagnosisInputSchema = z.object({
	encounterId: z.int().positive(),
	diagnosisId: z.int().positive(),
});
export type RemoveEncounterDiagnosisInput = z.infer<
	typeof removeEncounterDiagnosisInputSchema
>;

export const encounterActorRoleSchema = z.enum([
	"ADMIN",
	...employeeRoleSchema.options,
]);
export type EncounterActorRoleDto = z.infer<typeof encounterActorRoleSchema>;

export const encounterPetNavigationTargetQuerySchema = z.object({
	petId: z.int().positive(),
	encounterCode: encounterNumberSchema.nullable().optional(),
});
export type EncounterPetNavigationTargetQueryInput = z.infer<
	typeof encounterPetNavigationTargetQuerySchema
>;

const encounterSafetyActorFields = {
	encounterId: z.int().positive(),
	actorStaffId: z.int().positive(),
	actorRole: encounterActorRoleSchema,
};

export const encounterCreatePetAllergyInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: createPetAllergyInputSchema,
});
export type EncounterCreatePetAllergyInput = z.infer<
	typeof encounterCreatePetAllergyInputSchema
>;

export const encounterUpdatePetAllergyStatusInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: updatePetAllergyStatusInputSchema,
});
export type EncounterUpdatePetAllergyStatusInput = z.infer<
	typeof encounterUpdatePetAllergyStatusInputSchema
>;

export const encounterCreatePetChronicConditionInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: createPetChronicConditionInputSchema,
});
export type EncounterCreatePetChronicConditionInput = z.infer<
	typeof encounterCreatePetChronicConditionInputSchema
>;

export const encounterUpdatePetChronicConditionStatusInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: updatePetChronicConditionStatusInputSchema,
});
export type EncounterUpdatePetChronicConditionStatusInput = z.infer<
	typeof encounterUpdatePetChronicConditionStatusInputSchema
>;

export const encounterCreatePetMedicalAlertInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: createPetMedicalAlertInputSchema,
});
export type EncounterCreatePetMedicalAlertInput = z.infer<
	typeof encounterCreatePetMedicalAlertInputSchema
>;

export const encounterDeactivatePetMedicalAlertInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: deactivatePetMedicalAlertInputSchema,
});
export type EncounterDeactivatePetMedicalAlertInput = z.infer<
	typeof encounterDeactivatePetMedicalAlertInputSchema
>;

export const encounterCreatePetVaccinePlanInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: createPetVaccinePlanInputSchema,
});
export type EncounterCreatePetVaccinePlanInput = z.infer<
	typeof encounterCreatePetVaccinePlanInputSchema
>;

export const encounterSkipPetVaccinePlanInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: skipPetVaccinePlanInputSchema,
});
export type EncounterSkipPetVaccinePlanInput = z.infer<
	typeof encounterSkipPetVaccinePlanInputSchema
>;

export const encounterAdministerPetVaccineInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: administerPetVaccineInputSchema,
});
export type EncounterAdministerPetVaccineInput = z.infer<
	typeof encounterAdministerPetVaccineInputSchema
>;

export const encounterReportVaccineAdverseReactionInputSchema = z.object({
	...encounterSafetyActorFields,
	payload: reportVaccineAdverseReactionInputSchema,
});
export type EncounterReportVaccineAdverseReactionInput = z.infer<
	typeof encounterReportVaccineAdverseReactionInputSchema
>;

export const ENCOUNTER_SERVICE_CHARGE_NOTES_MAX_LENGTH = 500;
export const ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH = 500;
export const ENCOUNTER_DOSAGE_INSTRUCTION_MAX_LENGTH = 500;
export const ENCOUNTER_FREQUENCY_MAX_LENGTH = 100;
export const ENCOUNTER_PRESCRIPTION_NOTES_MAX_LENGTH = 1000;
export const ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH = 500;

export const addEncounterClinicServiceInputSchema = z.object({
	...encounterSafetyActorFields,
	serviceCatalogId: z.int().positive(),
	quantity: z
		.number()
		.positive("จำนวนบริการต้องมากกว่า 0")
		.max(99, "จำนวนบริการต่อครั้งต้องไม่เกิน 99"),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_SERVICE_CHARGE_NOTES_MAX_LENGTH)
		.nullable()
		.optional(),
});
export type AddEncounterClinicServiceInput = z.infer<
	typeof addEncounterClinicServiceInputSchema
>;

export const removeEncounterClinicServiceInputSchema = z.object({
	...encounterSafetyActorFields,
	serviceChargeId: z.int().positive(),
});
export type RemoveEncounterClinicServiceInput = z.infer<
	typeof removeEncounterClinicServiceInputSchema
>;

export const recordEncounterInClinicMedicationInputSchema = z.object({
	...encounterSafetyActorFields,
	productId: z.int().positive(),
	qtyUsed: z
		.number()
		.positive("จำนวนที่ใช้ต้องมากกว่า 0")
		.max(10_000, "จำนวนที่ใช้เกินขอบเขตที่กำหนด"),
	isBillable: z.boolean(),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH)
		.nullable()
		.optional(),
});
export type RecordEncounterInClinicMedicationInput = z.infer<
	typeof recordEncounterInClinicMedicationInputSchema
>;

export const toggleEncounterInClinicMedicationBillableInputSchema = z.object({
	...encounterSafetyActorFields,
	inClinicMedicationId: z.int().positive(),
	isBillable: z.boolean(),
});
export type ToggleEncounterInClinicMedicationBillableInput = z.infer<
	typeof toggleEncounterInClinicMedicationBillableInputSchema
>;

export const removeEncounterInClinicMedicationInputSchema = z.object({
	...encounterSafetyActorFields,
	inClinicMedicationId: z.int().positive(),
});
export type RemoveEncounterInClinicMedicationInput = z.infer<
	typeof removeEncounterInClinicMedicationInputSchema
>;

export const createEncounterPrescriptionItemInputSchema = z.object({
	productId: z.int().positive("กรุณาเลือกยาจากทะเบียนคลังยา"),
	orderedQty: z
		.number()
		.positive("จำนวนสั่งจ่ายต้องมากกว่า 0")
		.max(10_000, "จำนวนสั่งจ่ายเกินขอบเขตที่กำหนด"),
	dosageInstruction: z
		.string()
		.trim()
		.min(1, "กรุณาระบุขนาดและวิธีใช้ยาสำหรับจัดทำฉลากยา")
		.max(ENCOUNTER_DOSAGE_INSTRUCTION_MAX_LENGTH),
	frequency: z
		.string()
		.trim()
		.max(ENCOUNTER_FREQUENCY_MAX_LENGTH)
		.nullable()
		.optional(),
	durationDays: z
		.number()
		.int("จำนวนวันต้องเป็นจำนวนเต็ม")
		.positive("จำนวนวันต้องมากกว่า 0")
		.max(365, "จำนวนวันต่อเนื่องต้องไม่เกิน 365 วัน")
		.nullable()
		.optional(),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH)
		.nullable()
		.optional(),
});
export type CreateEncounterPrescriptionItemInput = z.infer<
	typeof createEncounterPrescriptionItemInputSchema
>;

export const createEncounterPrescriptionInputSchema = z.object({
	...encounterSafetyActorFields,
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_PRESCRIPTION_NOTES_MAX_LENGTH)
		.nullable()
		.optional(),
	items: z
		.array(createEncounterPrescriptionItemInputSchema)
		.min(1, "กรุณาระบุรายการยาอย่างน้อย 1 รายการในใบสั่งยา")
		.max(20, "หนึ่งใบสั่งยารองรับสูงสุด 20 รายการ"),
});
export type CreateEncounterPrescriptionInput = z.infer<
	typeof createEncounterPrescriptionInputSchema
>;

export const cancelEncounterPrescriptionInputSchema = z.object({
	...encounterSafetyActorFields,
	prescriptionId: z.int().positive(),
	cancellationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลในการยกเลิกใบสั่งยา")
		.max(ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH),
});
export type CancelEncounterPrescriptionInput = z.infer<
	typeof cancelEncounterPrescriptionInputSchema
>;

export const cancelEncounterPrescriptionItemInputSchema = z.object({
	...encounterSafetyActorFields,
	prescriptionId: z.int().positive(),
	prescriptionItemId: z.int().positive(),
	cancellationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลในการยกเลิกรายการยา")
		.max(ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH),
});
export type CancelEncounterPrescriptionItemInput = z.infer<
	typeof cancelEncounterPrescriptionItemInputSchema
>;
