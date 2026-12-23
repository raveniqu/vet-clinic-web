import { z } from "zod";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import {
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_MAX_WEIGHT_KG,
	PET_NAME_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
	petAdministrationRouteSchema,
	petAllergySeveritySchema,
	petAllergyTypeSchema,
	petAllergyVerificationStatusSchema,
	petChronicConditionSeveritySchema,
	petChronicConditionStatusSchema,
	petClinicalDataSourceSchema,
	petMedicalAlertCategorySchema,
	petMedicalAlertSeveritySchema,
	petPreventiveCategorySchema,
	petReproductiveStatusSchema,
	petSexSchema,
	petSortOrderSchema,
	petStatusSchema,
	petTemperamentSchema,
	petVaccinationSourceSchema,
	petVaccineCategorySchema,
} from "./pet-enums.schema";

export const petIdParamSchema = z.object({
	petId: z.coerce.number<number | string>().int().positive(),
});
export type PetIdParam = z.infer<typeof petIdParamSchema>;

export const speciesIdParamSchema = z.object({
	speciesId: z.coerce.number<number | string>().int().positive(),
});
export type SpeciesIdParam = z.infer<typeof speciesIdParamSchema>;

export const createPetSpeciesInputSchema = z.object({
	speciesCode: z.string().trim().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
});
export type CreatePetSpeciesInput = z.infer<typeof createPetSpeciesInputSchema>;

export const createPetBreedInputSchema = z.object({
	speciesId: z.int().positive(),
	breedCode: z.string().trim().min(1).max(PET_BREED_CODE_MAX_LENGTH),
});
export type CreatePetBreedInput = z.infer<typeof createPetBreedInputSchema>;

export const petsSearchParamsSchema = z.object({
	page: z.coerce.number<number | string>().int().min(1).default(1),
	limit: z.coerce.number<number | string>().int().min(1).max(100).default(10),
	search: z.string().trim().max(255).optional(),
	ownerId: z.coerce.number<number | string>().int().positive().optional(),
	sort: petSortOrderSchema,
});
export type PetsSearchParams = z.infer<typeof petsSearchParamsSchema>;

const petWeightValueSchema = z
	.number()
	.positive("Weight must be greater than 0.")
	.max(PET_MAX_WEIGHT_KG, `Weight must not exceed ${PET_MAX_WEIGHT_KG} kg.`)
	.refine(
		(val) => {
			const scaled = Math.round(val * 1000);
			return Math.abs(val * 1000 - scaled) < 1e-6;
		},
		{ message: "Weight may have at most 3 decimal places." },
	);

function trimNullableString(maxLength?: number) {
	const base =
		maxLength === undefined
			? z.string().trim()
			: z.string().trim().max(maxLength);
	return base
		.transform((value) => (value.length === 0 ? null : value))
		.nullable()
		.default(null);
}

const petCommonWriteFields = {
	ownerId: z.int().positive(),
	name: z.string().trim().min(1).max(PET_NAME_MAX_LENGTH),
	speciesId: z.int().positive(),
	breedId: z.int().positive().nullable().default(null),
	sex: petSexSchema,
	reproductiveStatus: petReproductiveStatusSchema,
	dateOfBirth: z.iso
		.date()
		.refine((value) => value <= getTodayBangkokIsoDate(), {
			message: "Date of birth must not be in the future.",
		})
		.nullable()
		.default(null),
	isEstimatedDateOfBirth: z.boolean().default(false),
	color: trimNullableString(PET_COLOR_MAX_LENGTH),
	temperament: petTemperamentSchema,
	microchipNumber: z
		.string()
		.trim()
		.regex(/^[0-9]{15}$/)
		.nullable()
		.default(null),
};

function validateEstimatedDobConsistency(
	value: {
		dateOfBirth: string | null;
		isEstimatedDateOfBirth: boolean;
	},
	ctx: z.RefinementCtx,
): void {
	if (value.dateOfBirth === null && value.isEstimatedDateOfBirth) {
		ctx.addIssue({
			code: "custom",
			message: "isEstimatedDateOfBirth must be false when dateOfBirth is null.",
			path: ["isEstimatedDateOfBirth"],
		});
	}
}

