import type { PetListItem } from "#/shared/schemas/pets.schema";

export type PetSearchResultMockItem = Pick<
	PetListItem,
	"petId" | "petCode" | "petName" | "speciesCode" | "breedCode" | "owner"
>;

const MOCK_PET_SEARCH_RESULT: readonly PetSearchResultMockItem[] = [
	{
		petId: 1,
		petCode: "PET-202611-KA0001",
		petName: "มอคค่า",
		speciesCode: "สุนัข",
		breedCode: "บีเกิ้ล",
		owner: {
			ownerId: 1,
			prefix: "MR",
			firstName: "จอห์น",
			lastName: "เดนเวอร์",
			phoneNumber: "0921874669",
		},
	},
	{
		petId: 2,
		petCode: "PET-202611-BM0002",
		petName: "ปีโป้",
		speciesCode: "แมว",
		breedCode: "โดเมสติก ชอร์ตแฮร์",
		owner: {
			ownerId: 2,
			prefix: "MS",
			firstName: "เมแกน",
			lastName: "ฟ็อกซ์",
			phoneNumber: "0915454904",
		},
	},
	{
		petId: 3,
		petCode: "PET-202611-CR0003",
		petName: "เลโอ",
		speciesCode: "งู",
		breedCode: "งูหลามพม่า",
		owner: {
			ownerId: 3,
			prefix: "COMMERCIAL",
			firstName: "บจก. เมืองทอง โชติช่วง",
			lastName: null,
			phoneNumber: "0819342218",
		},
	},
];

export function usePetSearchResultsMock() {
	const petSearchResultsMock = MOCK_PET_SEARCH_RESULT;
	return {
		petSearchResultsMock,
	};
}
