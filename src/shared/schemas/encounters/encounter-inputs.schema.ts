import { z } from "zod";
import { appointmentFollowUpTypeSchema } from "#/shared/schemas/appointments/appointment-enums.schema";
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
	anesthesiaMonitoringPhaseSchema,
	consentRelationshipToPetSchema,
	consentSignatureMimeTypeSchema,
	diagnosticAbnormalFlagSchema,
	diagnosticAttachmentMimeTypeSchema,
	encounterAmendmentTargetSectionSchema,
	encounterDiagnosisTypeSchema,
	encounterDocumentTypeSchema,
	encounterMucousMembraneSchema,
	encounterNumberSchema,
	encounterStatusSchema,
	encounterTypeSchema,
	surgeryAnesthesiaTypeSchema,
	surgeryProcedureCategorySchema,
	surgeryStatusSchema,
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

export const ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH = 500;
export const ENCOUNTER_DIAGNOSTIC_EXTERNAL_LAB_MAX_LENGTH = 200;
export const ENCOUNTER_DIAGNOSTIC_PARAMETER_NAME_MAX_LENGTH = 150;
export const ENCOUNTER_DIAGNOSTIC_RESULT_VALUE_MAX_LENGTH = 200;
export const ENCOUNTER_DIAGNOSTIC_UNIT_MAX_LENGTH = 50;
export const ENCOUNTER_DIAGNOSTIC_REF_RANGE_MAX_LENGTH = 100;
export const ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH = 2000;
export const ENCOUNTER_DIAGNOSTIC_CANCEL_REASON_MAX_LENGTH = 500;
export const ENCOUNTER_DIAGNOSTIC_ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;

export const createDiagnosticOrderItemInputSchema = z.object({
	diagnosticCatalogId: z.int().positive("กรุณาเลือกรายการตรวจวินิจฉัย"),
	clinicalIndication: z
		.string()
		.trim()
		.max(
			ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH,
			"ข้อบ่งชี้ทางคลินิกต้องไม่เกิน 500 ตัวอักษร",
		)
		.nullable()
		.optional(),
	externalLabName: z
		.string()
		.trim()
		.max(
			ENCOUNTER_DIAGNOSTIC_EXTERNAL_LAB_MAX_LENGTH,
			"ชื่อห้องปฏิบัติการภายนอกต้องไม่เกิน 200 ตัวอักษร",
		)
		.nullable()
		.optional(),
});
export type CreateDiagnosticOrderItemInput = z.infer<
	typeof createDiagnosticOrderItemInputSchema
>;

export const createDiagnosticOrdersInputSchema = z.object({
	...encounterSafetyActorFields,
	items: z
		.array(createDiagnosticOrderItemInputSchema)
		.min(1, "กรุณาเลือกรายการตรวจวินิจฉัยอย่างน้อย 1 รายการ")
		.max(20, "สั่งตรวจวินิจฉัยได้สูงสุด 20 รายการต่อครั้ง"),
});
export type CreateDiagnosticOrdersInput = z.infer<
	typeof createDiagnosticOrdersInputSchema
>;

export const advanceDiagnosticOrderStatusInputSchema = z.object({
	...encounterSafetyActorFields,
	diagnosticOrderId: z.int().positive(),
	targetStatus: z.enum(["SPECIMEN_COLLECTED", "IN_PROGRESS"]),
});
export type AdvanceDiagnosticOrderStatusInput = z.infer<
	typeof advanceDiagnosticOrderStatusInputSchema
>;

