import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { createCoreServiceCategory } from "../mocks/core.mock-store";

export function useCreateServiceCategoryMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateServiceCategoryInput) =>
			createCoreServiceCategory(input),
		meta: {
			successToast: (data) => {
				const created = data as ServiceCategoryDto;
				return `เพิ่มหมวดบริการ "${created.categoryName}" แล้ว`;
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
