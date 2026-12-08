import type {
	PetListItem,
	PetListResponse,
	PetsSearchParams,
} from "#/shared/schemas/pets.schema";

export const OWNER_PET_COUNTS_QUERY_PARAMS: PetsSearchParams = {
	page: 1,
	limit: 100,
	sort: "id:desc",
};

export interface OwnerPetCountsSummary {
	readonly countsByOwnerId: ReadonlyMap<number, number>;
	readonly isTruncated: boolean;
}

export function buildOwnerPetCountsSummary(
	response: Pick<PetListResponse, "data" | "totalItems">,
): OwnerPetCountsSummary {
	const counts = new Map<number, number>();
	for (const pet of response.data as readonly PetListItem[]) {
		const ownerId = pet.owner.ownerId;
		counts.set(ownerId, (counts.get(ownerId) ?? 0) + 1);
	}

	return {
		countsByOwnerId: counts,
		isTruncated: response.totalItems > response.data.length,
	};
}
