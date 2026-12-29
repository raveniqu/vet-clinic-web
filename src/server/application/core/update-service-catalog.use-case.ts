import { ServiceCatalog } from "#/server/domain/core/entities/service-catalog.entity";
import type { IServiceCatalogRepository } from "#/server/domain/core/interfaces/service-catalog.interface";
import type { UpdateServiceCatalogInput } from "#/shared/schemas/core/core-inputs.schema";
import { ServiceCatalogMapper } from "../mappers/service-catalog.mapper";

export interface UpdateServiceCatalogUseCaseInput {
	readonly payload: UpdateServiceCatalogInput;
}

export class UpdateServiceCatalogUseCase {
	constructor(
		private readonly serviceCatalogRepository: IServiceCatalogRepository,
	) {}

	async execute(input: UpdateServiceCatalogUseCaseInput): Promise<void> {
		const catalog = ServiceCatalog.prepareForUpdate(
			ServiceCatalogMapper.toUpdateParams(input.payload),
		);
		await this.serviceCatalogRepository.update(catalog);
	}
}
