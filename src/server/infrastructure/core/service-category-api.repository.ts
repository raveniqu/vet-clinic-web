import { ValidationDomainError } from "#/server/domain/common/errors";
import { ServiceCategory } from "#/server/domain/core/entities/service-category.entity";
import type {
	IServiceCategoryRepository,
	ReorderServiceCategoriesCommand,
} from "#/server/domain/core/interfaces/service-category.interface";
import type { ApiClient } from "../http/api-client";
import { assertPositiveIntId } from "../http/post-create-retry";
import type {
	ServiceCategoryApiItem,
	ServiceCategoryTreeNodeApi,
} from "./service-category-api.schemas";
import {
	createdIdApiResponseSchema,
	createServiceCategoryApiRequestSchema,
	getServiceCategoriesApiResponseSchema,
	reorderServiceCategoriesApiRequestSchema,
	updateServiceCategoryApiRequestSchema,
} from "./service-category-api.schemas";

export class ApiServiceCategoryRepository
	implements IServiceCategoryRepository
{
	constructor(private readonly apiClient: ApiClient) {}

	async findAll(): Promise<ServiceCategory[]> {
		const wire = await this.apiClient.getJson(
			"/api/v1/clinic-settings/service-categories",
			getServiceCategoriesApiResponseSchema,
		);
		return wire.service_categories.map((item) => this.toTreeEntity(item));
	}

	async create(category: ServiceCategory): Promise<number> {
		if (category.parentCategoryId === null) {
			throw new ValidationDomainError("ต้องระบุหมวดหมู่หลักเมื่อสร้างหมวดบริการย่อย");
		}
		const requestBody = createServiceCategoryApiRequestSchema.parse({
			name: category.categoryName,
			description: category.description,
			parent_category_id: category.parentCategoryId,
		});
		const wire = await this.apiClient.postJson(
			"/api/v1/clinic-settings/service-categories",
			requestBody,
			createdIdApiResponseSchema,
			{ includeOrigin: true },
		);
		return wire.id;
	}

	async update(category: ServiceCategory): Promise<void> {
		assertPositiveIntId(category.id, "serviceCategoryId");
		const requestBody = updateServiceCategoryApiRequestSchema.parse({
			name: category.categoryName,
			description: category.description,
			parent_category_id: category.parentCategoryId,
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

	async delete(serviceCategoryId: number): Promise<void> {
		assertPositiveIntId(serviceCategoryId, "serviceCategoryId");
		await this.apiClient.deleteNoContent(
			`/api/v1/clinic-settings/service-categories/${serviceCategoryId}`,
			{ includeOrigin: true },
		);
	}

	private toLeafEntity(wire: ServiceCategoryApiItem): ServiceCategory {
		return ServiceCategory.reconstitute(wire.id, {
			categoryCode: wire.code,
			categoryName: wire.name,
			description: wire.description,
			parentCategoryId: wire.parent_category_id,
			isCustom: wire.is_custom,
			displayOrder: wire.display_order,
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
		});
	}

	private toTreeEntity(wire: ServiceCategoryTreeNodeApi): ServiceCategory {
		return ServiceCategory.reconstitute(wire.id, {
			categoryCode: wire.code,
			categoryName: wire.name,
			description: wire.description,
			parentCategoryId: wire.parent_category_id,
			isCustom: wire.is_custom,
			displayOrder: wire.display_order,
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
			subcategories: wire.subcategories.map((child) =>
				this.toLeafEntity(child),
			),
		});
	}
}
