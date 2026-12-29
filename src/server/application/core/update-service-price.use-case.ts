import { ServicePrice } from "#/server/domain/core/entities/service-price.entity";
import type { IServicePriceRepository } from "#/server/domain/core/interfaces/service-price.interface";
import type { UpdateServicePriceInput } from "#/shared/schemas/core/core-inputs.schema";
import { ServicePriceMapper } from "../mappers/service-price.mapper";

export interface UpdateServicePriceUseCaseInput {
	readonly payload: UpdateServicePriceInput;
}

export class UpdateServicePriceUseCase {
	constructor(
		private readonly servicePriceRepository: IServicePriceRepository,
	) {}

	async execute(input: UpdateServicePriceUseCaseInput): Promise<void> {
		const price = ServicePrice.prepareForDraftUpdate(
			ServicePriceMapper.toUpdateDraftParams(input.payload),
		);
		await this.servicePriceRepository.updateDraft(price);
	}
}
