import type { IServiceCategoryRepository } from "#/server/domain/core/interfaces/service-category.interface";
import type { ListServiceCategoriesQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { ServiceCategoryMapper } from "../mappers/service-category.mapper";

export interface ListServiceCategoriesUseCaseInput {
	readonly query?: ListServiceCategoriesQueryInput;
}

export class ListServiceCategoriesUseCase {
	constructor(
		private readonly serviceCategoryRepository: IServiceCategoryRepository,
	) {}

	async execute(
		input?: ListServiceCategoriesUseCaseInput,
	): Promise<ServiceCategoryDto[]> {
		const categories = await this.serviceCategoryRepository.findAll(
			input?.query,
		);
		return ServiceCategoryMapper.toDtoList(categories);
	}
}
