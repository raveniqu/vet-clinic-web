import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateServicePriceInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { createCoreServicePrice } from "../mocks/core.mock-store";

export function useCreateServicePriceMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateServicePriceInput) =>
			createCoreServicePrice(input),
		meta: {
			successToast: (data) => {
				const created = data as ServicePriceDto;
				return created.status === "DRAFT"
					? "บันทึกราคาฉบับร่างเรียบร้อยแล้ว"
					: "ตั้งค่าและปรับใช้ราคาใหม่เรียบร้อยแล้ว";
			},
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.servicePrices(),
			});
		},
	});
}
