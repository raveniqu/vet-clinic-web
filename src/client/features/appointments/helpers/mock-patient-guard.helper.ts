const SYNTHETIC_OWNER_CODE_PREFIXES = [
	"OWN-202612-AA",
	"OWN-202612-WK",
	"OWN-202612-EM",
] as const;

const SYNTHETIC_PET_CODE_PREFIXES = [
	"PET-202612-AA",
	"PET-202612-WK",
	"PET-202612-EM",
] as const;

const SYNTHETIC_OWNER_ID_FLOOR = 9000;
const SYNTHETIC_PET_ID_FLOOR = 9100;

export function isSyntheticMockOwner(params: {
	ownerId?: number | null;
	ownerCode?: string | null;
}): boolean {
	const ownerCode = params.ownerCode?.trim() ?? "";
	if (
		SYNTHETIC_OWNER_CODE_PREFIXES.some((prefix) => ownerCode.startsWith(prefix))
	) {
		return true;
	}
	return (
		typeof params.ownerId === "number" &&
		params.ownerId >= SYNTHETIC_OWNER_ID_FLOOR
	);
}

export function isSyntheticMockPet(params: {
	petId?: number | null;
	petCode?: string | null;
}): boolean {
	const petCode = params.petCode?.trim() ?? "";
	if (
		SYNTHETIC_PET_CODE_PREFIXES.some((prefix) => petCode.startsWith(prefix))
	) {
		return true;
	}
	return (
		typeof params.petId === "number" && params.petId >= SYNTHETIC_PET_ID_FLOOR
	);
}
