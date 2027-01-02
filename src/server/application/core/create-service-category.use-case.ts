import { ServiceCategory } from "#/server/domain/core/entities/service-category.entity";
import type { IServiceCategoryRepository } from "#/server/domain/core/interfaces/service-category.interface";
import type { CreateServiceCategoryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { CreatedIdResponseDto } from "#/shared/schemas/core/core-responses.schema";
import { ServiceCategoryMapper } from "../mappers/service-category.mapper";

export interface CreateServiceCategoryUseCaseInput {
	readonly payload: CreateServiceCategoryInput;
}

export class CreateServiceCategoryUseCase {
	constructor(
		private readonly serviceCategoryRepository: IServiceCategoryRepository,
	) {}

	async execute(
		input: CreateServiceCategoryUseCaseInput,
	): Promise<CreatedIdResponseDto> {
		const category = ServiceCategory.create(
			ServiceCategoryMapper.toCreateParams(input.payload),
		);
		const id = await this.serviceCategoryRepository.create(category);
		return { id };
	}
}
