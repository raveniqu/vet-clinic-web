import { useParams } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import type {
	PetOwnerSnapshot,
	PetSex,
	PetStatus,
	ReproductiveStatus,
	SpeciesGroup,
	TemperamentAlert,
} from "#/client/features/pets/models/pet-form.model";

export type PetSexDto = PetSex;
export type PetReproductiveStatusDto = ReproductiveStatus;
export type PetTemperamentDto = TemperamentAlert;
export type PetStatusDto = PetStatus;
export type PetOwnerSummaryMock = PetOwnerSnapshot;

export interface PetGeneralInfoMock {
	petId: number;
	petCode: string;
	petName: string;
	species: {
		speciesId: number;
		code: string;
		name: string;
		nameTh: string;
		group: SpeciesGroup;
		isCustom?: boolean;
	};
	breed: {
		breedId: number | null;
		breedName: string;
		isCustom: boolean;
	};
	sex: PetSexDto;
	reproductiveStatus: PetReproductiveStatusDto;
	dateOfBirth: string | null;
	birthDateIsEstimated: boolean;
	color: string | null;
	initialWeightKg: number | null;
	currentWeightKg: number | null;
	microchipNumber: string | null;
	temperament: PetTemperamentDto;
	status: PetStatusDto;
	owner: PetOwnerSummaryMock;
	createdAt: string;
	updatedAt: string;
}

export interface UpdatePetMockInput {
	petName: string;
	species: PetGeneralInfoMock["species"];
	breed: PetGeneralInfoMock["breed"];
	sex: PetSexDto;
	reproductiveStatus: PetReproductiveStatusDto;
	dateOfBirth: string | null;
	birthDateIsEstimated: boolean;
	color: string | null;
	microchipNumber: string | null;
	temperament: PetTemperamentDto;
	owner?: PetOwnerSummaryMock | null;
}

