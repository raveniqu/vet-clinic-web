import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateServiceCategoryFn } from "#/server-functions/core/update-service-category.fn";
import type { UpdateServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import { updateServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useUpdateServiceCategoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServiceCategoryInput) =>
			updateServiceCategoryFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed = updateServiceCategoryInputSchema.safeParse(variables);
				return parsed.success
					? `บันทึกการแก้ไขหมวดบริการ "${parsed.data.categoryName}" แล้ว`
					: "บันทึกการแก้ไขหมวดบริการเรียบร้อยแล้ว";
			},
		},
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: coreKeys.serviceCategories(),
				}),
				queryClient.invalidateQueries({
					queryKey: coreKeys.serviceCatalogs(),
				}),
			]);
		},
	});
}
