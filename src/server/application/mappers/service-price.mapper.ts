import { ValidationDomainError } from "#/server/domain/common/errors";
import type {
	CreateServicePriceParams,
	ServicePrice,
	UpdateDraftServicePriceParams,
} from "#/server/domain/core/entities/service-price.entity";
import type {
	CreateServicePriceInput,
	UpdateServicePriceInput,
} from "#/shared/schemas/core/core-inputs.schema";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";

export class ServicePriceMapper {
	static toCreateParams(
		payload: CreateServicePriceInput,
	): CreateServicePriceParams {
		return {
			serviceCatalogId: payload.serviceCatalogId,
			unitPrice: payload.unitPrice,
			priceReason: payload.priceReason,
			effectiveFrom: new Date(payload.effectiveFrom),
			effectiveTo: payload.effectiveTo ? new Date(payload.effectiveTo) : null,
			status: payload.status,
		};
	}

	static toUpdateDraftParams(
		payload: UpdateServicePriceInput,
	): UpdateDraftServicePriceParams {
		return {
			servicePriceId: payload.servicePriceId,
			unitPrice: payload.unitPrice,
			priceReason: payload.priceReason,
			effectiveFrom: new Date(payload.effectiveFrom),
			effectiveTo: payload.effectiveTo ? new Date(payload.effectiveTo) : null,
		};
	}

	static toDto(entity: ServicePrice): ServicePriceDto {
		if (entity.createdAt === null || entity.updatedAt === null) {
			throw new ValidationDomainError(
				"Cannot serialize an unpersisted service price without timestamps.",
			);
		}

		return {
			servicePriceId: entity.id,
			serviceCatalogId: entity.serviceCatalogId,
			unitPrice: entity.unitPrice,
			priceReason: entity.priceReason,
			effectiveFrom: entity.effectiveFrom.toISOString(),
			effectiveTo: entity.effectiveTo ? entity.effectiveTo.toISOString() : null,
			status: entity.status,
			createdAt: entity.createdAt.toISOString(),
			updatedAt: entity.updatedAt.toISOString(),
		};
	}

	static toDtoList(entities: readonly ServicePrice[]): ServicePriceDto[] {
		return entities.map((entity) => ServicePriceMapper.toDto(entity));
	}
}
