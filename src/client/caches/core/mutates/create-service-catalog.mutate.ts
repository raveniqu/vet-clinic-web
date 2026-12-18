import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateServiceCatalogInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { createCoreServiceCatalog } from "../mocks/core.mock-store";

export function useCreateServiceCatalogMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateServiceCatalogInput) =>
			createCoreServiceCatalog(input),
		meta: {
			successToast: (data) => {
				const created = data as ServiceCatalogItemDto;
				return created.status === "DRAFT"
					? `บันทึกร่างบริการ "${created.serviceName}" แล้ว`
					: `เพิ่มรายการบริการ "${created.serviceName}" แล้ว`;
			},
		},
		onSuccess: async (created) => {
			queryClient.setQueryData<readonly ServiceCatalogItemDto[]>(
				coreKeys.serviceCatalogs(),
				(prev) => (prev ? [...prev, created] : [created]),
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
