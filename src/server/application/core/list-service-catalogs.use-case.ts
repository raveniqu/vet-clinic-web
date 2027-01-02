import type { IServiceCatalogRepository } from "#/server/domain/core/interfaces/service-catalog.interface";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { ServiceCatalogMapper } from "../mappers/service-catalog.mapper";

export class ListServiceCatalogsUseCase {
	constructor(
		private readonly serviceCatalogRepository: IServiceCatalogRepository,
	) {}

	async execute(): Promise<ServiceCatalogItemDto[]> {
		const catalogs = await this.serviceCatalogRepository.findAll();
		return ServiceCatalogMapper.toDtoList(catalogs);
	}
}