export const saveDiagnosticResultRowInputSchema = z.object({
	parameterName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อพารามิเตอร์")
		.max(ENCOUNTER_DIAGNOSTIC_PARAMETER_NAME_MAX_LENGTH),
	resultValue: z
		.string()
		.trim()
		.min(1, "กรุณาระบุค่าผลตรวจ")
		.max(ENCOUNTER_DIAGNOSTIC_RESULT_VALUE_MAX_LENGTH),
	numericValue: z.number().finite().nullable().optional(),
	unit: z
		.string()
		.trim()
		.max(ENCOUNTER_DIAGNOSTIC_UNIT_MAX_LENGTH)
		.nullable()
		.optional(),
	referenceRange: z
		.string()
		.trim()
		.max(ENCOUNTER_DIAGNOSTIC_REF_RANGE_MAX_LENGTH)
		.nullable()
		.optional(),
	abnormalFlag: diagnosticAbnormalFlagSchema,
	interpretationNotes: z
		.string()
		.trim()
		.max(ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH)
		.nullable()
		.optional(),
	isCustomParameter: z.boolean().default(false),
});
export type SaveDiagnosticResultRowInput = z.infer<
	typeof saveDiagnosticResultRowInputSchema
>;

export const saveDiagnosticAttachmentInputSchema = z.object({
	attachmentId: z.int().positive().nullable().optional(),
	fileName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อไฟล์")
		.max(255, "ชื่อไฟล์ต้องไม่เกิน 255 ตัวอักษร"),
	mimeType: diagnosticAttachmentMimeTypeSchema,
	fileSizeBytes: z
		.int()
		.positive("ขนาดไฟล์ต้องมากกว่า 0 ไบต์")
		.max(
			ENCOUNTER_DIAGNOSTIC_ATTACHMENT_MAX_BYTES,
			"ขนาดไฟล์แนบแต่ละไฟล์ต้องไม่เกิน 10 เมกะไบต์",
		),
	fileUrl: z.string().trim().min(1, "ไม่พบที่อยู่สำหรับเปิดดูไฟล์แนบ"),
});
export type SaveDiagnosticAttachmentInput = z.infer<
	typeof saveDiagnosticAttachmentInputSchema
>;

export const saveDiagnosticOrderResultsInputSchema = z
	.object({
		...encounterSafetyActorFields,
		diagnosticOrderId: z.int().positive(),
		results: z
			.array(saveDiagnosticResultRowInputSchema)
			.max(50, "บันทึกพารามิเตอร์ได้สูงสุด 50 รายการต่อคำสั่งตรวจ"),
		attachments: z
			.array(saveDiagnosticAttachmentInputSchema)
			.max(20, "แนบไฟล์ได้สูงสุด 20 ไฟล์ต่อคำสั่งตรวจ"),
		summaryNotes: z
			.string()
			.trim()
			.max(
				ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH,
				"สรุปผลการตรวจและคำอ่านต้องไม่เกิน 2,000 ตัวอักษร",
			)
			.nullable()
			.optional(),
		finalizeReview: z.boolean().default(false),
	})
	.superRefine((data, ctx) => {
		const hasResults = data.results.length > 0;
		const hasAttachments = data.attachments.length > 0;
		const hasSummary = Boolean(data.summaryNotes?.trim());
		if (!hasResults && !hasAttachments && !hasSummary) {
			ctx.addIssue({
				code: "custom",
				message:
					"กรุณากรอกค่าผลตรวจอย่างน้อย 1 พารามิเตอร์ แนบไฟล์ หรือระบุคำอ่านสรุปผลตรวจ",
				path: ["summaryNotes"],
			});
		}
	});
export type SaveDiagnosticOrderResultsInput = z.infer<
	typeof saveDiagnosticOrderResultsInputSchema
>;

export const reviewDiagnosticOrderInputSchema = z.object({
	...encounterSafetyActorFields,
	diagnosticOrderId: z.int().positive(),
	reviewSummaryNotes: z
		.string()
		.trim()
		.max(
			ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH,
			"คำอ่านและสรุปผลตรวจต้องไม่เกิน 2,000 ตัวอักษร",
		)
		.nullable()
		.optional(),
});
export type ReviewDiagnosticOrderInput = z.infer<
	typeof reviewDiagnosticOrderInputSchema
>;

