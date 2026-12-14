import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePetStatusFn } from "#/server-functions/pets/update-pet-status.fn";
import type { PatchPetStatusInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function useUpdatePetStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: PatchPetStatusInput) =>
			updatePetStatusFn({ data: input }),
		meta: {
			successToast: "อัปเดตสถานะสัตว์เลี้ยงเรียบร้อยแล้ว",
		},
		onSuccess: async (_data, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
				queryClient.invalidateQueries({
					queryKey: petsKeys.detail(variables.petId),
					exact: true,
				}),
			]);
		},
	});
}
