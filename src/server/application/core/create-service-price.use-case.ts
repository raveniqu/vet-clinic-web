import { ServicePrice } from "#/server/domain/core/entities/service-price.entity";
import type { IServicePriceRepository } from "#/server/domain/core/interfaces/service-price.interface";
import type { CreateServicePriceInput } from "#/shared/schemas/core/core-inputs.schema";
import type { CreatedIdResponseDto } from "#/shared/schemas/core/core-responses.schema";
import { ServicePriceMapper } from "../mappers/service-price.mapper";

export interface CreateServicePriceUseCaseInput {
	readonly payload: CreateServicePriceInput;
}

export class CreateServicePriceUseCase {
	constructor(
		private readonly servicePriceRepository: IServicePriceRepository,
	) {}

	async execute(
		input: CreateServicePriceUseCaseInput,
	): Promise<CreatedIdResponseDto> {
		const price = ServicePrice.create(
			ServicePriceMapper.toCreateParams(input.payload),
		);
		const id = await this.servicePriceRepository.create({
			price,
			autoCloseActiveOverlap: input.payload.autoCloseActiveOverlap,
		});
		return { id };
	}
}
