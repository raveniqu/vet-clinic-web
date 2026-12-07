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
	PetReproductiveStatusDto,
	PetSexDto,
	PetSpeciesGroupDto,
	PetStatusDto,
	PetTemperamentDto,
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

export const INITIAL_SPECIES_SEEDS: readonly PetSpeciesOption[] = [
	{ id: 1, speciesCode: "สุนัข" },
	{ id: 2, speciesCode: "แมว" },
	{ id: 3, speciesCode: "กระต่าย" },
	{ id: 4, speciesCode: "แฮมสเตอร์" },
	{ id: 5, speciesCode: "นก" },
	{ id: 6, speciesCode: "งู" },
	{ id: 7, speciesCode: "เต่า" },
];

export const INITIAL_BREED_SEEDS: readonly PetBreedOption[] = [
	{ id: 101, speciesId: 1, breedCode: "พันธุ์ผสม / พันธุ์ไทย" },
	{ id: 102, speciesId: 1, breedCode: "ไม่ระบุ" },
	{ id: 103, speciesId: 1, breedCode: "โกลเด้น รีทรีฟเวอร์" },
	{ id: 104, speciesId: 1, breedCode: "ปอมเมอเรเนียน" },
	{ id: 105, speciesId: 1, breedCode: "เฟรนช์ บูลด็อก" },
	{ id: 106, speciesId: 1, breedCode: "พุดเดิ้ล / ทอย พุดเดิ้ล" },
	{ id: 107, speciesId: 1, breedCode: "ไซบีเรียน ฮัสกี้" },
	{ id: 108, speciesId: 1, breedCode: "เวลช์ คอร์กี้" },
	{ id: 109, speciesId: 1, breedCode: "บีเกิ้ล" },
	{ id: 110, speciesId: 1, breedCode: "ไทยหลังอาน" },
	{ id: 111, speciesId: 1, breedCode: "ชิสุ" },
	{ id: 112, speciesId: 1, breedCode: "ลาบราดอร์ รีทรีฟเวอร์" },
	{ id: 201, speciesId: 2, breedCode: "พันธุ์ผสม / แมวไทยขนสั้น" },
	{ id: 202, speciesId: 2, breedCode: "ไม่ระบุ" },
	{ id: 203, speciesId: 2, breedCode: "บริติช ชอร์ตแฮร์" },
	{ id: 204, speciesId: 2, breedCode: "เปอร์เซีย" },
	{ id: 205, speciesId: 2, breedCode: "สก็อตติช โฟลด์" },
	{ id: 206, speciesId: 2, breedCode: "อเมริกัน ชอร์ตแฮร์" },
	{ id: 207, speciesId: 2, breedCode: "วิเชียรมาศ" },
	{ id: 208, speciesId: 2, breedCode: "เมนคูน" },
	{ id: 209, speciesId: 2, breedCode: "สฟิงซ์" },
	{ id: 210, speciesId: 2, breedCode: "โคราช (สีสวาด)" },
	{ id: 301, speciesId: 3, breedCode: "พันธุ์ผสม" },
	{ id: 302, speciesId: 3, breedCode: "ไม่ระบุ" },
	{ id: 303, speciesId: 3, breedCode: "ฮอลแลนด์ ลอป" },
	{ id: 304, speciesId: 3, breedCode: "เนเธอร์แลนด์ ดวอร์ฟ" },
	{ id: 305, speciesId: 3, breedCode: "มินิเร็กซ์" },
	{ id: 401, speciesId: 4, breedCode: "วินเทอร์ไวท์" },
	{ id: 402, speciesId: 4, breedCode: "ซีเรียนแฮมสเตอร์" },
	{ id: 403, speciesId: 4, breedCode: "โรโบรอฟสกี้" },
	{ id: 501, speciesId: 5, breedCode: "ค็อกคาเทล" },
	{ id: 502, speciesId: 5, breedCode: "หงส์หยก" },
	{ id: 503, speciesId: 5, breedCode: "ซันคอนัวร์" },
	{ id: 504, speciesId: 5, breedCode: "เลิฟเบิร์ด" },
	{ id: 601, speciesId: 6, breedCode: "งูคอร์นสเน็ก" },
	{ id: 602, speciesId: 6, breedCode: "งูบอลไพธอน" },
	{ id: 701, speciesId: 7, breedCode: "เต่าญี่ปุ่น (แก้มแดง)" },
	{ id: 702, speciesId: 7, breedCode: "เต่าซูคาต้า" },
];

export const INITIAL_PET_FORM_VALUES: PetFormValues = {
	ownerId: null,
	petName: "",
	speciesId: 1,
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

export function formatMicrochipNumber(
	value: string | undefined | null,
): string {
	if (!value) return "";
	const digits = value.replace(/\D/g, "").slice(0, 15);
	const groups = digits.match(/.{1,3}/g);
	return groups ? groups.join("-") : digits;
}