const INITIAL_GENERAL_INFO_BY_PET_ID: Record<string, PetGeneralInfoMock> = {
	"1": {
		petId: 1,
		petCode: "PET-202611-KA0001",
		petName: "มอคค่า",
		species: {
			speciesId: 1,
			code: "CANINE",
			name: "Dog",
			nameTh: "สุนัข",
			group: "CANINE",
		},
		breed: {
			breedId: 109,
			breedName: "บีเกิ้ล",
			isCustom: false,
		},
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2023-05-14",
		birthDateIsEstimated: false,
		color: "สามสี (ดำ-น้ำตาล-ขาว) จุดขาวปลายหาง",
		initialWeightKg: 10.8,
		currentWeightKg: 11.4,
		microchipNumber: "900115000482910",
		temperament: "NERVOUS",
		status: "ACTIVE",
		owner: {
			ownerId: 1,
			ownerCode: "OWN-202611-ZW0001",
			ownerType: "INDIVIDUAL",
			prefix: "MR",
			firstName: "เอกนิติ",
			lastName: "เลี้ยงหมา",
			phoneNumber: "0921874669",
			lineId: "a.line",
			email: "qatest001@example.com",
			defaultAddress: {
				addressId: 1,
				addressLine: "88/12 ซอยสุขุมวิท 55",
				subdistrict: "คลองตันเหนือ",
				district: "วัฒนา",
				province: "กรุงเทพมหานคร",
				postalCode: "10110",
			},
		},
		createdAt: "2025-11-20T19:12:00+07:00",
		updatedAt: "2026-11-19T14:20:00+07:00",
	},
	"2": {
		petId: 2,
		petCode: "PET-202611-BM0002",
		petName: "ส้มจี๊ด",
		species: {
			speciesId: 2,
			code: "FELINE",
			name: "Cat",
			nameTh: "แมว",
			group: "FELINE",
		},
		breed: {
			breedId: 201,
			breedName: "พันธุ์ผสม / แมวไทยขนสั้น",
			isCustom: false,
		},
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2024-03-01",
		birthDateIsEstimated: true,
		color: "ส้มลายเสือ (Ginger Tabby) ถุงเท้าขาว 4 ข้าง",
		initialWeightKg: 4.2,
		currentWeightKg: 4.2,
		microchipNumber: null,
		temperament: "DOCILE",
		status: "ACTIVE",
		owner: {
			ownerId: 2,
			ownerCode: "OWN-202611-PL0002",
			ownerType: "INDIVIDUAL",
			prefix: "MS",
			firstName: "ภัทรวดี",
			lastName: "เลี้ยงแมว",
			phoneNumber: "0915454904",
			lineId: null,
			email: null,
			defaultAddress: {
				addressId: 2,
				addressLine: "120/8 หมู่ 4 ถนนเพชรเกษม",
				subdistrict: "หนองค้างพลู",
				district: "หนองแขม",
				province: "กรุงเทพมหานคร",
				postalCode: "10160",
			},
		},
		createdAt: "2026-11-30T10:05:00+07:00",
		updatedAt: "2026-11-30T10:05:00+07:00",
	},
	"3": {
		petId: 3,
		petCode: "PET-202611-CR0003",
		petName: "ลัคกี้",
		species: {
			speciesId: 1,
			code: "CANINE",
			name: "Dog",
			nameTh: "สุนัข",
			group: "CANINE",
		},
		breed: {
			breedId: 103,
			breedName: "โกลเด้น รีทรีฟเวอร์",
			isCustom: false,
		},
		sex: "FEMALE",
		reproductiveStatus: "INTACT",
		dateOfBirth: "2021-08-22",
		birthDateIsEstimated: false,
		color: "สีทองครีม (Golden Cream) แผลเป็นเหนือคิ้วซ้าย",
		initialWeightKg: 29.6,
		currentWeightKg: 29.6,
		microchipNumber: "900118000912345",
		temperament: "DOCILE",
		status: "DECEASED",
		owner: {
			ownerId: 3,
			ownerCode: "OWN-202611-RT0003",
			ownerType: "INDIVIDUAL",
			prefix: "MRS",
			firstName: "กัญญาณัฐ",
			lastName: "ใจดีมีสุข",
			phoneNumber: "0819342218",
			lineId: "kanyanat.pet",
			email: "qatest003@example.com",
			defaultAddress: {
				addressId: 3,
				addressLine: "45/19 หมู่บ้านพฤกษา ซอยแจ้งวัฒนะ 14",
				subdistrict: "ทุ่งสองห้อง",
				district: "หลักสี่",
				province: "กรุงเทพมหานคร",
				postalCode: "10210",
			},
		},
		createdAt: "2025-09-14T11:15:00+07:00",
		updatedAt: "2026-09-15T16:40:00+07:00",
	},
	"4": {
		petId: 4,
		petCode: "PET-202611-DL0004",
		petName: "ปุยฝ้าย",
		species: {
			speciesId: 3,
			code: "RABBIT",
			name: "Rabbit",
			nameTh: "กระต่าย",
			group: "EXOTIC",
		},
		breed: {
			breedId: 303,
			breedName: "ฮอลแลนด์ ลอป",
			isCustom: false,
		},
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2024-10-12",
		birthDateIsEstimated: false,
		color: "ขาวล้วน (Pure White) หูตกยาว จมูกชมพู",
		initialWeightKg: 1.65,
		currentWeightKg: 1.65,
		microchipNumber: null,
		temperament: "DOCILE",
		status: "ACTIVE",
		owner: {
			ownerId: 5,
			ownerCode: "OWN-202611-KY0005",
			ownerType: "JURISTIC",
			prefix: "NON_PROFIT",
			firstName: "มูลนิธิเพื่อสุนัขและแมวจรจัดแห่งประเทศไทย",
			lastName: null,
			phoneNumber: "0894462991",
			lineId: null,
			email: null,
			defaultAddress: null,
		},
		createdAt: "2026-11-18T13:45:00+07:00",
		updatedAt: "2026-11-18T14:00:00+07:00",
	},
	"5": {
		petId: 5,
		petCode: "PET-202611-FT0005",
		petName: "ชาไทย",
		species: {
			speciesId: 2,
			code: "FELINE",
			name: "Cat",
			nameTh: "แมว",
			group: "FELINE",
		},
		breed: {
			breedId: 203,
			breedName: "บริติช ชอร์ตแฮร์",
			isCustom: false,
		},
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: null,
		birthDateIsEstimated: false,
		color: "ส้มอมน้ำตาล (Cinnamon) ตาสีทองแดง ขนแน่นสั้น",
		initialWeightKg: 5.1,
		currentWeightKg: 5.4,
		microchipNumber: "900115000774123",
		temperament: "NEEDS_MUZZLE",
		status: "LOST",
		owner: {
			ownerId: 4,
			ownerCode: "OWN-202611-VN0004",
			ownerType: "JURISTIC",
			prefix: "COMMERCIAL",
			firstName: "บริษัท สยามเพ็ท จำกัด",
			lastName: null,
			phoneNumber: "0870957124",
			lineId: "c.line",
			email: "qatest004@example.com",
			defaultAddress: null,
		},
		createdAt: "2026-11-21T10:00:00+07:00",
		updatedAt: "2026-11-29T18:30:00+07:00",
	},
};

export function usePetGeneralInfoMock() {
	const { petId } = useParams({ from: "/_private/pets/$petId" });
	const [petsById, setPetsById] = useState<Record<string, PetGeneralInfoMock>>(
		() => INITIAL_GENERAL_INFO_BY_PET_ID,
	);

	const resolvedPetKey = petId in petsById ? petId : "1";
	const pet = petsById[resolvedPetKey];

	const updatePetMock = useCallback(
		(input: UpdatePetMockInput) => {
			const updatedAt = new Date().toISOString();
			setPetsById((prev) => {
				const target = prev[resolvedPetKey];
				if (!target) return prev;
				return {
					...prev,
					[resolvedPetKey]: {
						...target,
						petName: input.petName,
						species: input.species,
						breed: input.breed,
						sex: input.sex,
						reproductiveStatus: input.reproductiveStatus,
						dateOfBirth: input.dateOfBirth,
						birthDateIsEstimated: input.birthDateIsEstimated,
						color: input.color,
						microchipNumber: input.microchipNumber,
						temperament: input.temperament,
						owner: input.owner ?? target.owner,
						updatedAt,
					},
				};
			});
		},
		[resolvedPetKey],
	);

	const updatePetStatusMock = useCallback(
		(nextStatus: PetStatusDto) => {
			const updatedAt = new Date().toISOString();
			setPetsById((prev) => {
				const target = prev[resolvedPetKey];
				if (!target) return prev;
				return {
					...prev,
					[resolvedPetKey]: {
						...target,
						status: nextStatus,
						updatedAt,
					},
				};
			});
		},
		[resolvedPetKey],
	);

	return {
		petId,
		pet,
		updatePetMock,
		updatePetStatusMock,
	};
}
