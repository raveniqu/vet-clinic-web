import { ValidationDomainError } from "#/server/domain/common/errors";
import type {
	CreateServiceCategoryParams,
	ServiceCategory,
	UpdateServiceCategoryParams,
} from "#/server/domain/core/entities/service-category.entity";
import type {
	CreateServiceCategoryInput,
	UpdateServiceCategoryInput,
} from "#/shared/schemas/core/core-inputs.schema";
import type {
	ServiceCategoryDto,
	ServiceCategoryTreeNodeDto,
} from "#/shared/schemas/core/core-responses.schema";

export class ServiceCategoryMapper {
	static toCreateParams(
		payload: CreateServiceCategoryInput,
	): CreateServiceCategoryParams {
		return {
			categoryName: payload.categoryName,
			description: payload.description ?? null,
			parentCategoryId: payload.parentCategoryId,
		};
	}

	static toUpdateParams(
		payload: UpdateServiceCategoryInput,
	): UpdateServiceCategoryParams {
		return {
			serviceCategoryId: payload.serviceCategoryId,
			categoryName: payload.categoryName,
			description: payload.description,
			parentCategoryId: payload.parentCategoryId,
		};
	}

	static toDto(entity: ServiceCategory): ServiceCategoryDto {
		if (
			entity.displayOrder === null ||
			entity.createdAt === null ||
			entity.updatedAt === null
		) {
			throw new ValidationDomainError(
				"Cannot serialize an unpersisted service category without displayOrder and timestamps.",
			);
		}

		return {
			serviceCategoryId: entity.id,
			categoryCode: entity.categoryCode,
			categoryName: entity.categoryName,
			description: entity.description,
			parentCategoryId: entity.parentCategoryId,
			isCustom: entity.isCustom,
			displayOrder: entity.displayOrder,
			createdAt: entity.createdAt.toISOString(),
			updatedAt: entity.updatedAt.toISOString(),
		};
	}

	static toTreeDto(entity: ServiceCategory): ServiceCategoryTreeNodeDto {
		return {
			...ServiceCategoryMapper.toDto(entity),
			subcategories: entity.subcategories.map((child) =>
				ServiceCategoryMapper.toDto(child),
			),
		};
	}

	static toTreeDtoList(
		entities: readonly ServiceCategory[],
	): ServiceCategoryTreeNodeDto[] {
		return entities.map((entity) => ServiceCategoryMapper.toTreeDto(entity));
	}
}
