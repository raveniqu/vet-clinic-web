import { ValidationDomainError } from "#/server/domain/common/errors";
import { ServiceCategory } from "#/server/domain/core/entities/service-category.entity";
import type {
	IServiceCategoryRepository,
	ListServiceCategoriesFilter,
	ReorderServiceCategoriesCommand,
} from "#/server/domain/core/interfaces/service-category.interface";
import type { ApiClient } from "../http/api-client";
import { assertPositiveIntId } from "../http/post-create-retry";
import type { ServiceCategoryApiItem } from "./service-category-api.schemas";
import {
	createServiceCategoryApiRequestSchema,
	getServiceCategoriesApiResponseSchema,
	reorderServiceCategoriesApiRequestSchema,
	serviceCategoryApiItemSchema,
	updateServiceCategoryApiRequestSchema,
} from "./service-category-api.schemas";

export class ApiServiceCategoryRepository
	implements IServiceCategoryRepository
{
	constructor(private readonly apiClient: ApiClient) {}

	async findAll(
		filter?: ListServiceCategoriesFilter,
	): Promise<ServiceCategory[]> {
		const wire = await this.apiClient.getJson(
			"/api/v1/clinic-settings/service-categories",
			getServiceCategoriesApiResponseSchema,
			{
				query:
					filter?.isActive !== undefined
						? { is_active: filter.isActive ? "true" : "false" }
						: undefined,
			},
		);
		return wire.service_categories.map((item) => this.toEntity(item));
	}

	async create(category: ServiceCategory): Promise<ServiceCategory> {
		if (category.parentCategoryId === null) {
			throw new ValidationDomainError("ต้องระบุหมวดหมู่หลักเมื่อสร้างหมวดบริการย่อย");
		}
		const requestBody = createServiceCategoryApiRequestSchema.parse({
			name: category.categoryName,
			description: category.description,
			parent_category_id: category.parentCategoryId,
			is_active: category.isActive,
		});
		const wire = await this.apiClient.postJson(
			"/api/v1/clinic-settings/service-categories",
			requestBody,
			serviceCategoryApiItemSchema,
			{ includeOrigin: true },
		);
		return this.toEntity(wire);
	}

	async update(category: ServiceCategory): Promise<void> {
		assertPositiveIntId(category.id, "serviceCategoryId");
		const requestBody = updateServiceCategoryApiRequestSchema.parse({
			name: category.categoryName,
			description: category.description,
			parent_category_id: category.parentCategoryId,
			is_active: category.isActive,
		});
		await this.apiClient.putNoContent(
			`/api/v1/clinic-settings/service-categories/${category.id}`,
			requestBody,
			{ includeOrigin: true },
		);
	}

	async reorder(command: ReorderServiceCategoriesCommand): Promise<void> {
		if (command.parentCategoryId !== null) {
			assertPositiveIntId(command.parentCategoryId, "parentCategoryId");
		}
		const requestBody = reorderServiceCategoriesApiRequestSchema.parse({
			parent_category_id: command.parentCategoryId,
			sorted_ids: [...command.sortedIds],
		});
		await this.apiClient.patchNoContent(
			"/api/v1/clinic-settings/service-categories/reorder",
			requestBody,
			{ includeOrigin: true },
		);
	}

	private toEntity(wire: ServiceCategoryApiItem): ServiceCategory {
		return ServiceCategory.reconstitute(wire.id, {
			categoryCode: wire.code,
			categoryName: wire.name,
			description: wire.description,
			parentCategoryId: wire.parent_category_id,
			isCustom: wire.is_custom,
			isActive: wire.is_active,
			displayOrder: wire.display_order,
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
		});
	}
}
