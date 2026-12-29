import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateServicePriceFn } from "#/server-functions/core/update-service-price.fn";
import type { UpdateServicePriceInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useUpdateServicePriceMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServicePriceInput) =>
			updateServicePriceFn({ data: input }),
		meta: {
			successToast: "บันทึกการแก้ไขราคาฉบับร่างเรียบร้อยแล้ว",
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.servicePrices(),
			});
		},
	});
}
