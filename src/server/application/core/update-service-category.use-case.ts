import { ServiceCategory } from "#/server/domain/core/entities/service-category.entity";
import type { IServiceCategoryRepository } from "#/server/domain/core/interfaces/service-category.interface";
import type { UpdateServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import { ServiceCategoryMapper } from "../mappers/service-category.mapper";

export interface UpdateServiceCategoryUseCaseInput {
	readonly payload: UpdateServiceCategoryInput;
}

export class UpdateServiceCategoryUseCase {
	constructor(
		private readonly serviceCategoryRepository: IServiceCategoryRepository,
	) {}

	async execute(input: UpdateServiceCategoryUseCaseInput): Promise<void> {
		const category = ServiceCategory.prepareForUpdate(
			ServiceCategoryMapper.toUpdateParams(input.payload),
		);
		await this.serviceCategoryRepository.update(category);
	}
}
