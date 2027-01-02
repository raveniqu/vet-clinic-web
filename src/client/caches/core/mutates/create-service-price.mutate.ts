import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createServicePriceFn } from "#/server-functions/core/create-service-price.fn";
import type { CreateServicePriceInput } from "#/shared/schemas/core/core-inputs.schema";
import { createServicePriceInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useCreateServicePriceMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateServicePriceInput) =>
			createServicePriceFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed = createServicePriceInputSchema.safeParse(variables);
				if (!parsed.success) {
					return "บันทึกราคาบริการเรียบร้อยแล้ว";
				}
				return parsed.data.status === "DRAFT"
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