export const cancelDiagnosticOrderInputSchema = z.object({
	...encounterSafetyActorFields,
	diagnosticOrderId: z.int().positive(),
	cancellationReason: z
		.string()
		.trim()
		.min(3, "กรุณาระบุเหตุผลในการยกเลิกอย่างน้อย 3 ตัวอักษร")
		.max(ENCOUNTER_DIAGNOSTIC_CANCEL_REASON_MAX_LENGTH),
});
export type CancelDiagnosticOrderInput = z.infer<
	typeof cancelDiagnosticOrderInputSchema
>;

export const ENCOUNTER_CONSENT_PROCEDURE_MAX_LENGTH = 500;
export const ENCOUNTER_CONSENT_RISKS_MAX_LENGTH = 2000;
export const ENCOUNTER_CONSENT_SIGNER_MAX_LENGTH = 200;
export const ENCOUNTER_SURGERY_NAME_MAX_LENGTH = 255;
export const ENCOUNTER_SURGERY_TEXT_MAX_LENGTH = 3000;
export const ENCOUNTER_ANESTHESIA_NOTES_MAX_LENGTH = 1000;
export const ENCOUNTER_SURGERY_CANCEL_REASON_MAX_LENGTH = 500;
export const ENCOUNTER_REFERRAL_HOSPITAL_MAX_LENGTH = 200;

export const createTreatmentConsentInputSchema = z.object({
	...encounterSafetyActorFields,
	costEstimateId: z.int().positive().nullable().default(null),
	procedureSummary: z
		.string()
		.trim()
		.min(3, "กรุณาระบุสรุปหัตถการหรือแผนการรักษา")
		.max(ENCOUNTER_CONSENT_PROCEDURE_MAX_LENGTH),
	risksExplained: z
		.string()
		.trim()
		.min(3, "กรุณาระบุรายละเอียดความเสี่ยงและทางเลือกที่อธิบายให้เจ้าของทราบ")
		.max(ENCOUNTER_CONSENT_RISKS_MAX_LENGTH),
	isGranted: z.boolean(),
	signedByName: z
		.string()
		.trim()
		.min(2, "กรุณาระบุชื่อผู้ลงนามในใบยินยอม")
		.max(ENCOUNTER_CONSENT_SIGNER_MAX_LENGTH),
	relationshipToPet: consentRelationshipToPetSchema.default("OWNER"),
	signatureFileName: z.string().trim().max(255).nullable().default(null),
	signatureMimeType: consentSignatureMimeTypeSchema.nullable().default(null),
	signatureFileUrl: z.string().trim().nullable().default(null),
});
export type CreateTreatmentConsentInput = z.infer<
	typeof createTreatmentConsentInputSchema
>;

export const updateTreatmentConsentInputSchema = z.object({
	...encounterSafetyActorFields,
	treatmentConsentId: z.int().positive(),
	costEstimateId: z.int().positive().nullable().optional(),
	procedureSummary: z
		.string()
		.trim()
		.min(3, "กรุณาระบุสรุปหัตถการหรือแผนการรักษา")
		.max(ENCOUNTER_CONSENT_PROCEDURE_MAX_LENGTH)
		.optional(),
	risksExplained: z
		.string()
		.trim()
		.min(3, "กรุณาระบุรายละเอียดความเสี่ยงและทางเลือกที่อธิบายให้เจ้าของทราบ")
		.max(ENCOUNTER_CONSENT_RISKS_MAX_LENGTH)
		.optional(),
	isGranted: z.boolean().optional(),
	signedByName: z
		.string()
		.trim()
		.min(2, "กรุณาระบุชื่อผู้ลงนามในใบยินยอม")
		.max(ENCOUNTER_CONSENT_SIGNER_MAX_LENGTH)
		.optional(),
	relationshipToPet: consentRelationshipToPetSchema.optional(),
	signatureFileName: z.string().trim().max(255).nullable().optional(),
	signatureMimeType: consentSignatureMimeTypeSchema.nullable().optional(),
	signatureFileUrl: z.string().trim().nullable().optional(),
});
export type UpdateTreatmentConsentInput = z.infer<
	typeof updateTreatmentConsentInputSchema
