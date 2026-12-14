import { useMutation, useQueryClient } from "@tanstack/react-query";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { registerOwnerFn } from "#/server-functions/owners/register-owner.fn";
import type { RegisterOwnerInput } from "#/shared/schemas/owners/owner-inputs.schema";
import { ownersKeys } from "../keys";

export function useRegisterOwnerMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: RegisterOwnerInput) => registerOwnerFn({ data: input }),
		meta: {
			successToast: "เพิ่มเจ้าของใหม่สำเร็จ",
			errorToast: (error) => {
				const code = parseRpcError(error)?.code;
				return code === "CONFLICT" || code === "UNPROCESSABLE_ENTITY"
					? false
					: undefined;
			},
		},
		onSuccess: async (createdOwner) => {
			queryClient.setQueryData(
				ownersKeys.detail(createdOwner.ownerId),
				createdOwner,
			);
			await queryClient.invalidateQueries({ queryKey: ownersKeys.lists() });
		},
	});
}
