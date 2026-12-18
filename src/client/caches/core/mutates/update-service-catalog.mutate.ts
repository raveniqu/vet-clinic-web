import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateServiceCatalogInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { updateCoreServiceCatalog } from "../mocks/core.mock-store";

export function useUpdateServiceCatalogMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServiceCatalogInput) =>
			updateCoreServiceCatalog(input),
		meta: {
			successToast: (data) => {
				const updated = data as ServiceCatalogItemDto;
				return `บันทึกการแก้ไขบริการ "${updated.serviceName}" แล้ว`;
			},
		},
		onSuccess: async () => {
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
