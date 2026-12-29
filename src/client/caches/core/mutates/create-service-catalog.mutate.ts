import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createServiceCatalogFn } from "#/server-functions/core/create-service-catalog.fn";
import type { CreateServiceCatalogInput } from "#/shared/schemas/core/core-inputs.schema";
import type {
	ServiceCatalogItemDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import { createdServiceCatalogResponseSchema } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";

export function useCreateServiceCatalogMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateServiceCatalogInput) =>
			createServiceCatalogFn({ data: input }),
		meta: {
			successToast: (data) => {
				const parsed = createdServiceCatalogResponseSchema.safeParse(data);
				if (!parsed.success) {
					return "เพิ่มรายการบริการเรียบร้อยแล้ว";
				}
				return parsed.data.status === "DRAFT"
					? `บันทึกร่างบริการ "${parsed.data.serviceName}" แล้ว`
					: `เพิ่มรายการบริการ "${parsed.data.serviceName}" แล้ว`;
			},
		},
		onSuccess: async (created) => {
			const { initialPrice, ...catalog } = created;
			queryClient.setQueryData<readonly ServiceCatalogItemDto[]>(
				coreKeys.serviceCatalogs(),
				(prev) => (prev ? [...prev, catalog] : [catalog]),
			);
			queryClient.setQueryData<readonly ServicePriceDto[]>(
				coreKeys.servicePrices(),
				(prev) => (prev ? [initialPrice, ...prev] : [initialPrice]),
			);
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: coreKeys.serviceCatalogs(),
				}),
				queryClient.invalidateQueries({
					queryKey: coreKeys.servicePrices(),
				}),
			]);
		},
	});
}
