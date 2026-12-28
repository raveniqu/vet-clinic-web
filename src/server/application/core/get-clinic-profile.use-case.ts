import { NotFoundDomainError } from "#/server/domain/common/errors";
import type { IClinicProfileRepository } from "#/server/domain/core/interfaces/clinic-profile.interface";
import type { ClinicProfileDto } from "#/shared/schemas/core/core-responses.schema";
import { ClinicProfileMapper } from "../mappers/clinic-profile.mapper";

export class GetClinicProfileUseCase {
	constructor(
		private readonly clinicProfileRepository: IClinicProfileRepository,
	) {}

	async execute(): Promise<ClinicProfileDto> {
		const profile = await this.clinicProfileRepository.findSingleton();
		if (!profile) {
			throw new NotFoundDomainError("Clinic profile not found.");
		}
		return ClinicProfileMapper.toDto(profile);
	}
}