export const registerPetInputSchema = z
	.object({
		...petCommonWriteFields,
		initialAllergyHistory: trimNullableString(),
		initialMedicalHistory: trimNullableString(),
		registrationWeightKg: petWeightValueSchema.nullable().default(null),
	})
	.superRefine(validateEstimatedDobConsistency);
export type RegisterPetInput = z.infer<typeof registerPetInputSchema>;

export const updatePetPayloadSchema = z
	.object(petCommonWriteFields)
	.superRefine(validateEstimatedDobConsistency);
export type UpdatePetPayload = z.infer<typeof updatePetPayloadSchema>;

export const updatePetInputSchema = z.object({
	petId: z.int().positive(),
	payload: updatePetPayloadSchema,
});
export type UpdatePetInput = z.infer<typeof updatePetInputSchema>;

export const patchPetStatusInputSchema = z.object({
	petId: z.int().positive(),
	status: petStatusSchema,
});
export type PatchPetStatusInput = z.infer<typeof patchPetStatusInputSchema>;

export const recordPetWeightInputSchema = z.object({
	petId: z.int().positive(),
	newWeightKg: petWeightValueSchema,
	measuredAt: z.iso.datetime({ offset: true }).nullable().optional(),
});
export type RecordPetWeightInput = z.infer<typeof recordPetWeightInputSchema>;

export const createPetAllergyInputSchema = z.object({
	petId: z.int().positive(),
	allergyType: petAllergyTypeSchema,
	allergenName: z.string().trim().min(1, "กรุณาระบุชื่อสารก่อภูมิแพ้หรือยา").max(200),
	productId: z.int().positive().nullable().optional().default(null),
	relatedProductName: trimNullableString(200),
	reactionDescription: z
		.string()
		.trim()
		.min(1, "กรุณาระบุลักษณะอาการแพ้ที่พบ")
		.max(1000),
	severity: petAllergySeveritySchema,
	dataSource: petClinicalDataSourceSchema,
	verificationStatus: petAllergyVerificationStatusSchema.extract([
		"CONFIRMED",
		"SUSPECTED",
	]),
	identifiedDate: z.iso.date().nullable().default(null),
	notes: trimNullableString(1000),
	encounterCode: z.string().trim().max(30).nullable().default(null),
});
export type CreatePetAllergyInput = z.infer<typeof createPetAllergyInputSchema>;

export const updatePetAllergyStatusInputSchema = z
	.object({
		petId: z.int().positive(),
		allergyId: z.int().positive(),
		verificationStatus: petAllergyVerificationStatusSchema,
		refutedOrResolvedReason: trimNullableString(500),
	})
	.superRefine((value, ctx) => {
		if (
			(value.verificationStatus === "REFUTED" ||
				value.verificationStatus === "RESOLVED") &&
			!value.refutedOrResolvedReason
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุเหตุผลการปรับสถานะประวัติการแพ้",
				path: ["refutedOrResolvedReason"],
			});
		}
	});
export type UpdatePetAllergyStatusInput = z.infer<
	typeof updatePetAllergyStatusInputSchema
>;

export const createPetChronicConditionInputSchema = z.object({
	petId: z.int().positive(),
	conditionName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อโรคประจำตัวหรือภาวะเรื้อรัง")
		.max(200),
	severity: petChronicConditionSeveritySchema,
	conditionStatus: petChronicConditionStatusSchema.extract([
		"ACTIVE",
		"SUSPECTED",
		"CONTROLLED",
		"IN_REMISSION",
	]),
	dataSource: petClinicalDataSourceSchema,
	diagnosedDate: z.iso.date().nullable().default(null),
	diagnosedByStaffId: z.int().positive().nullable().optional().default(null),
	diagnosedByName: trimNullableString(200),
	externalClinicName: trimNullableString(200),
	managementNotes: z
		.string()
		.trim()
		.min(1, "กรุณาระบุแนวทางการดูแลหรือข้อควรระวัง")
		.max(1500),
	encounterCode: z.string().trim().max(30).nullable().default(null),
});
export type CreatePetChronicConditionInput = z.infer<
	typeof createPetChronicConditionInputSchema
>;

