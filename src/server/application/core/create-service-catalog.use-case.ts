import { ServiceCatalog } from "#/server/domain/core/entities/service-catalog.entity";
import type { IServiceCatalogRepository } from "#/server/domain/core/interfaces/service-catalog.interface";
import type { CreateServiceCatalogInput } from "#/shared/schemas/core/core-inputs.schema";
import type { CreatedServiceCatalogResponseDto } from "#/shared/schemas/core/core-responses.schema";
import { ServiceCatalogMapper } from "../mappers/service-catalog.mapper";

export interface CreateServiceCatalogUseCaseInput {
	readonly payload: CreateServiceCatalogInput;
}

export class CreateServiceCatalogUseCase {
	constructor(
		private readonly serviceCatalogRepository: IServiceCatalogRepository,
	) {}

	async execute(
		input: CreateServiceCatalogUseCaseInput,
	): Promise<CreatedServiceCatalogResponseDto> {
		const catalog = ServiceCatalog.create(
			ServiceCatalogMapper.toCreateParams(input.payload),
		);
		const created = await this.serviceCatalogRepository.create(catalog);
		return ServiceCatalogMapper.toCreatedDto(created);
	}
}
