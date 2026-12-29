import type { IServiceCatalogRepository } from "#/server/domain/core/interfaces/service-catalog.interface";
import type { ListServiceCatalogsQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { ServiceCatalogMapper } from "../mappers/service-catalog.mapper";

export interface ListServiceCatalogsUseCaseInput {
	readonly query?: ListServiceCatalogsQueryInput;
}

export class ListServiceCatalogsUseCase {
	constructor(
		private readonly serviceCatalogRepository: IServiceCatalogRepository,
	) {}

	async execute(
		input?: ListServiceCatalogsUseCaseInput,
	): Promise<ServiceCatalogItemDto[]> {
		const catalogs = await this.serviceCatalogRepository.findAll(input?.query);
		return ServiceCatalogMapper.toDtoList(catalogs);
	}
}
