import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
	SERVICE_DISPLAY_ORDER_MAX,
	SERVICE_DISPLAY_ORDER_STEP,
} from "#/shared/schemas/core/core-enums.schema";
import type { ReorderServiceCategoriesInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { reorderCoreServiceCategories } from "../mocks/core.mock-store";

function applyOptimisticCategoryOrder(
	categories: readonly ServiceCategoryDto[],
	input: ReorderServiceCategoriesInput,
): ServiceCategoryDto[] {
	const orderedSet = new Set(input.orderedCategoryIds);
	const remainingSiblings = categories
		.filter(
			(cat) =>
				cat.parentCategoryId === input.parentCategoryId &&
				!orderedSet.has(cat.serviceCategoryId),
		)
		.sort((a, b) => {
			if (a.displayOrder !== b.displayOrder) {
				return a.displayOrder - b.displayOrder;
			}
			return a.serviceCategoryId - b.serviceCategoryId;
		});

	const nextDisplayOrderById = new Map<number, number>();
	const combinedSiblingIds = [
		...input.orderedCategoryIds,
		...remainingSiblings.map((cat) => cat.serviceCategoryId),
	];
	for (let index = 0; index < combinedSiblingIds.length; index += 1) {
		nextDisplayOrderById.set(
			combinedSiblingIds[index],
			Math.min(
				(index + 1) * SERVICE_DISPLAY_ORDER_STEP,
				SERVICE_DISPLAY_ORDER_MAX,
			),
		);
	}

	return categories.map((cat) => {
		const nextOrder = nextDisplayOrderById.get(cat.serviceCategoryId);
		if (nextOrder === undefined) return cat;
		return {
			...cat,
			displayOrder: nextOrder,
		};
	});
}

export function useReorderServiceCategoriesMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ReorderServiceCategoriesInput) =>
			reorderCoreServiceCategories(input),
		meta: {
			successToast: "จัดลำดับหมวดหมู่บริการแล้ว",
		},
		onMutate: async (input) => {
			await queryClient.cancelQueries({
				queryKey: coreKeys.serviceCategories(),
			});
			const previousCategories = queryClient.getQueryData<ServiceCategoryDto[]>(
				coreKeys.serviceCategories(),
			);
			if (previousCategories) {
				queryClient.setQueryData<ServiceCategoryDto[]>(
					coreKeys.serviceCategories(),
					applyOptimisticCategoryOrder(previousCategories, input),
				);
			}
			return { previousCategories };
		},
		onError: (_error, _input, context) => {
			if (context?.previousCategories) {
				queryClient.setQueryData<ServiceCategoryDto[]>(
					coreKeys.serviceCategories(),
					context.previousCategories,
				);
			}
		},
		onSettled: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.serviceCategories(),
			});
		},
	});
}
