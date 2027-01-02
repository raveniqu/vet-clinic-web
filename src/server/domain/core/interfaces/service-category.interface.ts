import type { ServiceCategory } from "../entities/service-category.entity";

export interface ReorderServiceCategoriesCommand {
	readonly parentCategoryId: number | null;
	readonly sortedIds: readonly number[];
}

export interface IServiceCategoryRepository {
	findAll(): Promise<ServiceCategory[]>;
	create(category: ServiceCategory): Promise<number>;
	update(category: ServiceCategory): Promise<void>;
	reorder(command: ReorderServiceCategoriesCommand): Promise<void>;
	delete(serviceCategoryId: number): Promise<void>;
}
