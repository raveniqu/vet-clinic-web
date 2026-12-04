import { useParams } from "@tanstack/react-router";
import type {
	PetSex,
	ReproductiveStatus,
	SpeciesGroup,
} from "#/client/features/pets/models/pet-form.model";
import { formatPetAge } from "#/client/shared/helpers/formatters";

export interface PetListMockItem {
	petId: number;
	petCode: string;
	petName: string;
	speciesCode: string;
	speciesName: string;
	speciesGroup: SpeciesGroup;
	breedName: string;
	dateOfBirth: string;
	birthDateIsEstimated: boolean;
	sex: PetSex;
	reproductiveStatus: ReproductiveStatus;
	initialWeight: number;
	weightUnit: string;
	ownerName: string;
	ownerContact: string;
}

const MOCK_PET_DATA: readonly PetListMockItem[] = [
	{
		petId: 1,
		petCode: "PET-202611-KA0001",
		petName: "มอคค่า",
		speciesCode: "CANINE",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "บีเกิ้ล",
		dateOfBirth: "2023-05-14",
		birthDateIsEstimated: false,
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		initialWeight: 11.4,
		weightUnit: "kg",
		ownerName: "นายอานนท์ กิตติพงษ์",
		ownerContact: "0814529310",
	},
	{
		petId: 2,
		petCode: "PET-202611-BM0002",
		petName: "ส้มจี๊ด",
		speciesCode: "FELINE",
		speciesName: "แมว",
		speciesGroup: "FELINE",
		breedName: "พันธุ์ผสม / แมวไทยขนสั้น",
		dateOfBirth: "2024-03-01",
		birthDateIsEstimated: true,
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		initialWeight: 4.2,
		weightUnit: "kg",
		ownerName: "นางสาวปณิตา แสงทอง",
		ownerContact: "0897634125",
	},
	{
		petId: 3,
		petCode: "PET-202611-CR0003",
		petName: "ลัคกี้",
		speciesCode: "CANINE",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "โกลเด้น รีทรีฟเวอร์",
		dateOfBirth: "2021-08-22",
		birthDateIsEstimated: false,
		sex: "FEMALE",
		reproductiveStatus: "INTACT",
		initialWeight: 29.6,
		weightUnit: "kg",
		ownerName: "นายธนากร เจริญสุข",
		ownerContact: "0923847156",
	},
	{
		petId: 4,
		petCode: "PET-202611-DL0004",
		petName: "ปุยฝ้าย",
		speciesCode: "RABBIT",
		speciesName: "กระต่าย",
		speciesGroup: "EXOTIC",
		breedName: "ฮอลแลนด์ ลอป",
		dateOfBirth: "2024-10-12",
		birthDateIsEstimated: false,
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		initialWeight: 1.65,
		weightUnit: "kg",
		ownerName: "นางสาวนภัสสร พงษ์ไพบูลย์",
		ownerContact: "0639182745",
	},
	{
		petId: 5,
		petCode: "PET-202611-FT0005",
		petName: "ชาไทย",
		speciesCode: "FELINE",
		speciesName: "แมว",
		speciesGroup: "FELINE",
		breedName: "บริติช ชอร์ตแฮร์",
		dateOfBirth: "2022-11-05",
		birthDateIsEstimated: false,
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		initialWeight: 5.4,
		weightUnit: "kg",
		ownerName: "นายวรพจน์ อินทรกำแหง",
		ownerContact: "0865248901",
	},
	{
		petId: 6,
		petCode: "PET-202611-GP0006",
		petName: "ถุงเงิน",
		speciesCode: "CANINE",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "ปอมเมอเรเนียน",
		dateOfBirth: "2020-02-19",
		birthDateIsEstimated: false,
		sex: "MALE",
		reproductiveStatus: "INTACT",
		initialWeight: 2.65,
		weightUnit: "kg",
		ownerName: "นางรัตนาภรณ์ สุขวิวัฒน์",
		ownerContact: "0841937652",
	},
	{
		petId: 7,
		petCode: "PET-202611-HQ0007",
		petName: "ซันนี่",
		speciesCode: "AVIAN",
		speciesName: "นก",
		speciesGroup: "EXOTIC",
		breedName: "ซันคอนัวร์",
		dateOfBirth: "2023-07-01",
		birthDateIsEstimated: true,
		sex: "UNKNOWN",
		reproductiveStatus: "INTACT",
		initialWeight: 0.12,
		weightUnit: "kg",
		ownerName: "นายภาคิน เลิศปัญญา",
		ownerContact: "0958214370",
	},
	{
		petId: 8,
		petCode: "PET-202611-JN0008",
		petName: "เฉาก๊วย",
		speciesCode: "FELINE",
		speciesName: "แมว",
		speciesGroup: "FELINE",
		breedName: "วิเชียรมาศ",
		dateOfBirth: "2025-04-08",
		birthDateIsEstimated: false,
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		initialWeight: 3.85,
		weightUnit: "kg",
		ownerName: "นางสาวกมลชนก ธรรมรักษ์",
		ownerContact: "0876402198",
	},
	{
		petId: 9,
		petCode: "PET-202611-LW0009",
		petName: "สมชาย",
		speciesCode: "TURTLE",
		speciesName: "เต่า",
		speciesGroup: "EXOTIC",
		breedName: "เต่าซูคาต้า",
		dateOfBirth: "2020-09-01",
		birthDateIsEstimated: true,
		sex: "UNKNOWN",
		reproductiveStatus: "INTACT",
		initialWeight: 6.4,
		weightUnit: "kg",
		ownerName: "นายณัฐพล บุญญฤทธิ์",
		ownerContact: "0915378426",
	},
	{
		petId: 10,
		petCode: "PET-202611-MX0010",
		petName: "บราวนี่",
		speciesCode: "CANINE",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "เวลช์ คอร์กี้",
		dateOfBirth: "2022-06-27",
		birthDateIsEstimated: false,
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		initialWeight: 12.1,
		weightUnit: "kg",
		ownerName: "นางสาวพิชญาภา รัตนากร",
		ownerContact: "0647852391",
	},
];

export function usePetsDataMock() {
	const petsDataMock = MOCK_PET_DATA;
	return {
		petsDataMock,
	};
}

function formatPetSexLabel(sex: string): string {
	switch (sex) {
		case "MALE":
			return "ผู้";
		case "FEMALE":
			return "เมีย";
		default:
			return "ไม่ทราบ";
	}
}

export function usePetDetailsHeaderMock() {
	const { petId } = useParams({ from: "/_private/pets/$petId" });
	const numericId = Number(petId);
	const pet =
		MOCK_PET_DATA.find((item) => item.petId === numericId) ?? MOCK_PET_DATA[0];

	const isDeceased = pet.petId === 3;

	return {
		petName: pet.petName,
		speciesName: pet.speciesName,
		breedName: pet.breedName,
		sexLabel: formatPetSexLabel(pet.sex),
		weightLabel: `${pet.initialWeight} ${pet.weightUnit}`,
		ageLabel: formatPetAge(pet.dateOfBirth, pet.birthDateIsEstimated),
		reproductiveStatus: pet.reproductiveStatus,
		isDeceased,
	};
}
