import {
	UnprocessableEntityDomainError,
	ValidationDomainError,
} from "#/server/domain/common/errors";
import type { IServiceCategoryRepository } from "#/server/domain/core/interfaces/service-category.interface";
import { SERVICE_REORDER_MAX_ITEMS } from "#/shared/schemas/core/core-enums.schema";
import type { ReorderServiceCategoriesInput } from "#/shared/schemas/core/core-inputs.schema";

export interface ReorderServiceCategoriesUseCaseInput {
	readonly payload: ReorderServiceCategoriesInput;
}

export class ReorderServiceCategoriesUseCase {
	constructor(
		private readonly serviceCategoryRepository: IServiceCategoryRepository,
	) {}

	async execute(input: ReorderServiceCategoriesUseCaseInput): Promise<void> {
		const { parentCategoryId, sortedIds } = input.payload;
		if (sortedIds.length < 1 || sortedIds.length > SERVICE_REORDER_MAX_ITEMS) {
			throw new ValidationDomainError(
				`ต้องระบุรายการหมวดหมู่ระหว่าง 1 ถึง ${SERVICE_REORDER_MAX_ITEMS} รายการ`,
			);
		}

		const seenIds = new Set<number>();
		for (const id of sortedIds) {
			if (!Number.isInteger(id) || id <= 0) {
				throw new ValidationDomainError("รหัสหมวดหมู่ต้องเป็นจำนวนเต็มบวก");
			}
			if (seenIds.has(id)) {
				throw new UnprocessableEntityDomainError(
					`พบหมวดหมู่ซ้ำกันในรายการจัดลำดับ (id: ${id})`,
				);
			}
			seenIds.add(id);
		}

		await this.serviceCategoryRepository.reorder({
			parentCategoryId,
			sortedIds,
		});
	}
}
