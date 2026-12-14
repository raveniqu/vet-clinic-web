import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ownersKeys } from "#/client/caches/owners/keys";
import { deletePetFn } from "#/server-functions/pets/delete-pet.fn";
import type { PetIdParam } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function useDeletePetMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: PetIdParam) => deletePetFn({ data: input }),
		meta: {
			successToast: "ลบข้อมูลสัตว์เลี้ยงเรียบร้อยแล้ว",
		},
		onSuccess: async (_data, variables) => {
			const detailKey = petsKeys.detail(variables.petId);
			const weightsKey = petsKeys.weights(variables.petId);
			await Promise.all([
				queryClient.cancelQueries({ queryKey: detailKey }),
				queryClient.cancelQueries({ queryKey: weightsKey }),
			]);
			queryClient.removeQueries({
				queryKey: detailKey,
				exact: true,
				type: "inactive",
			});
			queryClient.removeQueries({
				queryKey: weightsKey,
				exact: true,
				type: "inactive",
			});
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: detailKey,
					exact: true,
					refetchType: "none",
				}),
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: petsKeys.statistics() }),
				queryClient.invalidateQueries({ queryKey: ownersKeys.lists() }),
			]);
		},
	});
}
