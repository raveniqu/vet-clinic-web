import type {
	ServiceCategoryDto,
	ServiceCategoryTreeNodeDto,
} from "#/shared/schemas/core/core-responses.schema";

export function flattenServiceCategoryTree(
	tree: readonly ServiceCategoryTreeNodeDto[],
): ServiceCategoryDto[] {
	const result: ServiceCategoryDto[] = [];
	for (const root of tree) {
		const { subcategories, ...rootCategory } = root;
		result.push(rootCategory);
		for (const child of subcategories) {
			result.push(child);
		}
	}
	return result;
}

export function findServiceCategoryInTree(
	tree: readonly ServiceCategoryTreeNodeDto[],
	serviceCategoryId: number,
): ServiceCategoryDto | null {
	for (const root of tree) {
		if (root.serviceCategoryId === serviceCategoryId) {
			const { subcategories: _subcategories, ...rootCategory } = root;
			return rootCategory;
		}
		for (const child of root.subcategories) {
			if (child.serviceCategoryId === serviceCategoryId) {
				return child;
			}
		}
	}
	return null;
}
