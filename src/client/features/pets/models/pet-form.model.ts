import { z } from "zod";
import { getOwnerDisplayName } from "#/client/features/owners/models/owners-table.model";
import type { WizardStepNumber } from "#/client/shared/hooks/use-wizard-form";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
	OwnerPrefixDto,
	OwnerSummaryAddressDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners.schema";
import { getTodayBangkokIsoDate } from "#/shared/schemas/owners.schema";
import type {
	PetDetailOwnerSummaryDto,
	PetDetailResponse,
	PetReproductiveStatusDto,
	PetSexDto,
	PetSpeciesGroupDto,
	PetStatusDto,
	PetTemperamentDto,
	RegisterPetInput,
	UpdatePetInput,
} from "#/shared/schemas/pets.schema";
import {
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_MAX_WEIGHT_KG,
	PET_NAME_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
	petReproductiveStatusSchema,
	petSexSchema,
	petSpeciesGroupSchema,
	petStatusSchema,
	petTemperamentSchema,
	registerPetInputSchema,
	updatePetPayloadSchema,
} from "#/shared/schemas/pets.schema";

export {
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_MAX_WEIGHT_KG,
	PET_NAME_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
	petSexSchema,
	petStatusSchema,
};

export const reproductiveStatusSchema = petReproductiveStatusSchema;
export const speciesGroupSchema = petSpeciesGroupSchema;
export const temperamentAlertSchema = petTemperamentSchema;

export type PetSex = PetSexDto;
export type ReproductiveStatus = PetReproductiveStatusDto;
export type SpeciesGroup = PetSpeciesGroupDto;
export type TemperamentAlert = PetTemperamentDto;
export type PetStatus = PetStatusDto;

export interface PetSpeciesOption {
	id: number;
	speciesCode: string;
	createdAt?: string;
}

export interface PetBreedOption {
	id: number;
	speciesId: number;
	breedCode: string;
	createdAt?: string;
}

export interface SelectedOwnerSummary {
	ownerId: number;
	ownerCode: string;
	displayName: string;
	phoneNumber: string;
}

export interface PetOwnerSnapshot {
	ownerId: number;
	ownerCode: string;
	ownerType: OwnerTypeDto;
	prefix: OwnerPrefixDto;
	firstName: string;
	lastName: string | null;
	phoneNumber: string;
	lineId: string | null;
	email: string | null;
	residentialAddress: OwnerSummaryAddressDto | null;
}

export interface PetFormValues extends Record<string, unknown> {
	ownerId: number | null;
	petName: string;
	speciesId: number;
	breedId: number | null;
	sex: PetSex;
	reproductiveStatus: ReproductiveStatus;
	birthDateIsEstimated: boolean;
	dateOfBirth: string;
	color: string;
	weight: string;
	microchipNumber: string;
	temperament: TemperamentAlert;
	allergies: string;
	medicalNotes: string;
}

export interface PetEditableRecord extends PetFormValues {
	petId: number;
	petCode: string;
	speciesOption?: PetSpeciesOption;
	breedOption?: PetBreedOption;
	ownerSummary?: SelectedOwnerSummary;
	ownerDetail?: PetOwnerSnapshot;
}

export const INITIAL_PET_FORM_VALUES: PetFormValues = {
	ownerId: null,
	petName: "",
	speciesId: 0,
	breedId: null,
	sex: "UNKNOWN",
	reproductiveStatus: "UNKNOWN",
	birthDateIsEstimated: false,
	dateOfBirth: "",
	color: "",
	weight: "",
	microchipNumber: "",
	temperament: "DOCILE",
	allergies: "",
	medicalNotes: "",
};

