import type { ServiceCategory } from "../entities/service-category.entity";

export interface ListServiceCategoriesFilter {
	readonly isActive?: boolean;
}

export interface ReorderServiceCategoriesCommand {
	readonly parentCategoryId: number | null;
	readonly sortedIds: readonly number[];
}

export interface IServiceCategoryRepository {
	findAll(filter?: ListServiceCategoriesFilter): Promise<ServiceCategory[]>;
	create(category: ServiceCategory): Promise<ServiceCategory>;
	update(category: ServiceCategory): Promise<void>;
	reorder(command: ReorderServiceCategoriesCommand): Promise<void>;
}
