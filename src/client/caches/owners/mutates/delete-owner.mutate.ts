import { useMutation, useQueryClient } from "@tanstack/react-query";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { deleteOwnerFn } from "#/server-functions/owners/delete-owner.fn";
import type { DeleteOwnerInput } from "#/shared/schemas/owners/owner-inputs.schema";
import { ownersKeys } from "../keys";

export function useDeleteOwnerMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: DeleteOwnerInput) => deleteOwnerFn({ data: input }),
		meta: {
			successToast: "ลบข้อมูลเจ้าของสัตว์เรียบร้อยแล้ว",
			errorToast: (error) =>
				parseRpcError(error)?.code === "CONFLICT"
					? "ไม่สามารถลบเจ้าของที่ยังมีสัตว์เลี้ยงอยู่ในระบบได้ กรุณาลบหรือโอนย้ายสัตว์เลี้ยงออกก่อน"
					: undefined,
		},
		onSuccess: async (_data, variables) => {
			const detailKey = ownersKeys.detail(variables.ownerId);
			await queryClient.cancelQueries({ queryKey: detailKey });
			queryClient.removeQueries({
				queryKey: detailKey,
				exact: true,
				type: "inactive",
			});
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: detailKey,
					exact: true,
					refetchType: "none",
				}),
				queryClient.invalidateQueries({ queryKey: ownersKeys.lists() }),
			]);
		},
	});
}