const step1Shape = {
	ownerId: z
		.number({ error: "กรุณาเลือกเจ้าของสัตว์เลี้ยง" })
		.int()
		.positive("กรุณาเลือกเจ้าของสัตว์เลี้ยง")
		.nullable()
		.refine((val) => val !== null && val > 0, {
			message: "กรุณาเลือกเจ้าของสัตว์เลี้ยง",
		}),
	petName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อสัตว์เลี้ยง")
		.max(
			PET_NAME_MAX_LENGTH,
			`ชื่อสัตว์เลี้ยงต้องไม่เกิน ${PET_NAME_MAX_LENGTH} ตัวอักษร`,
		),
	speciesId: z.number().int().positive("กรุณาเลือกชนิดสัตว์"),
	breedId: z.number().int().positive("กรุณาเลือกสายพันธุ์ให้ถูกต้อง").nullable(),
	sex: petSexSchema,
	reproductiveStatus: petReproductiveStatusSchema,
	birthDateIsEstimated: z.boolean(),
	dateOfBirth: z
		.string()
		.trim()
		.refine(
			(val) => {
				if (!val) return true;
				const parsedDate = z.iso.date().safeParse(val);
				if (!parsedDate.success) return false;
				return val <= getTodayBangkokIsoDate();
			},
			{ message: "วันเกิดต้องเป็นวันที่ถูกต้องและไม่เกินวันปัจจุบัน" },
		),
	color: z
		.string()
		.trim()
		.max(
			PET_COLOR_MAX_LENGTH,
			`สีขนและตำหนิต้องไม่เกิน ${PET_COLOR_MAX_LENGTH} ตัวอักษร`,
		),
	weight: z
		.string()
		.trim()
		.refine(
			(val) => {
				if (!val) return true;
				if (!/^\d+(\.\d{1,3})?$/.test(val)) return false;
				const num = Number.parseFloat(val);
				return Number.isFinite(num) && num > 0 && num <= PET_MAX_WEIGHT_KG;
			},
			{
				message:
					"น้ำหนักต้องเป็นตัวเลขมากกว่า 0 และไม่เกิน 9,999.999 กก. (ทศนิยมไม่เกิน 3 ตำแหน่ง)",
			},
		),
};

const step2Shape = {
	microchipNumber: z.string().refine(
		(val) => {
			const trimmed = val.trim();
			if (!trimmed) return true;
			return /^[0-9]{15}$/.test(trimmed);
		},
		{ message: "หมายเลขไมโครชิปต้องเป็นตัวเลข 15 หลัก (มาตรฐาน ISO)" },
	),
	temperament: petTemperamentSchema,
	allergies: z.string(),
	medicalNotes: z.string(),
};

export const petStep1FormSchema = z.object(step1Shape);

export const petFormFullSchema: z.ZodType<PetFormValues> = z.object({
	...step1Shape,
	...step2Shape,
});

export const PET_STEP_SCHEMAS = {
	1: petStep1FormSchema,
} as const;

const PET_STEP_1_FIELDS = new Set<string>(Object.keys(step1Shape));

export function resolvePetFieldStep(fieldKey: string): WizardStepNumber {
	return PET_STEP_1_FIELDS.has(fieldKey) ? 1 : 2;
}

export function mapOwnerListItemToSummary(
	owner: OwnerListItem,
): SelectedOwnerSummary {
	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		displayName: getOwnerDisplayName(owner),
		phoneNumber: owner.phoneNumber,
	};
}

export function mapOwnerListItemToSnapshot(
	owner: OwnerListItem,
): PetOwnerSnapshot {
	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		ownerType: owner.ownerType,
		prefix: owner.prefix,
		firstName: owner.firstName,
		lastName: owner.lastName,
		phoneNumber: owner.phoneNumber,
		lineId: owner.lineId,
		email: owner.email,
		residentialAddress: owner.defaultAddress,
	};
}

export function mapOwnerDetailsToSummary(
	owner: OwnerDetailsResponse,
): SelectedOwnerSummary {
	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		displayName: getOwnerDisplayName(owner),
		phoneNumber: owner.phoneNumber,
	};
}

