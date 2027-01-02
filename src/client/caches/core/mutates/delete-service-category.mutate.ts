import { useMutation, useQueryClient } from "@tanstack/react-query";
import { findServiceCategoryInTree } from "#/client/shared/helpers/service-category-tree.helper";
import { deleteServiceCategoryFn } from "#/server-functions/core/delete-service-category.fn";
import type { DeleteServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import { deleteServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryTreeNodeDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";

export function useDeleteServiceCategoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: DeleteServiceCategoryInput) =>
			deleteServiceCategoryFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed = deleteServiceCategoryInputSchema.safeParse(variables);
				if (!parsed.success) {
					return "ลบหมวดบริการเรียบร้อยแล้ว";
				}
				const cachedTree = queryClient.getQueryData<
					readonly ServiceCategoryTreeNodeDto[]
				>(coreKeys.serviceCategories());
				const matched = cachedTree
					? findServiceCategoryInTree(cachedTree, parsed.data.serviceCategoryId)
					: null;
				return matched
					? `ลบหมวดบริการ "${matched.categoryName}" แล้ว`
					: "ลบหมวดบริการเรียบร้อยแล้ว";
			},
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.serviceCategories(),
			});
		},
	});
}