>;

export const startSurgeryRecordInputSchema = z.object({
	...encounterSafetyActorFields,
	serviceCatalogId: z
		.int({ error: "กรุณาเลือกรายการบริการผ่าตัดหรือหัตถการ" })
		.positive(),
	treatmentConsentId: z.int().positive().nullable().default(null),
	procedureCategory: surgeryProcedureCategorySchema,
	procedureName: z
		.string()
		.trim()
		.min(2, "กรุณาระบุชื่อการผ่าตัดหรือหัตถการ")
		.max(ENCOUNTER_SURGERY_NAME_MAX_LENGTH),
	leadVeterinarianId: z.int().positive(),
	assistantStaffId: z.int().positive().nullable().default(null),
	anesthesiaType: surgeryAnesthesiaTypeSchema,
	anestheticAgentsUsed: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.default(null),
	operativeFindings: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.default(null),
	complications: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.default(null),
	recoverySummary: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.default(null),
	homeCareInstructions: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.default(null),
});
export type StartSurgeryRecordInput = z.infer<
	typeof startSurgeryRecordInputSchema
>;

export const updateSurgeryRecordNotesInputSchema = z.object({
	...encounterSafetyActorFields,
	surgeryRecordId: z.int().positive(),
	assistantStaffId: z.int().positive().nullable().optional(),
	anestheticAgentsUsed: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.optional(),
	operativeFindings: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.optional(),
	complications: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.optional(),
	recoverySummary: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.optional(),
	homeCareInstructions: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
		.nullable()
		.optional(),
});
export type UpdateSurgeryRecordNotesInput = z.infer<
	typeof updateSurgeryRecordNotesInputSchema
>;

export const transitionSurgeryStatusInputSchema = z
	.object({
		...encounterSafetyActorFields,
		surgeryRecordId: z.int().positive(),
		targetStatus: surgeryStatusSchema.exclude(["IN_PROGRESS"]),
		recoverySummary: z
			.string()
			.trim()
			.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
			.nullable()
			.optional(),
		homeCareInstructions: z
			.string()
			.trim()
			.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
			.nullable()
			.optional(),
		shouldUpdatePetNeutered: z.boolean().default(false),
		shouldCreateSutureRemovalFollowUp: z.boolean().default(false),
		sutureRemovalDate: z.iso.date().nullable().optional(),
		referralHospitalName: z
			.string()
			.trim()
			.max(ENCOUNTER_REFERRAL_HOSPITAL_MAX_LENGTH)
			.nullable()
			.optional(),
		referralReason: z
			.string()
			.trim()
			.max(ENCOUNTER_SURGERY_CANCEL_REASON_MAX_LENGTH)
			.nullable()
			.optional(),
		referralClinicalSummary: z
			.string()
			.trim()
			.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH)
			.nullable()
			.optional(),
		cancellationReason: z
			.string()
			.trim()
			.max(ENCOUNTER_SURGERY_CANCEL_REASON_MAX_LENGTH)
			.nullable()
			.optional(),
	})
	.superRefine((data, ctx) => {
		if (
			data.targetStatus === "REFERRED" &&
			(!data.referralHospitalName ||
				data.referralHospitalName.trim().length < 2)
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุชื่อโรงพยาบาลสัตว์ปลายทางที่ส่งต่อ",
				path: ["referralHospitalName"],
			});
		}
		if (
			data.targetStatus === "REFERRED" &&
			(!data.referralReason || data.referralReason.trim().length < 3)
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุเหตุผลในการส่งต่อโรงพยาบาลสัตว์",
				path: ["referralReason"],
			});
		}
		if (
			data.targetStatus === "CANCELLED" &&
			(!data.cancellationReason || data.cancellationReason.trim().length < 3)
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุเหตุผลในการยกเลิกอย่างน้อย 3 ตัวอักษร",
				path: ["cancellationReason"],
			});
		}
	});
