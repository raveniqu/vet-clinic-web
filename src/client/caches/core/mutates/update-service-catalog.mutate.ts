import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateServiceCatalogFn } from "#/server-functions/core/update-service-catalog.fn";
import type { UpdateServiceCatalogInput } from "#/shared/schemas/core/core-inputs.schema";
import { updateServiceCatalogInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useUpdateServiceCatalogMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServiceCatalogInput) =>
			updateServiceCatalogFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed = updateServiceCatalogInputSchema.safeParse(variables);
				return parsed.success
					? `บันทึกการแก้ไขบริการ "${parsed.data.serviceName}" แล้ว`
					: "บันทึกการแก้ไขบริการเรียบร้อยแล้ว";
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
