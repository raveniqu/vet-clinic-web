import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { getPetsQuery } from "#/client/caches/pets/queries/get-pets.query";
import { useOwnerAddPetAction } from "./use-owner-add-pet-action";

export function useOwnerPetsOwned() {
	const { owner, numericOwnerId, handleAddPetForOwner } =
		useOwnerAddPetAction();

	const ownedPetsQuery = useQuery(
		getPetsQuery({
			ownerId: numericOwnerId,
			page: 1,
			limit: 50,
			sort: "id:desc",
		}),
	);

	const retryLoadOwnedPets = useCallback(() => {
		void ownedPetsQuery.refetch();
	}, [ownedPetsQuery]);

	return {
		owner,
		ownedPets: ownedPetsQuery.data?.data ?? [],
		ownedPetsTotal: ownedPetsQuery.data?.totalItems ?? 0,
		isLoadingOwnedPets: ownedPetsQuery.isPending,
		isOwnedPetsError: ownedPetsQuery.isError,
		retryLoadOwnedPets,
		handleAddPetForOwner,
	};
}
