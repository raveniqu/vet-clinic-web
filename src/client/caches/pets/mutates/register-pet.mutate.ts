import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ownersKeys } from "#/client/caches/owners/keys";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { registerPetFn } from "#/server-functions/pets/register-pet.fn";
import type { RegisterPetInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function useRegisterPetMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RegisterPetInput) => registerPetFn({ data: input }),
		meta: {
			successToast: "ลงทะเบียนสัตว์เลี้ยงใหม่สำเร็จ",
			errorToast: (error) => {
				const code = parseRpcError(error)?.code;
				return code === "CONFLICT" || code === "UNPROCESSABLE_ENTITY"
					? false
					: undefined;
			},
		},
		onSuccess: async (createdPet) => {
			queryClient.setQueryData(petsKeys.detail(createdPet.petId), createdPet);
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: petsKeys.statistics() }),
				queryClient.invalidateQueries({ queryKey: ownersKeys.lists() }),
				queryClient.invalidateQueries({
					queryKey: ownersKeys.detail(createdPet.owner.ownerId),
					exact: true,
				}),
			]);
		},
	});
}
