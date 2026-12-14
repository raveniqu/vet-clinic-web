import { useMutation, useQueryClient } from "@tanstack/react-query";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { createPetSpeciesFn } from "#/server-functions/pets/create-pet-species.fn";
import type { CreatePetSpeciesInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function useCreatePetSpeciesMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreatePetSpeciesInput) =>
			createPetSpeciesFn({ data: input }),
		meta: {
			successToast: "เพิ่มชนิดสัตว์ใหม่สำเร็จ",
			errorToast: (error) =>
				parseRpcError(error)?.code === "CONFLICT"
					? "ชนิดสัตว์นี้มีอยู่ในระบบแล้ว กรุณาเลือกจากรายการเดิม"
					: undefined,
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: petsKeys.species() });
		},
	});
}
