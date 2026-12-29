import type { IServicePriceRepository } from "#/server/domain/core/interfaces/service-price.interface";
import type { ListServicePricesQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { ServicePriceMapper } from "../mappers/service-price.mapper";

export interface ListServicePricesUseCaseInput {
	readonly query?: ListServicePricesQueryInput;
}

export class ListServicePricesUseCase {
	constructor(
		private readonly servicePriceRepository: IServicePriceRepository,
	) {}

	async execute(
		input?: ListServicePricesUseCaseInput,
	): Promise<ServicePriceDto[]> {
		const prices = await this.servicePriceRepository.findAll(input?.query);
		return ServicePriceMapper.toDtoList(prices);
	}
}
