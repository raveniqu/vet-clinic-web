import type { IServicePriceRepository } from "#/server/domain/core/interfaces/service-price.interface";
import type { UpdateServicePriceStatusInput } from "#/shared/schemas/core/core-inputs.schema";

export interface UpdateServicePriceStatusUseCaseInput {
	readonly payload: UpdateServicePriceStatusInput;
}

export class UpdateServicePriceStatusUseCase {
	constructor(
		private readonly servicePriceRepository: IServicePriceRepository,
	) {}

	async execute(input: UpdateServicePriceStatusUseCaseInput): Promise<void> {
		await this.servicePriceRepository.transitionStatus({
			servicePriceId: input.payload.servicePriceId,
			status: input.payload.status,
			autoCloseActiveOverlap: input.payload.autoCloseActiveOverlap,
		});
	}
}
