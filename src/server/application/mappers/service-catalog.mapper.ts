import { ValidationDomainError } from "#/server/domain/common/errors";
import type {
	CreateServiceCatalogParams,
	ServiceCatalog,
	UpdateServiceCatalogParams,
} from "#/server/domain/core/entities/service-catalog.entity";
import type { CreatedServiceCatalogResult } from "#/server/domain/core/interfaces/service-catalog.interface";
import type {
	CreateServiceCatalogInput,
	UpdateServiceCatalogInput,
} from "#/shared/schemas/core/core-inputs.schema";
import type {
	CreatedServiceCatalogResponseDto,
	ServiceCatalogItemDto,
} from "#/shared/schemas/core/core-responses.schema";
import { ServicePriceMapper } from "./service-price.mapper";

export class ServiceCatalogMapper {
	static toCreateParams(
		payload: CreateServiceCatalogInput,
	): CreateServiceCatalogParams {
		return {
			serviceName: payload.serviceName,
			serviceCategoryId: payload.serviceCategoryId,
			description: payload.description ?? null,
			defaultDurationMinutes: payload.defaultDurationMinutes,
			preBufferMinutes: payload.preBufferMinutes,
			postBufferMinutes: payload.postBufferMinutes,
			requiresAppointment: payload.requiresAppointment,
			requiresVeterinarian: payload.requiresVeterinarian,
			isTaxable: payload.isTaxable,
			status: payload.status,
			initialPrice: {
				unitPrice: payload.initialPrice.unitPrice,
				priceReason: payload.initialPrice.priceReason ?? null,
				effectiveFrom: new Date(payload.initialPrice.effectiveFrom),
				effectiveTo: payload.initialPrice.effectiveTo
					? new Date(payload.initialPrice.effectiveTo)
					: null,
				status: payload.initialPrice.status,
			},
		};
	}

	static toUpdateParams(
		payload: UpdateServiceCatalogInput,
	): UpdateServiceCatalogParams {
		return {
			serviceCatalogId: payload.serviceCatalogId,
			serviceName: payload.serviceName,
			serviceCategoryId: payload.serviceCategoryId,
			description: payload.description,
			defaultDurationMinutes: payload.defaultDurationMinutes,
			preBufferMinutes: payload.preBufferMinutes,
			postBufferMinutes: payload.postBufferMinutes,
			requiresAppointment: payload.requiresAppointment,
			requiresVeterinarian: payload.requiresVeterinarian,
			isTaxable: payload.isTaxable,
			status: payload.status,
		};
	}

	static toDto(entity: ServiceCatalog): ServiceCatalogItemDto {
		if (entity.createdAt === null || entity.updatedAt === null) {
			throw new ValidationDomainError(
				"Cannot serialize an unpersisted service catalog without timestamps.",
			);
		}

		return {
			serviceCatalogId: entity.id,
			serviceName: entity.serviceName,
			serviceCategoryId: entity.serviceCategoryId,
			categoryCode: entity.categoryCode,
			description: entity.description,
			defaultDurationMinutes: entity.defaultDurationMinutes,
			preBufferMinutes: entity.preBufferMinutes,
			postBufferMinutes: entity.postBufferMinutes,
			requiresAppointment: entity.requiresAppointment,
			requiresVeterinarian: entity.requiresVeterinarian,
			isTaxable: entity.isTaxable,
			status: entity.status,
			createdAt: entity.createdAt.toISOString(),
			updatedAt: entity.updatedAt.toISOString(),
		};
	}

	static toDtoList(
		entities: readonly ServiceCatalog[],
	): ServiceCatalogItemDto[] {
		return entities.map((entity) => ServiceCatalogMapper.toDto(entity));
	}

	static toCreatedDto(
		result: CreatedServiceCatalogResult,
	): CreatedServiceCatalogResponseDto {
		return {
			...ServiceCatalogMapper.toDto(result.catalog),
			initialPrice: ServicePriceMapper.toDto(result.initialPrice),
		};
	}
}
