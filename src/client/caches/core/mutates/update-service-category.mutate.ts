import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { updateCoreServiceCategory } from "../mocks/core.mock-store";

export function useUpdateServiceCategoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateServiceCategoryInput) =>
			updateCoreServiceCategory(input),
		meta: {
			successToast: (data) => {
				const updated = data as ServiceCategoryDto;
				return `บันทึกการแก้ไขหมวดบริการ "${updated.categoryName}" แล้ว`;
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
