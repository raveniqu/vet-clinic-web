import { NotFoundDomainError } from "#/server/domain/common/errors";
import type { IServiceCatalogRepository } from "#/server/domain/core/interfaces/service-catalog.interface";
import type { GetServiceCatalogByIdInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { ServiceCatalogMapper } from "../mappers/service-catalog.mapper";

export interface GetServiceCatalogByIdUseCaseInput {
	readonly payload: GetServiceCatalogByIdInput;
}

export class GetServiceCatalogByIdUseCase {
	constructor(
		private readonly serviceCatalogRepository: IServiceCatalogRepository,
	) {}

	async execute(
		input: GetServiceCatalogByIdUseCaseInput,
	): Promise<ServiceCatalogItemDto> {
		const catalog = await this.serviceCatalogRepository.findById(
			input.payload.serviceCatalogId,
		);
		if (!catalog) {
			throw new NotFoundDomainError(
				`ไม่พบรายการบริการรหัส ${input.payload.serviceCatalogId}`,
			);
		}
		return ServiceCatalogMapper.toDto(catalog);
	}
}
