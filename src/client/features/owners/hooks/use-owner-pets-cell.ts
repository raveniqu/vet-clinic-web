import { useCallback, useMemo } from "react";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import {
	mapOwnerListItemToSnapshot,
	mapOwnerListItemToSummary,
} from "#/client/features/pets/models/pet-form.model";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import { useOwnerRow } from "../contexts/owner-row.context";
import { useOwnersPetCounts } from "./use-owners-pet-counts";

export function useOwnerPetsCell() {
	const owner = useOwnerRow();
	const { isPending, isError, isTruncated, getOwnerPetCount } =
		useOwnersPetCounts();
	const { openCreate } = usePetFormContext();

	const displayName = useMemo(() => getOwnerDisplayName(owner), [owner]);
	const petCount = getOwnerPetCount(owner.ownerId);

	const handleAddPet = useCallback(() => {
		openCreate({
			initialOwnerSummary: mapOwnerListItemToSummary(owner),
			initialOwnerDetail: mapOwnerListItemToSnapshot(owner),
			lockOwner: true,
		});
	}, [openCreate, owner]);

	return {
		ownerId: owner.ownerId,
		displayName,
		petCount,
		isPending,
		isError,
		isTruncated,
		handleAddPet,
	};
}
