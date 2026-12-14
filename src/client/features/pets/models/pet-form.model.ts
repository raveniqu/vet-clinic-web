import { z } from "zod";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import type { WizardStepNumber } from "#/client/shared/hooks/use-multi-step-form";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	OwnerPrefixDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners/owner-enums.schema";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
	OwnerSummaryAddressDto,
} from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetReproductiveStatusDto,
	PetSexDto,
	PetSpeciesGroupDto,
	PetStatusDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets/pet-enums.schema";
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
} from "#/shared/schemas/pets/pet-enums.schema";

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
