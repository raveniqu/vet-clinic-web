import { ValidationDomainError } from "#/server/domain/common/errors";
import type {
	ClinicBusinessHour,
	UpdateClinicBusinessHourParams,
} from "#/server/domain/core/entities/clinic-business-hour.entity";
import type { UpdateClinicBusinessHourItemInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";

export class ClinicBusinessHourMapper {
	static toUpdateParams(
		item: UpdateClinicBusinessHourItemInput,
	): UpdateClinicBusinessHourParams {
		return {
			businessHourId: item.businessHourId,
			openTime: item.openTime,
			closeTime: item.closeTime,
			isOpen: item.isOpen,
		};
	}

	static toDto(entity: ClinicBusinessHour): ClinicBusinessHourDto {
		if (
			entity.dayOfWeek === null ||
			entity.createdAt === null ||
			entity.updatedAt === null
		) {
			throw new ValidationDomainError(
				"Cannot serialize an unpersisted clinic business hour without dayOfWeek and timestamps.",
			);
		}

		return {
			businessHourId: entity.id,
			dayOfWeek: entity.dayOfWeek,
			openTime: entity.openTime,
			closeTime: entity.closeTime,
			isOpen: entity.isOpen,
			createdAt: entity.createdAt.toISOString(),
			updatedAt: entity.updatedAt.toISOString(),
		};
	}

	static toDtoList(
		entities: readonly ClinicBusinessHour[],
	): ClinicBusinessHourDto[] {
		return entities.map((entity) => ClinicBusinessHourMapper.toDto(entity));
	}
}
