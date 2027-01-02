import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reorderServiceCategoriesFn } from "#/server-functions/core/reorder-service-categories.fn";
import {
	SERVICE_DISPLAY_ORDER_MAX,
	SERVICE_DISPLAY_ORDER_STEP,
} from "#/shared/schemas/core/core-enums.schema";
import type { ReorderServiceCategoriesInput } from "#/shared/schemas/core/core-inputs.schema";
import type {
	ServiceCategoryDto,
	ServiceCategoryTreeNodeDto,
} from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";

function sortSiblingsByOrder<T extends ServiceCategoryDto>(
	items: readonly T[],
	sortedIds: readonly number[],
): T[] {
	const orderedSet = new Set(sortedIds);
	const byId = new Map(items.map((item) => [item.serviceCategoryId, item]));
	const ordered: T[] = [];

	for (const id of sortedIds) {
		const matched = byId.get(id);
		if (matched) ordered.push(matched);
	}

	const remaining = items
		.filter((item) => !orderedSet.has(item.serviceCategoryId))
		.sort((a, b) => {
			if (a.displayOrder !== b.displayOrder) {
				return a.displayOrder - b.displayOrder;
			}
			return a.serviceCategoryId - b.serviceCategoryId;
		});

	return [...ordered, ...remaining].map((item, index) => ({
		...item,
		displayOrder: Math.min(
			(index + 1) * SERVICE_DISPLAY_ORDER_STEP,
			SERVICE_DISPLAY_ORDER_MAX,
		),
	}));
}

function applyOptimisticCategoryTreeOrder(
	tree: readonly ServiceCategoryTreeNodeDto[],
	input: ReorderServiceCategoriesInput,
): ServiceCategoryTreeNodeDto[] {
	if (input.parentCategoryId === null) {
		return sortSiblingsByOrder(tree, input.sortedIds);
	}

	return tree.map((root) => {
		if (root.serviceCategoryId !== input.parentCategoryId) {
			return root;
		}
		return {
			...root,
			subcategories: sortSiblingsByOrder(root.subcategories, input.sortedIds),
		};
	});
}

export function useReorderServiceCategoriesMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ReorderServiceCategoriesInput) =>
			reorderServiceCategoriesFn({ data: input }),
		meta: {
			successToast: "จัดลำดับหมวดหมู่บริการแล้ว",
		},
		onMutate: (input) => {
			void queryClient.cancelQueries({
				queryKey: coreKeys.serviceCategories(),
			});
			const previousCategories = queryClient.getQueryData<
				ServiceCategoryTreeNodeDto[]
			>(coreKeys.serviceCategories());
			if (previousCategories) {
				queryClient.setQueryData<ServiceCategoryTreeNodeDto[]>(
					coreKeys.serviceCategories(),
					applyOptimisticCategoryTreeOrder(previousCategories, input),
				);
			}
			return { previousCategories };
		},
		onError: (_error, _input, context) => {
			if (context?.previousCategories) {
				queryClient.setQueryData<ServiceCategoryTreeNodeDto[]>(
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