export const updatePetChronicConditionStatusInputSchema = z
	.object({
		petId: z.int().positive(),
		conditionId: z.int().positive(),
		conditionStatus: petChronicConditionStatusSchema,
		managementNotes: z.string().trim().min(1).max(1500).optional(),
		resolvedReason: trimNullableString(500),
	})
	.superRefine((value, ctx) => {
		if (value.conditionStatus === "RESOLVED" && !value.resolvedReason) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุเหตุผลเมื่อเปลี่ยนสถานะเป็นหายขาดแล้ว",
				path: ["resolvedReason"],
			});
		}
	});
export type UpdatePetChronicConditionStatusInput = z.infer<
	typeof updatePetChronicConditionStatusInputSchema
>;

export const createPetMedicalAlertInputSchema = z.object({
	petId: z.int().positive(),
	category: petMedicalAlertCategorySchema,
	title: z.string().trim().min(1, "กรุณาระบุหัวข้อข้อควรระวังทางการแพทย์").max(200),
	description: z.string().trim().min(1, "กรุณาระบุรายละเอียดข้อควรระวัง").max(1500),
	severity: petMedicalAlertSeveritySchema,
	effectiveFrom: z.iso.date(),
	encounterCode: z.string().trim().max(30).nullable().default(null),
});
export type CreatePetMedicalAlertInput = z.infer<
	typeof createPetMedicalAlertInputSchema
>;

export const deactivatePetMedicalAlertInputSchema = z.object({
	petId: z.int().positive(),
	alertId: z.int().positive(),
	deactivationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการปิดใช้งานข้อควรระวัง")
		.max(500),
});
export type DeactivatePetMedicalAlertInput = z.infer<
	typeof deactivatePetMedicalAlertInputSchema
>;

export const createPetVaccinePlanInputSchema = z
	.object({
		petId: z.int().positive(),
		category: petPreventiveCategorySchema,
		itemName: z
			.string()
			.trim()
			.min(1, "กรุณาระบุชื่อวัคซีนหรือรายการป้องกันโรค")
			.max(200),
		doseSequence: trimNullableString(100),
		targetDiseases: z
			.string()
			.trim()
			.min(1, "กรุณาระบุกลุ่มโรคเป้าหมายที่ป้องกัน")
			.max(255),
		plannedDueDate: z.iso.date(),
		earliestValidDate: z.iso.date().nullable().default(null),
		latestValidDate: z.iso.date().nullable().default(null),
		productId: z.int().positive().nullable().default(null),
	})
	.superRefine((value, ctx) => {
		if (
			value.earliestValidDate !== null &&
			value.earliestValidDate > value.plannedDueDate
		) {
			ctx.addIssue({
				code: "custom",
				message: "วันที่เริ่มฉีดได้เร็วสุดต้องไม่เกินวันครบกำหนด",
				path: ["earliestValidDate"],
			});
		}
		if (
			value.latestValidDate !== null &&
			value.latestValidDate < value.plannedDueDate
		) {
			ctx.addIssue({
				code: "custom",
				message: "วันสุดท้ายที่ควรฉีดต้องไม่น้อยกว่าวันครบกำหนด",
				path: ["latestValidDate"],
			});
		}
	});
export type CreatePetVaccinePlanInput = z.infer<
	typeof createPetVaccinePlanInputSchema
>;

export const skipPetVaccinePlanInputSchema = z.object({
	petId: z.int().positive(),
	planId: z.int().positive(),
	reason: z.string().trim().min(1, "กรุณาระบุเหตุผลการข้ามรอบแผนวัคซีน").max(500),
});
export type SkipPetVaccinePlanInput = z.infer<
	typeof skipPetVaccinePlanInputSchema
>;

