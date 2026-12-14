import { useMutation, useQueryClient } from "@tanstack/react-query";
import { petsKeys } from "#/client/caches/pets/keys";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { updateOwnerFn } from "#/server-functions/owners/update-owner.fn";
import type { UpdateOwnerInput } from "#/shared/schemas/owners/owner-inputs.schema";
import { ownersKeys } from "../keys";

export function useUpdateOwnerMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateOwnerInput) => updateOwnerFn({ data: input }),
		meta: {
			successToast: "บันทึกการแก้ไขเจ้าของสำเร็จ",
			errorToast: (error) => {
				const code = parseRpcError(error)?.code;
				return code === "CONFLICT" || code === "UNPROCESSABLE_ENTITY"
					? false
					: undefined;
			},
		},
		onSuccess: async (_data, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ownersKeys.lists() }),
				queryClient.invalidateQueries({
					queryKey: ownersKeys.detail(variables.ownerId),
					exact: true,
				}),
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
				queryClient.invalidateQueries({
					queryKey: petsKeys.details(),
					predicate: (query) => query.queryKey.length === 3,
				}),
			]);
		},
	});
}