export function mapOwnerDetailsToSnapshot(
	owner: OwnerDetailsResponse,
): PetOwnerSnapshot {
	const rawResidential = owner.addresses.residential;

	const residentialAddress =
		rawResidential && rawResidential.addressId !== null
			? {
					addressId: rawResidential.addressId,
					addressLine: rawResidential.addressLine,
					subdistrict: rawResidential.subdistrict,
					district: rawResidential.district,
					province: rawResidential.province,
					postalCode: rawResidential.postalCode,
				}
			: null;

	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		ownerType: owner.ownerType,
		prefix: owner.prefix,
		firstName: owner.firstName,
		lastName: owner.lastName,
		phoneNumber: owner.phoneNumber,
		lineId: owner.lineId,
		email: owner.email,
		residentialAddress,
	};
}

export function mapPetRecordToFormValues(
	pet: PetEditableRecord,
): PetFormValues {
	return {
		ownerId: pet.ownerId,
		petName: pet.petName,
		speciesId: pet.speciesId,
		breedId: pet.breedId,
		sex: pet.sex,
		reproductiveStatus: pet.reproductiveStatus,
		birthDateIsEstimated: pet.birthDateIsEstimated,
		dateOfBirth: pet.dateOfBirth,
		color: pet.color,
		weight: pet.weight,
		microchipNumber: pet.microchipNumber,
		temperament: pet.temperament,
		allergies: pet.allergies,
		medicalNotes: pet.medicalNotes,
	};
}

export function mapPetDetailOwnerToSummary(
	owner: PetDetailOwnerSummaryDto,
): SelectedOwnerSummary {
	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		displayName: getOwnerDisplayName({
			ownerType: owner.ownerType,
			prefix: owner.prefix,
			firstName: owner.firstName,
			lastName: owner.lastName,
		}),
		phoneNumber: owner.phoneNumber,
	};
}

export function mapPetDetailOwnerToSnapshot(
	owner: PetDetailOwnerSummaryDto,
): PetOwnerSnapshot {
	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		ownerType: owner.ownerType,
		prefix: owner.prefix,
		firstName: owner.firstName,
		lastName: owner.lastName,
		phoneNumber: owner.phoneNumber,
		lineId: owner.lineId,
		email: owner.email,
		residentialAddress: owner.residentialAddress,
	};
}

export function mapPetDetailsToFormValues(
	pet: PetDetailResponse,
): PetFormValues {
	return {
		ownerId: pet.owner.ownerId,
		petName: pet.petName,
		speciesId: pet.speciesId,
		breedId: pet.breedId,
		sex: pet.sex,
		reproductiveStatus: pet.reproductiveStatus,
		birthDateIsEstimated: pet.isEstimatedDateOfBirth,
		dateOfBirth: pet.dateOfBirth ?? "",
		color: pet.color ?? "",
		weight:
			pet.registrationWeightKg !== null ? String(pet.registrationWeightKg) : "",
		microchipNumber: pet.microchipNumber ?? "",
		temperament: pet.temperament,
		allergies: pet.initialAllergyHistory ?? "",
		medicalNotes: pet.initialMedicalHistory ?? "",
	};
}

function mapCommonPetFormValues(values: PetFormValues) {
	if (!values.ownerId || values.ownerId <= 0) {
		throw new Error("ownerId is required.");
	}
	const trimmedDob = values.dateOfBirth.trim();
	const trimmedColor = values.color.trim();
	const trimmedMicrochip = values.microchipNumber.trim();

	return {
		ownerId: values.ownerId,
		name: values.petName.trim(),
		speciesId: values.speciesId,
		breedId: values.breedId,
		sex: values.sex,
		reproductiveStatus: values.reproductiveStatus,
		dateOfBirth: trimmedDob.length > 0 ? trimmedDob : null,
		isEstimatedDateOfBirth:
			trimmedDob.length > 0 ? values.birthDateIsEstimated : false,
		color: trimmedColor.length > 0 ? trimmedColor : null,
		temperament: values.temperament,
		microchipNumber: trimmedMicrochip.length > 0 ? trimmedMicrochip : null,
	};
}

