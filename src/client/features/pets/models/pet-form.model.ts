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

export const PET_NAME_MAX_LENGTH = 150;
export const PET_COLOR_MAX_LENGTH = 50;

export const petSexSchema = z.enum(["MALE", "FEMALE", "UNKNOWN"]);
export type PetSex = z.infer<typeof petSexSchema>;

export const reproductiveStatusSchema = z.enum([
	"NEUTERED",
	"INTACT",
	"UNKNOWN",
]);
export type ReproductiveStatus = z.infer<typeof reproductiveStatusSchema>;

export const speciesGroupSchema = z.enum(["CANINE", "FELINE", "EXOTIC"]);
export type SpeciesGroup = z.infer<typeof speciesGroupSchema>;

export const temperamentAlertSchema = z.enum([
	"DOCILE",
	"NERVOUS",
	"AGGRESSIVE",
	"NEEDS_MUZZLE",
]);
export type TemperamentAlert = z.infer<typeof temperamentAlertSchema>;

export const petStatusSchema = z.enum([
	"ACTIVE",
	"INACTIVE",
	"LOST",
	"TRANSFERRED",
	"DECEASED",
]);
export type PetStatus = z.infer<typeof petStatusSchema>;

export interface PetSpeciesOption {
	id: number;
	code: string;
	name: string;
	nameTh: string;
	group: SpeciesGroup;
	isCustom?: boolean;
}

export interface PetBreedOption {
	id: number;
	speciesId: number;
	breedName: string;
	isCustom?: boolean;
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
	defaultAddress: OwnerSummaryAddressDto | null;
}

export interface PetFormValues extends Record<string, unknown> {
	ownerId: number | null;
	petName: string;
	speciesId: number;
	breedId: number | null;
	customBreedName: string;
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
	{
		id: 1,
		code: "CANINE",
		name: "Dog",
		nameTh: "สุนัข",
		group: "CANINE",
	},
	{
		id: 2,
		code: "FELINE",
		name: "Cat",
		nameTh: "แมว",
		group: "FELINE",
	},
	{
		id: 3,
		code: "RABBIT",
		name: "Rabbit",
		nameTh: "กระต่าย",
		group: "EXOTIC",
	},
	{
		id: 4,
		code: "HAMSTER",
		name: "Hamster",
		nameTh: "แฮมสเตอร์",
		group: "EXOTIC",
	},
	{
		id: 5,
		code: "AVIAN",
		name: "Bird",
		nameTh: "นก",
		group: "EXOTIC",
	},
	{
		id: 6,
		code: "SNAKE",
		name: "Snake",
		nameTh: "งู",
		group: "EXOTIC",
	},
	{
		id: 7,
		code: "TURTLE",
		name: "Turtle",
		nameTh: "เต่า",
		group: "EXOTIC",
	},
];

