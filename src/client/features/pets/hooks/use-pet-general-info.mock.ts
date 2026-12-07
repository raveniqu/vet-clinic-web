import { useParams } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import type {
	PetDetailResponse,
	PetReproductiveStatusDto,
	PetSexDto,
	PetSpeciesGroupDto,
	PetStatusDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets.schema";

export type {
	PetReproductiveStatusDto,
	PetSexDto,
	PetStatusDto,
	PetTemperamentDto,
};
export type PetGeneralInfoMock = PetDetailResponse;
export type PetOwnerSummaryMock = PetDetailResponse["owner"];

export interface UpdatePetMockInput {
	petName: string;
	speciesId: number;
	speciesCode: string;
	speciesGroup: PetSpeciesGroupDto;
	breedId: number | null;
	breedCode: string | null;
	sex: PetSexDto;
	reproductiveStatus: PetReproductiveStatusDto;
	dateOfBirth: string | null;
	isEstimatedDateOfBirth: boolean;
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
		speciesId: 1,
		speciesCode: "สุนัข",
		speciesGroup: "CANINE",
		breedId: 109,
		breedCode: "บีเกิ้ล",
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2023-05-14",
		isEstimatedDateOfBirth: false,
		color: "สามสี (ดำ-น้ำตาล-ขาว) จุดขาวปลายหาง",
		registrationWeightKg: 10.8,
		latestWeightKg: 11.4,
		microchipNumber: "900115000482910",
		temperament: "NERVOUS",
		status: "ACTIVE",
		initialAllergyHistory:
			"เจ้าของแจ้งว่าเคยคันผิวหนังหลังรับประทานขนมที่มีส่วนผสมของเนื้อไก่",
		initialMedicalHistory:
			"เคยมีประวัติกระเพาะอาหารอักเสบและฉีดวัคซีนประจำปีครบเมื่อปี 2568",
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
			residentialAddress: {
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
		speciesId: 2,
		speciesCode: "แมว",
		speciesGroup: "FELINE",
		breedId: 201,
		breedCode: "พันธุ์ผสม / แมวไทยขนสั้น",
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2024-03-01",
		isEstimatedDateOfBirth: true,
		color: "ส้มลายเสือ (Ginger Tabby) ถุงเท้าขาว 4 ข้าง",
		registrationWeightKg: 4.2,
		latestWeightKg: 4.2,
		microchipNumber: null,
		temperament: "DOCILE",
		status: "ACTIVE",
		initialAllergyHistory: null,
		initialMedicalHistory: null,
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
			residentialAddress: {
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
		speciesId: 1,
		speciesCode: "สุนัข",
		speciesGroup: "CANINE",
		breedId: 103,
		breedCode: "โกลเด้น รีทรีฟเวอร์",
		sex: "FEMALE",
		reproductiveStatus: "INTACT",
		dateOfBirth: "2021-08-22",
		isEstimatedDateOfBirth: false,
		color: "สีทองครีม (Golden Cream) แผลเป็นเหนือคิ้วซ้าย",
		registrationWeightKg: 29.6,
		latestWeightKg: 29.6,
		microchipNumber: "900118000912345",
		temperament: "DOCILE",
		status: "DECEASED",
		initialAllergyHistory: "แพ้ยากลุ่ม NSAIDs (Meloxicam)",
		initialMedicalHistory: "โรคไตเรื้อรังระยะที่ 3 และภาวะลิ้นหัวใจรั่ว",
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
			residentialAddress: {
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
		speciesId: 3,
		speciesCode: "กระต่าย",
		speciesGroup: "EXOTIC",
		breedId: 303,
		breedCode: "ฮอลแลนด์ ลอป",
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2024-10-12",
		isEstimatedDateOfBirth: false,
		color: "ขาวล้วน (Pure White) หูตกยาว จมูกชมพู",
		registrationWeightKg: 1.65,
		latestWeightKg: 1.65,
		microchipNumber: null,
		temperament: "DOCILE",
		status: "ACTIVE",
		initialAllergyHistory: null,
		initialMedicalHistory: null,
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
			residentialAddress: null,
		},
		createdAt: "2026-11-18T13:45:00+07:00",
		updatedAt: "2026-11-18T14:00:00+07:00",
	},
	"5": {
		petId: 5,
		petCode: "PET-202611-FT0005",
		petName: "ชาไทย",
		speciesId: 2,
		speciesCode: "แมว",
		speciesGroup: "FELINE",
		breedId: 203,
		breedCode: "บริติช ชอร์ตแฮร์",
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: null,
		isEstimatedDateOfBirth: false,
		color: "ส้มอมน้ำตาล (Cinnamon) ตาสีทองแดง ขนแน่นสั้น",
		registrationWeightKg: 5.1,
		latestWeightKg: 5.4,
		microchipNumber: "900115000774123",
		temperament: "NEEDS_MUZZLE",
		status: "LOST",
		initialAllergyHistory: null,
		initialMedicalHistory: null,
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
			residentialAddress: null,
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
						speciesId: input.speciesId,
						speciesCode: input.speciesCode,
						speciesGroup: input.speciesGroup,
						breedId: input.breedId,
						breedCode: input.breedCode,
						sex: input.sex,
						reproductiveStatus: input.reproductiveStatus,
						dateOfBirth: input.dateOfBirth,
						isEstimatedDateOfBirth: input.isEstimatedDateOfBirth,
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
