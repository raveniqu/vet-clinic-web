import { ClinicProfile } from "#/server/domain/core/entities/clinic-profile.entity";
import type { IClinicProfileRepository } from "#/server/domain/core/interfaces/clinic-profile.interface";
import type { UpdateClinicProfileInput } from "#/shared/schemas/core/core-inputs.schema";
import { ClinicProfileMapper } from "../mappers/clinic-profile.mapper";

export interface UpdateClinicProfileUseCaseInput {
	readonly payload: UpdateClinicProfileInput;
}

export class UpdateClinicProfileUseCase {
	constructor(
		private readonly clinicProfileRepository: IClinicProfileRepository,
	) {}

	async execute(input: UpdateClinicProfileUseCaseInput): Promise<void> {
		const { payload } = input;
		const profile = ClinicProfile.prepareForUpdate(
			payload.clinicProfileId,
			ClinicProfileMapper.toUpdateParams(payload),
		);
		await this.clinicProfileRepository.update(profile);
	}
}
