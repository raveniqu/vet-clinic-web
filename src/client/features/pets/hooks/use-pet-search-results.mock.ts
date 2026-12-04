import type { SpeciesGroup } from "#/client/features/pets/models/pet-form.model";
import type { OwnerTypeDto } from "#/shared/schemas/owners.schema";

export interface PetSearchResultMockItem {
	petId: number;
	petCode: string;
	petName: string;
	speciesCode: string;
	speciesGroup: SpeciesGroup;
	speciesName: string;
	breedName: string;
	ownerName: string;
	ownerType: OwnerTypeDto;
}

const MOCK_PET_SEARCH_RESULT: readonly PetSearchResultMockItem[] = [
	{
		petId: 1,
		petCode: "PET-202611-KA0001",
		petName: "มอคค่า",
		speciesCode: "CANINE",
		speciesGroup: "CANINE",
		speciesName: "สุนัข",
		breedName: "บีเกิ้ล",
		ownerName: "คุณ จอห์น เดนเวอร์",
		ownerType: "INDIVIDUAL",
	},
	{
		petId: 2,
		petCode: "PET-202611-BM0002",
		petName: "ปีโป้",
		speciesCode: "FELINE",
		speciesGroup: "FELINE",
		speciesName: "แมว",
		breedName: "โดเมสติก ชอร์ตแฮร์",
		ownerName: "คุณ เมแกน ฟ็อกซ์",
		ownerType: "INDIVIDUAL",
	},
	{
		petId: 3,
		petCode: "PET-202611-CR0003",
		petName: "เลโอ",
		speciesCode: "SNAKE",
		speciesGroup: "EXOTIC",
		speciesName: "งูหลาม",
		breedName: "พม่า",
		ownerName: "บจก. เมืองทอง โชติช่วง",
		ownerType: "JURISTIC",
	},
];

export function usePetSearchResultsMock() {
	const petSearchResultsMock = MOCK_PET_SEARCH_RESULT;
	return {
		petSearchResultsMock,
	};
}
