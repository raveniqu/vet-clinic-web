import { useMutation, useQueryClient } from "@tanstack/react-query";
import { recordPetWeightFn } from "#/server-functions/pets/record-pet-weight.fn";
import type { RecordPetWeightInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function useRecordPetWeightMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RecordPetWeightInput) =>
			recordPetWeightFn({ data: input }),
		meta: {
			successToast: "บันทึกน้ำหนักเรียบร้อยแล้ว",
		},
		onSuccess: async (_data, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: petsKeys.weights(variables.petId),
					exact: true,
				}),
				queryClient.invalidateQueries({
					queryKey: petsKeys.detail(variables.petId),
					exact: true,
				}),
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
			]);
		},
	});
}
