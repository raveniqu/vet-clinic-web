const MOCK_PET_SEARCH_RESULT = [
  {
    petId: 1,
    petCode: "PET-202611-KA0001",
    petName: "มอคค่า",
    speciesGroup: "CANINE",
    speciesName: "สนัข",
    breedName: "บีเกิล",
    petAvatar: "https://images.unsplash.com/photo-1543466835-00a7907e9de1",
    ownerName: "คุณ จอห์น เดนเวอร์",
    ownerType: "INDIVIDUAL"
  },
  {
    petId: 2,
    petCode: "PET-202611-BM0002",
    petName: "ปีโป้",
    speciesGroup: "FELINE",
    speciesName: "แมว",
    breedName: "โดเมสติก ชอร์ตแฮ",
    petAvatar: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba",
    ownerName: "คุณ เมแกน ฟ็อกซ์",
    ownerType: "INDIVIDUAL"
  },
  {
    petId: 3,
    petCode: "PET-202611-CR0003",
    petName: "เลโอ",
    speciesGroup: "EXOTIC",
    speciesName: "งูหลาม",
    breedName: "พม่า",
    petAvatar: "",
    ownerName: "บจก. เมืองทอง โชติช่วง",
    ownerType: "JURISTIC"
  },
]

export function usePetSearchResultsMock() {
  const petSearchResultsMock = MOCK_PET_SEARCH_RESULT;
  return {
    petSearchResultsMock,
  }
}