export const INITIAL_BREED_SEEDS: readonly PetBreedOption[] = [
	{ id: 101, speciesId: 1, breedName: "พันธุ์ผสม / พันธุ์ไทย" },
	{ id: 102, speciesId: 1, breedName: "ไม่ระบุ" },
	{ id: 103, speciesId: 1, breedName: "โกลเด้น รีทรีฟเวอร์" },
	{ id: 104, speciesId: 1, breedName: "ปอมเมอเรเนียน" },
	{ id: 105, speciesId: 1, breedName: "เฟรนช์ บูลด็อก" },
	{ id: 106, speciesId: 1, breedName: "พุดเดิ้ล / ทอย พุดเดิ้ล" },
	{ id: 107, speciesId: 1, breedName: "ไซบีเรียน ฮัสกี้" },
	{ id: 108, speciesId: 1, breedName: "เวลช์ คอร์กี้" },
	{ id: 109, speciesId: 1, breedName: "บีเกิ้ล" },
	{ id: 110, speciesId: 1, breedName: "ไทยหลังอาน" },
	{ id: 111, speciesId: 1, breedName: "ชิสุ" },
	{ id: 112, speciesId: 1, breedName: "ลาบราดอร์ รีทรีฟเวอร์" },
	{ id: 201, speciesId: 2, breedName: "พันธุ์ผสม / แมวไทยขนสั้น" },
	{ id: 202, speciesId: 2, breedName: "ไม่ระบุ" },
	{ id: 203, speciesId: 2, breedName: "บริติช ชอร์ตแฮร์" },
	{ id: 204, speciesId: 2, breedName: "เปอร์เซีย" },
	{ id: 205, speciesId: 2, breedName: "สก็อตติช โฟลด์" },
	{ id: 206, speciesId: 2, breedName: "อเมริกัน ชอร์ตแฮร์" },
	{ id: 207, speciesId: 2, breedName: "วิเชียรมาศ" },
	{ id: 208, speciesId: 2, breedName: "เมนคูน" },
	{ id: 209, speciesId: 2, breedName: "สฟิงซ์" },
	{ id: 210, speciesId: 2, breedName: "โคราช (สีสวาด)" },
	{ id: 301, speciesId: 3, breedName: "พันธุ์ผสม" },
	{ id: 302, speciesId: 3, breedName: "ไม่ระบุ" },
	{ id: 303, speciesId: 3, breedName: "ฮอลแลนด์ ลอป" },
	{ id: 304, speciesId: 3, breedName: "เนเธอร์แลนด์ ดวอร์ฟ" },
	{ id: 305, speciesId: 3, breedName: "มินิเร็กซ์" },
	{ id: 401, speciesId: 4, breedName: "วินเทอร์ไวท์" },
	{ id: 402, speciesId: 4, breedName: "ซีเรียนแฮมสเตอร์" },
	{ id: 403, speciesId: 4, breedName: "โรโบรอฟสกี้" },
	{ id: 501, speciesId: 5, breedName: "ค็อกคาเทล" },
	{ id: 502, speciesId: 5, breedName: "หงส์หยก" },
	{ id: 503, speciesId: 5, breedName: "ซันคอนัวร์" },
	{ id: 504, speciesId: 5, breedName: "เลิฟเบิร์ด" },
	{ id: 601, speciesId: 6, breedName: "งูคอร์นสเน็ก" },
	{ id: 602, speciesId: 6, breedName: "งูบอลไพธอน" },
	{ id: 701, speciesId: 7, breedName: "เต่าญี่ปุ่น (แก้มแดง)" },
	{ id: 702, speciesId: 7, breedName: "เต่าซูคาต้า" },
];

export const INITIAL_PET_FORM_VALUES: PetFormValues = {
	ownerId: null,
	petName: "",
	speciesId: 1,
	breedId: null,
	customBreedName: "",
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

function getTodayIsoDate(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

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
	customBreedName: z.string(),
	sex: petSexSchema,
	reproductiveStatus: reproductiveStatusSchema,
	birthDateIsEstimated: z.boolean(),
	dateOfBirth: z
		.string()
		.trim()
		.refine(
			(val) => {
				if (!val) return true;
				const parsedDate = z.iso.date().safeParse(val);
				if (!parsedDate.success) return false;
				return val <= getTodayIsoDate();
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
				return Number.isFinite(num) && num > 0 && num < 500;
			},
			{
				message:
					"น้ำหนักต้องเป็นตัวเลขมากกว่า 0 และน้อยกว่า 500 กก. (ทศนิยมไม่เกิน 3 ตำแหน่ง)",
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
	temperament: temperamentAlertSchema,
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
		defaultAddress: owner.defaultAddress,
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
	const rawDefault = owner.addresses.billing?.isDefault
		? owner.addresses.billing
		: owner.addresses.residential;

	const defaultAddress =
		rawDefault && rawDefault.addressId !== null
			? {
					addressId: rawDefault.addressId,
					addressLine: rawDefault.addressLine,
					subdistrict: rawDefault.subdistrict,
					district: rawDefault.district,
					province: rawDefault.province,
					postalCode: rawDefault.postalCode,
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
		defaultAddress,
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
		customBreedName: pet.customBreedName,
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
