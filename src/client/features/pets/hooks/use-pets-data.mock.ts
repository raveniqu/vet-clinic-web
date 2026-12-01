import { useParams } from "@tanstack/react-router";
import { formatPetAge } from "#/client/shared/helpers/formatters";

const MOCK_PET_DATA = [
	{
		petId: 1,
		petCode: "PET-20261130-0001",
		petName: "มอคค่า",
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
		photo: "https://plus.unsplash.com/premium_photo-1723709014135-117b062f130c",
	},
	{
		petId: 2,
		petCode: "PET-20261130-0002",
		petName: "ส้มจี๊ด",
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
		photo: "https://images.unsplash.com/photo-1609284568429-b73c7ea66d71",
	},
	{
		petId: 3,
		petCode: "PET-20261130-0003",
		petName: "ลัคกี้",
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
		photo: "https://plus.unsplash.com/premium_photo-1661951641996-3685492b78ed",
	},
	{
		petId: 4,
		petCode: "PET-20261130-0004",
		petName: "ปุยฝ้าย",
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
		photo: "",
	},
	{
		petId: 5,
		petCode: "PET-20261130-0005",
		petName: "ชาไทย",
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
		photo: "https://images.unsplash.com/photo-1629624467541-f73ef8f12df2",
	},
	{
		petId: 6,
		petCode: "PET-20261130-0006",
		petName: "ถุงเงิน",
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
		petCode: "PET-20261130-0007",
		petName: "ซันนี่",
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
		petCode: "PET-20261130-0008",
		petName: "เฉาก๊วย",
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
		petCode: "PET-20261130-0009",
		petName: "สมชาย",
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
		petCode: "PET-20261130-0010",
		petName: "บราวนี่",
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
