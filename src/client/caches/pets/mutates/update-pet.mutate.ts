import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ownersKeys } from "#/client/caches/owners/keys";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { updatePetFn } from "#/server-functions/pets/update-pet.fn";
import type { UpdatePetInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function useUpdatePetMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdatePetInput) => updatePetFn({ data: input }),
		meta: {
			successToast: "บันทึกการแก้ไขข้อมูลสัตว์เลี้ยงสำเร็จ",
			errorToast: (error) => {
				const code = parseRpcError(error)?.code;
				return code === "CONFLICT" || code === "UNPROCESSABLE_ENTITY"
					? false
					: undefined;
			},
		},
		onSuccess: async (_data, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: petsKeys.statistics() }),
				queryClient.invalidateQueries({ queryKey: ownersKeys.lists() }),
				queryClient.invalidateQueries({
					queryKey: petsKeys.detail(variables.petId),
					exact: true,
				}),
			]);
		},
	});
}
