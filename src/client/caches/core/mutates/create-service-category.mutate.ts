import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
	CreateServiceCategoryInput,
	ServiceCategoryDto,
} from "#/shared/schemas/core.schema";
import { createCoreServiceCategory } from "../core.mock-store";
import { coreKeys } from "../keys";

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
