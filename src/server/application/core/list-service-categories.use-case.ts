import type { IServiceCategoryRepository } from "#/server/domain/core/interfaces/service-category.interface";
import type { ServiceCategoryTreeNodeDto } from "#/shared/schemas/core/core-responses.schema";
import { ServiceCategoryMapper } from "../mappers/service-category.mapper";

export class ListServiceCategoriesUseCase {
	constructor(
		private readonly serviceCategoryRepository: IServiceCategoryRepository,
	) {}

	async execute(): Promise<ServiceCategoryTreeNodeDto[]> {
		const categories = await this.serviceCategoryRepository.findAll();
		return ServiceCategoryMapper.toTreeDtoList(categories);
	}
}
