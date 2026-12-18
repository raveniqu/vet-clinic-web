import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateServicePriceStatusInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { updateCoreServicePriceStatus } from "../mocks/core.mock-store";

export function useUpdateServicePriceStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServicePriceStatusInput) =>
			updateCoreServicePriceStatus(input),
		meta: {
			successToast: (data) => {
				const updated = data as ServicePriceDto;
				switch (updated.status) {
					case "ACTIVE":
						return "เปิดใช้งานรายการราคาเรียบร้อยแล้ว";
					case "EXPIRED":
						return "ปิดช่วงใช้งานรายการราคาเรียบร้อยแล้ว";
					case "CANCELLED":
						return "ยกเลิกรายการราคาเรียบร้อยแล้ว";
					default:
						return "อัปเดตสถานะราคาเรียบร้อยแล้ว";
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
