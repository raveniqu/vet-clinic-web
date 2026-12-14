import { useMutation, useQueryClient } from "@tanstack/react-query";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { createPetBreedFn } from "#/server-functions/pets/create-pet-breed.fn";
import type { CreatePetBreedInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function useCreatePetBreedMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreatePetBreedInput) =>
			createPetBreedFn({ data: input }),
		meta: {
			successToast: "เพิ่มสายพันธุ์ใหม่สำเร็จ",
			errorToast: (error) =>
				parseRpcError(error)?.code === "CONFLICT"
					? "สายพันธุ์นี้มีอยู่ในชนิดสัตว์นี้แล้ว กรุณาเลือกจากรายการเดิม"
					: undefined,
		},
		onSuccess: async (_data, variables) => {
			await queryClient.invalidateQueries({
				queryKey: petsKeys.breeds(variables.speciesId),
			});
		},
	});
}
