import { useCallback } from "react";
import { usePetDeleteContext } from "../contexts/pet-delete.context";
import { usePetFormContext } from "../contexts/pet-form.context";
import { usePetRow } from "../contexts/pet-row.context";

/** Component hook encapsulating row-level navigation, edit, and delete actions for a pet. */
export function usePetRowActions() {
	const pet = usePetRow();
	const { openEdit } = usePetFormContext();
	const { requestDelete } = usePetDeleteContext();

	const petIdParam = pet.petId.toString();
	const canEdit = pet.status !== "DECEASED";

	const handleEdit = useCallback(() => {
		if (!canEdit) return;
		openEdit(pet.petId);
	}, [canEdit, openEdit, pet.petId]);

	const handleDelete = useCallback(() => {
		requestDelete({
			petId: pet.petId,
			petName: pet.petName,
			petCode: pet.petCode,
		});
	}, [pet.petCode, pet.petId, pet.petName, requestDelete]);

	return {
		pet,
		petIdParam,
		canEdit,
		handleEdit,
		handleDelete,
	};
}
