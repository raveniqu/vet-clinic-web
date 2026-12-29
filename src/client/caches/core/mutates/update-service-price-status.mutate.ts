import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateServicePriceStatusFn } from "#/server-functions/core/update-service-price-status.fn";
import type { UpdateServicePriceStatusInput } from "#/shared/schemas/core/core-inputs.schema";
import { updateServicePriceStatusInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useUpdateServicePriceStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServicePriceStatusInput) =>
			updateServicePriceStatusFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed = updateServicePriceStatusInputSchema.safeParse(variables);
				if (!parsed.success) {
					return "อัปเดตสถานะราคาเรียบร้อยแล้ว";
				}
				switch (parsed.data.status) {
					case "ACTIVE":
						return "เปิดใช้งานรายการราคาเรียบร้อยแล้ว";
					case "ENDED":
						return "ปิดช่วงใช้งานรายการราคาเรียบร้อยแล้ว";
					case "CANCELLED":
						return "ยกเลิกรายการราคาเรียบร้อยแล้ว";
				}
			},
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.servicePrices(),
			});
		},
	});
}
