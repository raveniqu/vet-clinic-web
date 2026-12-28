import type { IClinicBusinessHoursRepository } from "#/server/domain/core/interfaces/clinic-business-hour.interface";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import { ClinicBusinessHourMapper } from "../mappers/clinic-business-hour.mapper";

export class GetClinicBusinessHoursUseCase {
	constructor(
		private readonly clinicBusinessHoursRepository: IClinicBusinessHoursRepository,
	) {}

	async execute(): Promise<ClinicBusinessHourDto[]> {
		const items = await this.clinicBusinessHoursRepository.findAll();
		return ClinicBusinessHourMapper.toDtoList(items);
	}
}
