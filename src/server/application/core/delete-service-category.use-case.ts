import type { IServiceCategoryRepository } from "#/server/domain/core/interfaces/service-category.interface";
import type { DeleteServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";

export interface DeleteServiceCategoryUseCaseInput {
	readonly payload: DeleteServiceCategoryInput;
}

export class DeleteServiceCategoryUseCase {
	constructor(
		private readonly serviceCategoryRepository: IServiceCategoryRepository,
	) {}

	async execute(input: DeleteServiceCategoryUseCaseInput): Promise<void> {
		await this.serviceCategoryRepository.delete(
			input.payload.serviceCategoryId,
		);
	}
}
