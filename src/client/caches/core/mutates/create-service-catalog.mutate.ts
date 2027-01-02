import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createServiceCatalogFn } from "#/server-functions/core/create-service-catalog.fn";
import type { CreateServiceCatalogInput } from "#/shared/schemas/core/core-inputs.schema";
import { createServiceCatalogInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useCreateServiceCatalogMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateServiceCatalogInput) =>
			createServiceCatalogFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed = createServiceCatalogInputSchema.safeParse(variables);
				if (!parsed.success) {
					return "เพิ่มรายการบริการเรียบร้อยแล้ว";
				}
				return parsed.data.status === "DRAFT"
					? `บันทึกร่างบริการ "${parsed.data.serviceName}" แล้ว`
					: `เพิ่มรายการบริการ "${parsed.data.serviceName}" แล้ว`;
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
