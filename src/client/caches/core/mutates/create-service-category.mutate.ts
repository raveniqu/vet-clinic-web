import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createServiceCategoryFn } from "#/server-functions/core/create-service-category.fn";
import type { CreateServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import { createServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useCreateServiceCategoryMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateServiceCategoryInput) =>
			createServiceCategoryFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed = createServiceCategoryInputSchema.safeParse(variables);
				return parsed.success
					? `เพิ่มหมวดบริการ "${parsed.data.categoryName}" แล้ว`
					: "เพิ่มหมวดบริการเรียบร้อยแล้ว";
			},
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.serviceCategories(),
			});
		},
	});
}