export function mapPetFormValuesToRegisterInput(
	values: PetFormValues,
): RegisterPetInput {
	const trimmedWeight = values.weight.trim();
	const parsedWeight =
		trimmedWeight.length > 0 ? Number.parseFloat(trimmedWeight) : null;
	const trimmedAllergies = values.allergies.trim();
	const trimmedNotes = values.medicalNotes.trim();

	return registerPetInputSchema.parse({
		...mapCommonPetFormValues(values),
		initialAllergyHistory:
			trimmedAllergies.length > 0 ? trimmedAllergies : null,
		initialMedicalHistory: trimmedNotes.length > 0 ? trimmedNotes : null,
		registrationWeightKg:
			parsedWeight !== null && Number.isFinite(parsedWeight)
				? parsedWeight
				: null,
	});
}

export function mapPetFormValuesToUpdateInput(
	petId: number,
	values: PetFormValues,
): UpdatePetInput {
	return {
		petId,
		payload: updatePetPayloadSchema.parse(mapCommonPetFormValues(values)),
	};
}

export interface PetConflictFieldError {
	readonly field: "microchipNumber";
	readonly message: string;
}

export interface PetUnprocessableFieldError {
	readonly field:
		| "ownerId"
		| "petName"
		| "speciesId"
		| "breedId"
		| "dateOfBirth"
		| "weight";
	readonly step: WizardStepNumber;
	readonly message: string;
}

export function parsePetConflictError(
	detail: string,
): PetConflictFieldError | null {
	const normalized = detail.toLowerCase();
	if (normalized.includes("microchip")) {
		return {
			field: "microchipNumber",
			message: "หมายเลขไมโครชิปนี้ถูกลงทะเบียนกับสัตว์เลี้ยงตัวอื่นในระบบแล้ว",
		};
	}
	return null;
}

export function parsePetUnprocessableError(
	detail: string,
): PetUnprocessableFieldError | null {
	const normalized = detail.toLowerCase();

	if (normalized.includes("owner")) {
		return {
			field: "ownerId",
			step: 1,
			message: "ไม่พบเจ้าของสัตว์เลี้ยงที่เลือก หรือเจ้าของอาจถูกลบออกจากระบบแล้ว",
		};
	}
	if (normalized.includes("breed")) {
		return {
			field: "breedId",
			step: 1,
			message: "สายพันธุ์ที่เลือกไม่ตรงกับชนิดสัตว์ กรุณาเลือกใหม่อีกครั้ง",
		};
	}
	if (normalized.includes("species")) {
		return {
			field: "speciesId",
			step: 1,
			message: "ไม่พบชนิดสัตว์ที่เลือกในระบบ",
		};
	}
	if (
		normalized.includes("date_of_birth") ||
		normalized.includes("estimated")
	) {
		return {
			field: "dateOfBirth",
			step: 1,
			message: "วันเกิดไม่ถูกต้อง หรือต้องไม่เป็นวันในอนาคต",
		};
	}
	if (normalized.includes("weight")) {
		return {
			field: "weight",
			step: 1,
			message: "น้ำหนักแรกรับต้องมากกว่า 0 และไม่เกิน 9,999.999 กก.",
		};
	}
	if (normalized.includes("name")) {
		return {
			field: "petName",
			step: 1,
			message: "กรุณาระบุชื่อสัตว์เลี้ยงให้ถูกต้อง",
		};
	}

	return null;
}

export function formatMicrochipNumber(
	value: string | undefined | null,
): string {
	if (!value) return "";
	const digits = value.replace(/\D/g, "").slice(0, 15);
	const groups = digits.match(/.{1,3}/g);
	return groups ? groups.join("-") : digits;
}
