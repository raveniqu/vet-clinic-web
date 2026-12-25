import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateServicePriceInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { updateCoreServicePrice } from "../mocks/core.mock-store";

export function useUpdateServicePriceMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServicePriceInput) =>
			updateCoreServicePrice(input),
		meta: {
			successToast: (data) => {
				const updated = data as ServicePriceDto;
				return updated.status === "DRAFT"
					? "บันทึกการแก้ไขราคาฉบับร่างเรียบร้อยแล้ว"
					: "บันทึกและเปิดใช้งานราคาเรียบร้อยแล้ว";
			},
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.servicePrices(),
			});
		},
	});
}
