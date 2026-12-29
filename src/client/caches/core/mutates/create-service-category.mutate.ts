import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createServiceCategoryFn } from "#/server-functions/core/create-service-category.fn";
import type { CreateServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { serviceCategorySchema } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";

export function useCreateServiceCategoryMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateServiceCategoryInput) =>
			createServiceCategoryFn({ data: input }),
		meta: {
			successToast: (data) => {
				const parsed = serviceCategorySchema.safeParse(data);
				return parsed.success
					? `เพิ่มหมวดบริการ "${parsed.data.categoryName}" แล้ว`
					: "เพิ่มหมวดบริการเรียบร้อยแล้ว";
			},
		},
		onSuccess: async (created) => {
			queryClient.setQueryData<readonly ServiceCategoryDto[]>(
				coreKeys.serviceCategories(),
				(prev) => (prev ? [...prev, created] : [created]),
			);
			await queryClient.invalidateQueries({
				queryKey: coreKeys.serviceCategories(),
			});
		},
	});
}