export type TransitionSurgeryStatusInput = z.infer<
	typeof transitionSurgeryStatusInputSchema
>;

export const recordAnesthesiaMonitoringLogInputSchema = z
	.object({
		...encounterSafetyActorFields,
		surgeryRecordId: z.int().positive(),
		phase: anesthesiaMonitoringPhaseSchema,
		recordedAt: z.string().trim().min(1).optional(),
		heartRateBpm: z
			.int()
			.min(10, "ชีพจรต้องอยู่ระหว่าง 10–400 ครั้ง/นาที")
			.max(400, "ชีพจรต้องอยู่ระหว่าง 10–400 ครั้ง/นาที")
			.nullable()
			.default(null),
		respiratoryRateBpm: z
			.int()
			.min(2, "อัตราหายใจต้องอยู่ระหว่าง 2–200 ครั้ง/นาที")
			.max(200, "อัตราหายใจต้องอยู่ระหว่าง 2–200 ครั้ง/นาที")
			.nullable()
			.default(null),
		spo2Percent: z
			.int()
			.min(0, "ค่าออกซิเจนต้องอยู่ระหว่าง 0–100%")
			.max(100, "ค่าออกซิเจนต้องอยู่ระหว่าง 0–100%")
			.nullable()
			.default(null),
		temperatureC: z
			.number()
			.min(25, "อุณหภูมิต้องอยู่ระหว่าง 25.0–45.0 °C")
			.max(45, "อุณหภูมิต้องอยู่ระหว่าง 25.0–45.0 °C")
			.nullable()
			.default(null),
		notes: z
			.string()
			.trim()
			.max(ENCOUNTER_ANESTHESIA_NOTES_MAX_LENGTH)
			.nullable()
			.default(null),
	})
	.superRefine((data, ctx) => {
		const hasMetric =
			data.heartRateBpm !== null ||
			data.respiratoryRateBpm !== null ||
			data.spo2Percent !== null ||
			data.temperatureC !== null ||
			Boolean(data.notes?.trim());
		if (!hasMetric) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกค่าสัญญาณชีพอย่างน้อย 1 รายการหรือระบุหมายเหตุ",
				path: ["heartRateBpm"],
			});
		}
	});
export type RecordAnesthesiaMonitoringLogInput = z.infer<
	typeof recordAnesthesiaMonitoringLogInputSchema
>;

export const removeAnesthesiaMonitoringLogInputSchema = z.object({
	...encounterSafetyActorFields,
	surgeryRecordId: z.int().positive(),
	monitoringLogId: z.int().positive(),
});
export type RemoveAnesthesiaMonitoringLogInput = z.infer<
	typeof removeAnesthesiaMonitoringLogInputSchema
>;

export const ENCOUNTER_FOLLOW_UP_REASON_MAX_LENGTH = 500;
export const ENCOUNTER_FOLLOW_UP_NOTES_MAX_LENGTH = 500;
export const ENCOUNTER_MEDICAL_DOCUMENT_TITLE_MAX_LENGTH = 200;
export const ENCOUNTER_MEDICAL_DOCUMENT_SUMMARY_MAX_LENGTH = 5000;
export const ENCOUNTER_AMENDMENT_REASON_MAX_LENGTH = 500;
export const ENCOUNTER_AMENDMENT_CONTENT_MAX_LENGTH = 5000;

