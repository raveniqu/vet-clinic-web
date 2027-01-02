import type { IServicePriceRepository } from "#/server/domain/core/interfaces/service-price.interface";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { ServicePriceMapper } from "../mappers/service-price.mapper";

export class ListServicePricesUseCase {
	constructor(
		private readonly servicePriceRepository: IServicePriceRepository,
	) {}

	async execute(): Promise<ServicePriceDto[]> {
		const prices = await this.servicePriceRepository.findAll();
		return ServicePriceMapper.toDtoList(prices);
	}
}
