import { useSuspenseQuery } from "@tanstack/react-query";
import { notFound, useParams } from "@tanstack/react-router";
import { useCallback } from "react";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import {
	mapOwnerDetailsToSnapshot,
	mapOwnerDetailsToSummary,
} from "#/client/features/pets/models/pet-form.model";

export function useOwnerAddPetAction() {
	const { ownerId: rawOwnerId } = useParams({
		from: "/_private/owners/$ownerId",
	});
	const numericOwnerId = Number(rawOwnerId);

	if (!Number.isInteger(numericOwnerId) || numericOwnerId <= 0) {
		throw notFound();
	}

	const { data: owner } = useSuspenseQuery(getOwnerByIdQuery(numericOwnerId));
	const { openCreate: openCreatePet } = usePetFormContext();

	const handleAddPetForOwner = useCallback(() => {
		openCreatePet({
			initialOwnerSummary: mapOwnerDetailsToSummary(owner),
			initialOwnerDetail: mapOwnerDetailsToSnapshot(owner),
			lockOwner: true,
		});
	}, [openCreatePet, owner]);

	return {
		owner,
		numericOwnerId,
		handleAddPetForOwner,
	};
}
