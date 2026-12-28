import {
	UnprocessableEntityDomainError,
	ValidationDomainError,
} from "#/server/domain/common/errors";
import { ClinicBusinessHour } from "#/server/domain/core/entities/clinic-business-hour.entity";
import type { IClinicBusinessHoursRepository } from "#/server/domain/core/interfaces/clinic-business-hour.interface";
import type { UpdateClinicBusinessHoursInput } from "#/shared/schemas/core/core-inputs.schema";
import { ClinicBusinessHourMapper } from "../mappers/clinic-business-hour.mapper";

export interface UpdateClinicBusinessHoursUseCaseInput {
	readonly payload: UpdateClinicBusinessHoursInput;
}

export class UpdateClinicBusinessHoursUseCase {
	constructor(
		private readonly clinicBusinessHoursRepository: IClinicBusinessHoursRepository,
	) {}

	async execute(input: UpdateClinicBusinessHoursUseCaseInput): Promise<void> {
		const { businessHours } = input.payload;
		if (businessHours.length < 1 || businessHours.length > 7) {
			throw new ValidationDomainError(
				"ต้องระบุรายการเวลาทำการระหว่าง 1 ถึง 7 วันต่อครั้ง",
			);
		}

		const seenIds = new Set<number>();
		for (const item of businessHours) {
			if (seenIds.has(item.businessHourId)) {
				throw new UnprocessableEntityDomainError(
					`พบรายการเวลาทำการซ้ำกัน (id: ${item.businessHourId})`,
				);
			}
			seenIds.add(item.businessHourId);
		}

		const entities = businessHours.map((item) =>
			ClinicBusinessHour.prepareForUpdate(
				ClinicBusinessHourMapper.toUpdateParams(item),
			),
		);
		await this.clinicBusinessHoursRepository.updateMany(entities);
	}
}