export const createEncounterFollowUpInputSchema = z.object({
	...encounterSafetyActorFields,
	followUpType: appointmentFollowUpTypeSchema,
	recommendedDate: z.iso.date("กรุณาระบุวันที่แนะนำสำหรับติดตามผล"),
	reason: z
		.string()
		.trim()
		.min(3, "กรุณาระบุเหตุผลหรือรายละเอียดการติดตามผลอย่างน้อย 3 ตัวอักษร")
		.max(ENCOUNTER_FOLLOW_UP_REASON_MAX_LENGTH),
	partySnapshot: z
		.object({
			petId: z.int().positive(),
			petCode: z.string().trim().min(1).max(PET_CODE_MAX_LENGTH),
			petName: z.string().trim().min(1).max(PET_NAME_MAX_LENGTH),
			speciesName: z.string().trim().min(1).max(100),
			speciesGroup: coreSpeciesGroupSchema,
			breedName: z.string().trim().min(1).max(150),
			petStatus: petStatusSchema,
			ownerId: z.int().positive(),
			ownerName: z.string().trim().min(1).max(255),
			ownerPhone: z.string().trim().max(30).nullable(),
		})
		.optional(),
});
export type CreateEncounterFollowUpInput = z.infer<
	typeof createEncounterFollowUpInputSchema
>;

export const completeEncounterFollowUpInputSchema = z.object({
	...encounterSafetyActorFields,
	followUpId: z.int().positive(),
	completionNotes: z
		.string()
		.trim()
		.max(ENCOUNTER_FOLLOW_UP_NOTES_MAX_LENGTH)
		.nullable()
		.optional(),
});
export type CompleteEncounterFollowUpInput = z.infer<
	typeof completeEncounterFollowUpInputSchema
>;

export const cancelEncounterFollowUpInputSchema = z.object({
	...encounterSafetyActorFields,
	followUpId: z.int().positive(),
	cancellationReason: z
		.string()
		.trim()
		.min(3, "กรุณาระบุเหตุผลในการยกเลิกการติดตามผลอย่างน้อย 3 ตัวอักษร")
		.max(ENCOUNTER_FOLLOW_UP_NOTES_MAX_LENGTH),
});
export type CancelEncounterFollowUpInput = z.infer<
	typeof cancelEncounterFollowUpInputSchema
>;

export const createMedicalDocumentInputSchema = z
	.object({
		...encounterSafetyActorFields,
		documentType: encounterDocumentTypeSchema,
		title: z
			.string()
			.trim()
			.min(3, "กรุณาระบุหัวเรื่องเอกสารทางการแพทย์")
			.max(ENCOUNTER_MEDICAL_DOCUMENT_TITLE_MAX_LENGTH),
		contentSummary: z
			.string()
			.trim()
			.min(10, "กรุณาระบุเนื้อหาสรุปของเอกสารอย่างน้อย 10 ตัวอักษร")
			.max(ENCOUNTER_MEDICAL_DOCUMENT_SUMMARY_MAX_LENGTH),
		referredHospitalName: z
			.string()
			.trim()
			.max(ENCOUNTER_REFERRAL_HOSPITAL_MAX_LENGTH)
			.nullable()
			.optional(),
	})
	.superRefine((data, ctx) => {
		if (
			data.documentType === "REFERRAL_LETTER" &&
			(!data.referredHospitalName ||
				data.referredHospitalName.trim().length < 2)
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุชื่อโรงพยาบาลสัตว์ปลายทางสำหรับใบส่งตัวรักษาต่อ",
				path: ["referredHospitalName"],
			});
		}
	});
export type CreateMedicalDocumentInput = z.infer<
	typeof createMedicalDocumentInputSchema
>;

export const createClinicalAmendmentInputSchema = z.object({
	...encounterSafetyActorFields,
	targetSection: encounterAmendmentTargetSectionSchema,
	amendmentReason: z
		.string()
		.trim()
		.min(5, "กรุณาระบุเหตุผลในการบันทึกแก้ไขเพิ่มเติมอย่างน้อย 5 ตัวอักษร")
		.max(ENCOUNTER_AMENDMENT_REASON_MAX_LENGTH),
	amendmentContent: z
		.string()
		.trim()
		.min(5, "กรุณาระบุเนื้อหาที่แก้ไขเพิ่มเติมอย่างน้อย 5 ตัวอักษร")
		.max(ENCOUNTER_AMENDMENT_CONTENT_MAX_LENGTH),
});
export type CreateClinicalAmendmentInput = z.infer<
	typeof createClinicalAmendmentInputSchema
>;