export const administerPetVaccineInputSchema = z
	.object({
		petId: z.int().positive(),
		fulfilledPlanId: z.int().positive().nullable().default(null),
		category: petPreventiveCategorySchema,
		itemName: z.string().trim().min(1, "กรุณาระบุชื่อวัคซีนหรือผลิตภัณฑ์").max(200),
		vaccineCategory: petVaccineCategorySchema.nullable().default(null),
		targetDiseases: z
			.string()
			.trim()
			.min(1, "กรุณาระบุกลุ่มโรคเป้าหมายที่ป้องกัน")
			.max(255),
		administeredDate: z.iso.date(),
		source: petVaccinationSourceSchema,
		serviceCatalogId: z.int().positive().nullable().default(null),
		productId: z.int().positive().nullable().default(null),
		lotId: z.int().positive().nullable().default(null),
		qtyDispensed: z.number().positive().nullable().default(null),
		lotNumber: trimNullableString(80),
		expiryDate: z.iso.date().nullable().default(null),
		manufacturer: trimNullableString(150),
		doseVolume: trimNullableString(60),
		route: petAdministrationRouteSchema.nullable().default(null),
		injectionSite: trimNullableString(150),
		responsibleVeterinarianId: z.int().positive().nullable().default(null),
		externalClinicName: trimNullableString(200),
		externalVetName: trimNullableString(200),
		nextDueDate: z.iso.date().nullable().default(null),
		createNextPlan: z.boolean().default(false),
		nextPlanDoseSequence: trimNullableString(100),
		notes: trimNullableString(1000),
	})
	.superRefine((value, ctx) => {
		if (
			value.expiryDate !== null &&
			value.expiryDate < value.administeredDate
		) {
			ctx.addIssue({
				code: "custom",
				message: "วันหมดอายุของผลิตภัณฑ์ต้องไม่น้อยกว่าวันที่ให้วัคซีน",
				path: ["expiryDate"],
			});
		}
		if (
			value.nextDueDate !== null &&
			value.nextDueDate <= value.administeredDate
		) {
			ctx.addIssue({
				code: "custom",
				message: "วันครบกำหนดเข็มถัดไปต้องอยู่หลังวันที่ให้วัคซีนครั้งนี้",
				path: ["nextDueDate"],
			});
		}
		if (value.createNextPlan && value.nextDueDate === null) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุวันครบกำหนดเข็มถัดไปเมื่อเปิดวางแผนอัตโนมัติ",
				path: ["nextDueDate"],
			});
		}
		if (value.source === "IN_CLINIC") {
			if (value.serviceCatalogId === null) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณาเลือกรายการบริการคลินิกสำหรับเชื่อมค่าใช้จ่าย",
					path: ["serviceCatalogId"],
				});
			}
			if (value.productId !== null) {
				if (value.lotId === null) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาเลือกล็อตยาที่ต้องการตัดสต็อก",
						path: ["lotId"],
					});
				}
				if (value.qtyDispensed === null || value.qtyDispensed <= 0) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาระบุจำนวนที่เบิกใช้มากกว่า 0",
						path: ["qtyDispensed"],
					});
				}
			} else {
				if (!value.lotNumber) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาระบุเลขล็อตของวัคซีนหรือผลิตภัณฑ์",
						path: ["lotNumber"],
					});
				}
				if (value.expiryDate === null) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาระบุวันหมดอายุของล็อตที่ใช้ฉีด",
						path: ["expiryDate"],
					});
				}
			}
			if (value.responsibleVeterinarianId === null) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณาระบุสัตวแพทย์ผู้รับผิดชอบรายการนี้",
					path: ["responsibleVeterinarianId"],
				});
			}
			if (value.category === "VACCINE" && value.vaccineCategory === null) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณาระบุประเภทวัคซีน (วัคซีนหลักหรือวัคซีนทางเลือก)",
					path: ["vaccineCategory"],
				});
			}
		} else if (value.productId !== null || value.lotId !== null) {
			ctx.addIssue({
				code: "custom",
				message: "รายการจากคลินิกอื่นหรือเจ้าของแจ้งไม่สามารถตัดสต็อกของคลินิกได้",
				path: ["productId"],
			});
		}
		if (value.source === "EXTERNAL_CLINIC" && !value.externalClinicName) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุชื่อคลินิกหรือโรงพยาบาลสัตว์ภายนอก",
				path: ["externalClinicName"],
			});
		}
	});
export type AdministerPetVaccineInput = z.infer<
	typeof administerPetVaccineInputSchema
>;

export const reportVaccineAdverseReactionInputSchema = z.object({
	petId: z.int().positive(),
	recordId: z.int().positive(),
	severity: petAllergySeveritySchema.extract(["MILD", "MODERATE", "SEVERE"]),
	reactionSummary: z
		.string()
		.trim()
		.min(1, "กรุณาระบุลักษณะอาการไม่พึงประสงค์หลังฉีด")
		.max(1000),
	addToAllergyList: z.boolean().default(true),
	notes: trimNullableString(1000),
});
export type ReportVaccineAdverseReactionInput = z.infer<
	typeof reportVaccineAdverseReactionInputSchema
>;
