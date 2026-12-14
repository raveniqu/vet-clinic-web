import { EmergencyRegistration } from "#/server/domain/emergency-registrations/entities/emergency-registration.entity";
import type { IEmergencyRegistrationRepository } from "#/server/domain/emergency-registrations/interfaces/emergency-registration.interface";
import type { RegisterEmergencyInput } from "#/shared/schemas/emergency-registrations/emergency-registration-inputs.schema";
import type { EmergencyRegistrationResponse } from "#/shared/schemas/emergency-registrations/emergency-registration-responses.schema";
import { EmergencyRegistrationMapper } from "../mappers/emergency-registration.mapper";

export interface RegisterEmergencyUseCaseInput {
	readonly payload: RegisterEmergencyInput;
}

export class RegisterEmergencyUseCase {
	constructor(
		private readonly emergencyRegistrationRepository: IEmergencyRegistrationRepository,
	) {}

	async execute(
		input: RegisterEmergencyUseCaseInput,
	): Promise<EmergencyRegistrationResponse> {
		const registration = EmergencyRegistration.create(
			EmergencyRegistrationMapper.toCreateParams(input.payload),
		);
		const result =
			await this.emergencyRegistrationRepository.register(registration);
		return EmergencyRegistrationMapper.toDto(result);
	}
}
